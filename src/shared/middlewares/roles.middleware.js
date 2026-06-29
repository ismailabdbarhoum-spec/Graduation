const { UnauthorizedError, ForbiddenError } = require('../errors');

/**
 * Allow only users whose role is in the given list (after `protect`).
 * / السماح فقط للمستخدمين الذين دورهم ضمن القائمة.
 *
 * @param {...string} roles — allowed role names e.g. 'admin', 'company'
 */
function restrictTo(...roles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have permission to perform this action'));
    }
    next();
  };
}

module.exports = { restrictTo };
