const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'verysecret_dev_key';
module.exports = {
  sign: (payload, opts) => jwt.sign(payload, secret, Object.assign({expiresIn: '8h'}, opts)),
  verify: (token) => jwt.verify(token, secret)
};