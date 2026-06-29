const bcrypt = require('bcrypt');

class PasswordService {
  constructor(options = {}) {
    const rounds = options.saltRounds ?? options.saltRound;
    this.saltRounds = rounds >= 10 && rounds <= 12 ? rounds : 11;
  }

  async hash(plainPassword) {
    return bcrypt.hash(plainPassword, this.saltRounds);
  }

  async compare(plainPassword, passwordHash) {
    if (!plainPassword || !passwordHash) {
      return false;
    }
    return bcrypt.compare(plainPassword, passwordHash);
  }
}

module.exports = PasswordService;
