// backend/src/middlewares/auth.js
const jwtUtil = require('../utils/jwt');
const db = require('../db');

async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header)
    return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Authentication required' } });

  const parts = header.split(' ');
  if (parts.length !== 2)
    return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Invalid token format' } });

  try {
    const payload = jwtUtil.verify(parts[1]);
    const user = await db('users').where({ id: payload.id }).first();
    if (!user)
      return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'User not found' } });

    req.user = { id: user.id, email: user.email, role: user.role, name: user.name };
    next();
  } catch (e) {
    return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Invalid token' } });
  }
}

function requireRole(roles = []) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Authentication required' } });
    if (!roles.includes(req.user.role))
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Permission denied' } });
    next();
  };
}

module.exports = { auth, requireRole };
