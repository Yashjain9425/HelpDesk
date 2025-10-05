const rateLimit = require('express-rate-limit');

function keyGenerator(req) {
  if (req.user && req.user.id) return req.user.id;
  return req.ip;
}

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  keyGenerator,
  handler: (req, res) => {
    res.status(429).json({ error: { code: 'RATE_LIMIT', message: 'Too many requests' } });
  }
});

module.exports = limiter;