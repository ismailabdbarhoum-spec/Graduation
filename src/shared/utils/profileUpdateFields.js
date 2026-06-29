const USER_PROFILE_FIELD_KEYS = Object.freeze([
  'fullName',
  'birthDate',
  'gender',
  'location',
  'phoneWhatsapp',
  'email',
]);

const ENGINEER_PROFILE_FIELD_KEYS = Object.freeze([
  'yearsOfExperience',
  'specialization',
  'bio',
  'skills',
  'engineerDetails',
  'rating',
]);

const ADMIN_PROFILE_FIELD_KEYS = Object.freeze(['permissions', 'adminNotes']);

function pickDefinedFields(payload, allowedKeys) {
  if (!payload || typeof payload !== 'object') {
    return {};
  }

  const update = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(payload, key) && payload[key] !== undefined) {
      update[key] = payload[key];
    }
  }
  return update;
}

function hasDefinedFields(obj) {
  return obj && typeof obj === 'object' && Object.keys(obj).length > 0;
}

function splitEngineerProfilePayload(payload) {
  return {
    user: pickDefinedFields(payload, USER_PROFILE_FIELD_KEYS),
    engineer: pickDefinedFields(payload, ENGINEER_PROFILE_FIELD_KEYS),
    admin: pickDefinedFields(payload, ADMIN_PROFILE_FIELD_KEYS),
  };
}

function splitUserProfilePayload(payload) {
  return {
    user: pickDefinedFields(payload, USER_PROFILE_FIELD_KEYS),
    admin: pickDefinedFields(payload, ADMIN_PROFILE_FIELD_KEYS),
  };
}

module.exports = {
  USER_PROFILE_FIELD_KEYS,
  ENGINEER_PROFILE_FIELD_KEYS,
  ADMIN_PROFILE_FIELD_KEYS,
  pickDefinedFields,
  hasDefinedFields,
  splitEngineerProfilePayload,
  splitUserProfilePayload,
};
