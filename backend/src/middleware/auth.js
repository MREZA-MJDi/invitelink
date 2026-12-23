const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (process.env.NODE_ENV === 'production' && (!JWT_SECRET || JWT_SECRET.length < 32)) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters in production.');
}
if (!JWT_SECRET) console.warn('[security] JWT_SECRET is not configured; using a development-only secret.');
const signingSecret = JWT_SECRET || 'local-development-only-secret-change-before-deploy';

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) return res.status(401).json({ success: false, error: 'احراز هویت الزامی است' });
  try {
    req.user = jwt.verify(token, signingSecret, { algorithms: ['HS256'] });
    return next();
  } catch {
    return res.status(401).json({ success: false, error: 'توکن نامعتبر یا منقضی شده است' });
  }
}
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') return res.status(403).json({ success: false, error: 'دسترسی نیازمند سطح ادمین است' });
  return next();
}
module.exports = { requireAuth, requireAdmin, JWT_SECRET: signingSecret };
