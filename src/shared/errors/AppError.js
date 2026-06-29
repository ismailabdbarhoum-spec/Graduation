/**
 * Operational HTTP error — safe to expose message to clients when handled centrally.
 */
class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {{ cause?: unknown, data?: Record<string, unknown> }} [options]
   */
  constructor(message, statusCode = 500, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    if (options.data !== undefined) {
      this.data = options.data;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
