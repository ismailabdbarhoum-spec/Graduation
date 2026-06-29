/**
 * Extract Cloudinary `public_id` from a `secure_url` for deletion.
 * استخراج public_id من رابط Cloudinary لاستخدامه في الحذف.
 *
 * @param {string} url
 * @returns {string|null}
 */
function extractCloudinaryPublicIdFromUrl(url) {
  if (!url || typeof url !== 'string') {
    return null;
  }
  try {
    const slash = url.indexOf('/upload/');
    if (slash === -1) {
      return null;
    }
    const afterUpload = url.slice(slash + '/upload/'.length);
    const pathPart = afterUpload.replace(/^v\d+\//, '');
    const noQuery = pathPart.split('?')[0];
    const noExt = noQuery.replace(/\.[^/.]+$/, '');
    return noExt || null;
  } catch {
    return null;
  }
}

module.exports = extractCloudinaryPublicIdFromUrl;
