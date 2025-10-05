const db = require('../db');

async function idempotency(req, res, next) {
  // Only for POST create endpoints.
  const key = req.headers['idempotency-key'];
  if (!key) return next();
  const endpoint = req.path;
  const userId = req.user ? req.user.id : null;

  // check existing key
  const existing = await db('idempotency_keys').where({ key, user_id: userId, endpoint }).first();
  if (existing) {
    // if resource_id exists, return that resource (ticket/comment)
    if (existing.resource_id) {
      // try to detect resource type by endpoint
      if (endpoint === '/api/tickets') {
        const ticket = await db('tickets').where({ id: existing.resource_id }).first();
        if (ticket) return res.status(200).json({ ticket });
      }
      const comment = await db('comments').where({ id: existing.resource_id }).first();
      if (comment) return res.status(200).json({ comment });
    }
    // fallback: continue (should not normally happen)
    return next();
  }
  // attach key info to req so handlers can save mapping after create
  req.idempotency = { key, endpoint, userId };
  next();
}

module.exports = idempotency;