const bcrypt = require('bcrypt');
module.exports = {
  hash: (pwd) => bcrypt.hash(pwd, 10),
  compare: (pwd, hash) => bcrypt.compare(pwd, hash)
};