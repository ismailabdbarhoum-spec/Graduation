/**
 * Given a product, return the User id who should receive seller notifications.
 * إرجاع معرف المستخدم البائع لإشعارات الحجز.
 *
 * @param {{ ownerModel: string, ownerId: import('mongoose').Types.ObjectId }} product
 * @param {import('../../repositories/company.repository')} companyRepository
 */
async function resolveSellerUserId(product, companyRepository) {
  if (product.ownerModel === 'User') {
    return product.ownerId.toString();
  }
  if (product.ownerModel === 'Company') {
    const company = await companyRepository.findById(product.ownerId);
    return company?.userId?.toString() ?? null;
  }
  return null;
}

module.exports = resolveSellerUserId;
