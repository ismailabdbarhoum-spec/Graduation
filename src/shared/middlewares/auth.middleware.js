const { UnauthorizedError, ForbiddenError } = require('../errors');
const asyncHandler = require('./asyncHandler');

function createAuthMiddleware({ tokenService, userRepository }) {
  return asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return next(new UnauthorizedError('Authentication required'));
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      return next(new UnauthorizedError('Authentication required'));
    }

    let payload;
    try {
      payload = tokenService.verifyAccessToken(token);
    } catch {
      return next(new UnauthorizedError('Invalid or expired token'));
    }

    const userId = payload.sub;
    const user = await userRepository.findByIdLeanForAuth(userId);
    if (!user) {
      return next(new UnauthorizedError('User no longer exists'));
    }
    if (user.accountStatus === 'suspended') {
      return next(new ForbiddenError('Account is suspended'));
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };
    return next();
  });
}

module.exports = { createAuthMiddleware };
