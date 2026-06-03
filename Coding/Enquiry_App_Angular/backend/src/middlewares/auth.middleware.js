const jwt = require('jsonwebtoken');
const { sendFailure } = require('../utils/api-response');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'change-me-jwt-secret';
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return sendFailure(res, 401, 'Unauthorized: Missing or invalid token');
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.user = payload;
    return next();
  } catch (error) {
    return sendFailure(res, 401, 'Unauthorized: Invalid or expired token');
  }
}

function authorizeRoles(...allowedRoles) {
  const normalized = allowedRoles.map((role) => String(role).toLowerCase());

  return (req, res, next) => {
    const role = req.user && req.user.role ? String(req.user.role).toLowerCase() : '';
    if (!normalized.includes(role)) {
      return sendFailure(res, 403, 'Forbidden: insufficient role permissions');
    }
    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles,
  getJwtSecret
};
