/**
 * Strips sensitive fields from a user document before sending in API responses.
 * يزيل الحقول الحساسة من مستند المستخدم قبل إرجاعه في الاستجابات.
 */
function sanitizeUser(doc) {
  if (!doc) return null;

  const plain =
    typeof doc.toObject === 'function'
      ? doc.toObject()
      : { ...doc };

  const sanitized = {
    _id: plain._id,
    email: plain.email,
    fullName: plain.fullName,
    role: plain.role,
    accountStatus: plain.accountStatus || 'active',
    phoneWhatsapp: plain.phoneWhatsapp,
    profileImageUrl: plain.profileImageUrl,
    birthDate: plain.birthDate,
    gender: plain.gender,
    location: plain.location,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,

    isVerifiedEmail:
      plain.verification?.email?.isVerified || false,

    isVerifiedWhatsApp:
      plain.verification?.whatsapp?.isVerified || false,
  };

  return sanitized;
}

function sanitizePendingRegistration(doc) {
  if (!doc) return null;

  const plain =
    typeof doc.toObject === 'function'
      ? doc.toObject()
      : { ...doc };

  return {
    email: plain.email,
    fullName: plain.fullName,
    role: plain.role || 'user',
    phoneWhatsapp: null,
    profileImageUrl: null,
    birthDate: plain.birthDate,
    gender: plain.gender,
    location: plain.location ?? null,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
    isVerifiedEmail: false,
    isVerifiedWhatsApp: false,
  };
}

module.exports = sanitizeUser;
module.exports.sanitizePendingRegistration = sanitizePendingRegistration;
