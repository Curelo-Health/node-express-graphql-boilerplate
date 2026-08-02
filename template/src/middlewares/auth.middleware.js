import ApiError from '../utils/ApiError.js';
// import jwt from 'jsonwebtoken';
// import config from '../config/index.js';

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

export default authGuard;
