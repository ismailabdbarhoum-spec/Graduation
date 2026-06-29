const AppError = require('../utils/appError');
const extractCloudinaryPublicIdFromUrl = require('../utils/cloudinaryPublicId');

class CloudinaryStorageService {
  constructor(cloudinaryClient) {
    if (!cloudinaryClient?.uploader) {
      throw new Error('CloudinaryStorageService requires a configured Cloudinary v2 client');
    }
    this.cloudinary = cloudinaryClient;
  }

  /**
   * Upload image buffer; returns URL + publicId for later deletion.
   */
  async uploadImageBuffer(buffer, { folder = 'profiles' } = {}) {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploadResult);
        }
      );

      uploadStream.end(buffer);
    }).catch((err) => {
      throw new AppError(err.message || 'Image upload failed', 502);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      secure_url: result.secure_url,
    };
  }

  /**
   * Delete asset by public_id returned from upload.
   */
  async destroyByPublicId(publicId) {
    if (!publicId) {
      return;
    }
    try {
      await this.cloudinary.uploader.destroy(publicId);
    } catch {
      // best-effort / أفضل جهد
    }
  }

  /**
   * Delete previously uploaded image given its secure_url.
   */
  async destroyByUrl(url) {
    const publicId = extractCloudinaryPublicIdFromUrl(url);
    return this.destroyByPublicId(publicId);
  }

  /**
   * Upload PDF (raw) or image buffer for company verification documents.
   */
  async uploadCompanyDocumentBuffer(buffer, { folder = 'companies/verification', mimetype } = {}) {
    const isPdf = mimetype === 'application/pdf';
    const resourceType = isPdf ? 'raw' : 'image';

    const result = await new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploadResult);
        }
      );

      uploadStream.end(buffer);
    }).catch((err) => {
      throw new AppError(err.message || 'Document upload failed', 502);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      secure_url: result.secure_url,
    };
  }
}

module.exports = CloudinaryStorageService;