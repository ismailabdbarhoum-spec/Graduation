const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const {
  enrichProductWithBooking,
  enrichPaginatedProductsWithBooking,
} = require('../shared/utils/enrichProductBooking');

class ProductService {
  constructor({
    productRepository,
    productCommentRepository,
    reservationRepository,
    companyRepository,
    cloudinaryStorageService,
  }) {
    this.productRepository = productRepository;
    this.productCommentRepository = productCommentRepository;
    this.reservationRepository = reservationRepository;
    this.companyRepository = companyRepository;
    this.cloudinaryStorageService = cloudinaryStorageService;
  }

  async resolveOwnership(product, actorId) {
    if (product.ownerModel === 'User') {
      if (product.ownerId.toString() !== actorId) {
        throw new AppError('You do not own this product', 403);
      }
      return;
    }
    const company = await this.companyRepository.findById(product.ownerId);
    if (!company || company.userId.toString() !== actorId) {
      throw new AppError('You do not own this product', 403);
    }
  }

  async createProduct(actorId, payload, files = []) {
    assertValidObjectId(actorId);

    let ownerModel;
    let ownerId;

    const sellAs = payload.sellAs || 'user';
    if (sellAs === 'company') {
      const company = await this.companyRepository.findByUserId(actorId);
      if (!company) {
        throw new AppError('Register a company before listing as a company', 400);
      }
      ownerModel = 'Company';
      ownerId = company._id;
    } else {
      ownerModel = 'User';
      ownerId = actorId;
    }

    const imageUrls = [...(payload.existingImageUrls || [])];
    for (const file of files) {
      if (file?.buffer) {
        const uploaded = await this.cloudinaryStorageService.uploadImageBuffer(file.buffer, {
          folder: 'products',
        });
        imageUrls.push(uploaded.url);
      }
    }

    const product = await this.productRepository.create({
      ownerModel,
      ownerId,
      title: payload.title,
      description: payload.description ?? '',
      category: payload.category,
      price: Number(payload.price),
      condition: payload.condition,
      status: payload.status || 'draft',
      images: imageUrls,
    });

    const obj = product.toObject ? product.toObject() : product;
    return enrichProductWithBooking(this.reservationRepository, obj);
  }

  async getById(id) {
    assertValidObjectId(id);
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return enrichProductWithBooking(this.reservationRepository, product);
  }

  async listProducts(query) {
    const { page = 1, limit = 12, category, status } = query;
    const filter = {};
    if (category) {
      filter.category = category;
    }
    if (status) {
      filter.status = status;
    } else {
      filter.status = 'active';
    }

    const paginated = await this.productRepository.paginate(filter, {
      page: Number(page),
      limit: Math.min(Number(limit) || 12, 50),
      sort: { createdAt: -1 },
      lean: true,
    });
    return enrichPaginatedProductsWithBooking(this.reservationRepository, paginated);
  }

  async updateProduct(actorId, productId, payload, files = []) {
    assertValidObjectId(actorId);
    assertValidObjectId(productId);

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    await this.resolveOwnership(product, actorId);

    const nextImages = payload.replaceImages ? [] : [...(product.images || [])];

    if (payload.replaceImages && product.images?.length) {
      for (const url of product.images) {
        await this.cloudinaryStorageService.destroyByUrl(url);
      }
    }

    for (const file of files) {
      if (file?.buffer) {
        const uploaded = await this.cloudinaryStorageService.uploadImageBuffer(file.buffer, {
          folder: 'products',
        });
        nextImages.push(uploaded.url);
      }
    }

    if (payload.imageUrls && Array.isArray(payload.imageUrls)) {
      nextImages.push(...payload.imageUrls);
    }

    const updated = await this.productRepository.updateById(productId, {
      title: payload.title ?? product.title,
      description: payload.description ?? product.description,
      category: payload.category ?? product.category,
      price: payload.price !== undefined ? Number(payload.price) : product.price,
      condition: payload.condition ?? product.condition,
      status: payload.status ?? product.status,
      images: nextImages.slice(0, 48),
    });
    return enrichProductWithBooking(this.reservationRepository, updated);
  }

  async deleteProduct(actorId, actorRole, productId) {
    assertValidObjectId(actorId);
    assertValidObjectId(productId);
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (actorRole !== 'admin') {
      await this.resolveOwnership(product, actorId);
    }

    for (const url of product.images || []) {
      await this.cloudinaryStorageService.destroyByUrl(url);
    }

    await this.productCommentRepository.deleteByProductId(productId);
    await this.productRepository.deleteById(productId);
    return { message: 'Product deleted' };
  }
}

module.exports = ProductService;
