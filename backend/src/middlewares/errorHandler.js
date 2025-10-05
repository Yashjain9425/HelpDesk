function errorJson(err, req, res, next) {
    if (res.headersSent) return next(err);
    if (err && err.code && err.message) {
      return res.status(err.status || 400).json({ error: { code: err.code, field: err.field, message: err.message } });
    }
    console.error(err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
  }
  
  module.exports = errorJson;