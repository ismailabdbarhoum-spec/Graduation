const admin = require('firebase-admin');
const logger = require('../shared/utils/logger');

let initialized = false;

/**
 * Initialize Firebase Admin once using JSON in env or Application Default Credentials.
 * / تهيئة Firebase Admin مرة واحدة.
 */
function initFirebase() {
  if (initialized) {
    return;
  }

  const jsonRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (jsonRaw) {
    try {
      const cred = JSON.parse(jsonRaw);
      if (!admin.apps.length) {
        admin.initializeApp({ credential: admin.credential.cert(cred) });
      }
      initialized = true;
    } catch (err) {
      logger.warn('[firebase] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON', { message: err.message });
    }
    return;
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      if (!admin.apps.length) {
        admin.initializeApp({ credential: admin.credential.applicationDefault() });
      }
      initialized = true;
    } catch (err) {
      logger.warn('[firebase] Application Default Credentials init failed', { message: err.message });
    }
  }
}

function getMessaging() {
  initFirebase();
  if (!initialized || !admin.apps.length) {
    return null;
  }
  return admin.messaging();
}

function isFirebaseReady() {
  initFirebase();
  return initialized && admin.apps.length > 0;
}

module.exports = {
  admin,
  initFirebase,
  getMessaging,
  isFirebaseReady,
};
