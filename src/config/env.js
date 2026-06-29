const dotenv = require('dotenv');
const crypto = require('crypto');

dotenv.config();

/**
 * Company JWT uses its own signing key. If JWT_COMPANY_SECRET is unset, derive a distinct key from the
 * user JWT secret so company access tokens are never verifiable with the user middleware.
 */
function companyJwtSecretOrDerived(primaryJwtSecret) {
  if (process.env.JWT_COMPANY_SECRET) {
    return process.env.JWT_COMPANY_SECRET;
  }
  return crypto.createHmac('sha256', primaryJwtSecret).update('sungate:company-account-jwt').digest('base64url');
}

function companyJwtRefreshSecretOrDerived(primaryRefreshSecret) {
  if (process.env.JWT_COMPANY_REFRESH_SECRET) {
    return process.env.JWT_COMPANY_REFRESH_SECRET;
  }
  return crypto
    .createHmac('sha256', primaryRefreshSecret)
    .update('sungate:company-account-refresh-jwt')
    .digest('base64url');
}

const requiredAlways = [
  'MONGO_URI',
  'JWT_SECRET',
  'CLOUDINARY_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

for (const key of requiredAlways) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const nodeEnv = process.env.NODE_ENV || 'development';

function parseDurationToMs(value, fallbackMs) {
  const s = String(value ?? '').trim();
  if (!s) return fallbackMs;
  const day = s.match(/^(\d+)\s*d$/i);
  if (day) return Number(day[1]) * 24 * 60 * 60 * 1000;
  const hour = s.match(/^(\d+)\s*h$/i);
  if (hour) return Number(hour[1]) * 60 * 60 * 1000;
  const min = s.match(/^(\d+)\s*m$/i);
  if (min) return Number(min[1]) * 60 * 1000;
  const sec = s.match(/^(\d+)\s*s$/i);
  if (sec) return Number(sec[1]) * 1000;
  const n = Number(s);
  if (!Number.isNaN(n) && n > 0) return n;
  return fallbackMs;
}

const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    refreshExpiresInMs: parseDurationToMs(process.env.JWT_REFRESH_EXPIRES_IN, 30 * 24 * 60 * 60 * 1000),
  },

  /**
   * Isolated JWT secrets for company accounts. Set JWT_COMPANY_SECRET / JWT_COMPANY_REFRESH_SECRET in production.
   */
  companyJwt: {
    secret: companyJwtSecretOrDerived(process.env.JWT_SECRET),
    expiresIn: process.env.JWT_COMPANY_EXPIRES_IN || process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: companyJwtRefreshSecretOrDerived(
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    ),
    refreshExpiresIn:
      process.env.JWT_COMPANY_REFRESH_EXPIRES_IN ||
      process.env.JWT_REFRESH_EXPIRES_IN ||
      '30d',
    registrationTokenExpiresIn: process.env.COMPANY_REGISTRATION_TOKEN_EXPIRES_IN || '30m',
  },

  companyAuth: {
    otpTtlMs: Number(process.env.COMPANY_OTP_TTL_MS) || 15 * 60 * 1000,
  },

  /**
   * Shown in payment-instructions email; can be plain text or minimal HTML.
   */
  companyPaymentInstructions:
    process.env.COMPANY_PAYMENT_INSTRUCTIONS ||
    'Please complete payment using the details shared by finance. If you need help, reply to this email or contact support.',
  resend: {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.FROM_EMAIL || 'SunGate <onboarding@resend.dev>',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  emailVerification: {
    tokenTtlMs: Number(process.env.EMAIL_VERIFY_TTL_MS) || 24 * 60 * 60 * 1000,
  },

  /**
   * How long PendingUser documents may stay in MongoDB (TTL cleanup). Verification code TTL is still
   * `emailVerification.tokenTtlMs`. The persisted `expiresAt` uses the max of both so the document is
   * not removed while the code can still be valid.
   */
  pendingUser: {
    documentTtlMs: Number(process.env.PENDING_USER_TTL_MS) || 60 * 60 * 1000,
  },
  passwordReset: {
    tokenTtlMs: Number(process.env.PASSWORD_RESET_TOKEN_TTL_MS) || 1 * 60 * 60 * 1000,
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },

  /**
   * Optional: JSON string of Firebase service account (or set GOOGLE_APPLICATION_CREDENTIALS).
   */
  
  firebase: {
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || null,
  },
  authRateLimit: {
    windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 100,
  },

  loginRateLimit: {
    windowMs: Number(process.env.LOGIN_RATE_LIMIT_WINDOW_MS) || 60 * 1000,
    max: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 5,
  },

  /**
   * Public base URL for OpenAPI "Servers" (Swagger UI Try it out). No trailing slash.
   * On Railway you can set this to your service URL if it differs from the default.
   */
  publicApiUrl: (process.env.PUBLIC_API_URL || 'https://graduationproject-production-56ab.up.railway.app').replace(
    /\/$/,
    ''
  ),

  /** WeatherAPI.com key (https://www.weatherapi.com/). */
  weatherApiKey: process.env.WEATHER_API_KEY || process.env.weatherApiKey || '',

  /**
   * Full-site maintenance mode. Set `MAINTENANCE_MODE=true` to enable (no app.js edits required).
   * Optional bypass: `MAINTENANCE_ALLOWED_PATHS=/health,/api-docs` (comma-separated paths).
   */
  maintenanceMode: process.env.MAINTENANCE_MODE === 'true',
  maintenanceAllowedPaths: (process.env.MAINTENANCE_ALLOWED_PATHS || '')
    .split(',')
    .map((segment) => segment.trim())
    .filter(Boolean),
};

if (env.isProd) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('Missing required environment variable in production: RESEND_API_KEY');
  }
}

module.exports = env;
