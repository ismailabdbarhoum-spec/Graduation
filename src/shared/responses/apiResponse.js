/**
 * Unified HTTP response helpers — use from controllers only.
 */

function ok(res, data, message, statusCode = 200) {
  const body = { success: true, data };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}

function created(res, data, message) {
  return ok(res, data, message, 201);
}

function fail(res, message, statusCode = 400, errors = []) {
  const body = { success: false, message };
  if (errors && errors.length > 0) body.errors = errors;
  return res.status(statusCode).json(body);
}

module.exports = {
  ok,
  created,
  fail,
};
