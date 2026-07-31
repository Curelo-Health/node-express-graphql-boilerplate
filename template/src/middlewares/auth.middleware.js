const ApiError = require('../utils/ApiError');
// const jwt = require('jsonwebtoken');
// const config = require('../config');

/**
 * Example auth guard. Wire up your real token verification here.
 */
const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Missing or invalid Authorization header'));
  }

  try {
    const token = authHeader.split(' ')[1];
    // req.user = jwt.verify(token, config.jwt.secret);
    req.user = { token }; // stub
    return next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
};

module.exports = authGuard;
