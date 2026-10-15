const mongoose = require('mongoose');
const validator = require('validator');
const zxcvbn = require('zxcvbn');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const crypto = require('crypto');
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minLength: [10, 'name must have more than 10 characters'],
    maxLength: [40, 'name must have less than 40 characters']
  },

  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    validate: [validator.isEmail, 'Please provide a valid email']
  },

  photo: String,
  role: {
    type: String,
    enum: ['user', 'guide', 'lead-guide', 'admin'],
    default: 'user'
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    validate: {
      validator: function(password) {
        const strength = zxcvbn(password);
        return strength.score >= 2;
      },
      message: 'Password is too weak'
    },
    select: false
  },
  passwordConfirm: {
    type: String,
    required: [true, 'Please confirm your password'],
    validate: {
      validator: function(el) {
        return el === this.password;
      },
      message: 'Passwords are not the same!'
    }
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  active: {
    type: Boolean,
    default: true,
    select: false
  }
});
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
  if (!this.isNew) {
    this.passwordChangedAt = Date.now() - 1000;
  }
});
userSchema.pre(/^find/, function() {
  this.find({ active: { $ne: false } });
});
userSchema.method('correctPassword', async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
});
userSchema.methods.changedPasswordAfter = function(JWTTimespamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000);
    return changedTimestamp > JWTTimespamp;
  } else {
    //mean passwrod not changed
    return false;
  }
};

userSchema.methods.createPasswordResetToken = function() {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  this.passwordResetExpires = Date.now() + 10 * 1000 * 60; //10 minutes
  return resetToken;
};
const User = mongoose.model('User', userSchema);

module.exports = User;
