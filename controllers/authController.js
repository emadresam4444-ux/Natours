const User = require('../models/userModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const AppError = require('../utils/AppError');
const jwt = require('jsonwebtoken');
const httpStatusText = require('../utils/httpStatusText');
const sendEmail = require('../utils/email');
const crypto = require('crypto');
const signToken = id => {
  return jwt.sign({ id }, process.env.SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

const creatSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };
  if (process.env.NODE_ENV === 'production') cookieOptions.secure = true;
  res.cookie('jwt', token, cookieOptions);
  user.password = undefined;
  res
    .status(statusCode)
    .json({ status: httpStatusText.SUCCESS, token, data: { user } });
};
const signup = asyncWrapper(async (req, res, next) => {
  const {
    name,
    email,
    photo,
    password,
    passwordConfirm,
    passwordChangedAt
  } = req.body;
  const userExist = await User.findOne({ email });
  if (userExist) {
    return next(new AppError('User already exist', 400, httpStatusText.FAIL));
  }
  const user = await User.create({
    name,
    email,
    photo,
    password,
    passwordConfirm,
    passwordChangedAt
  });
  creatSendToken(user, 201, res);
});

const login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new AppError('please Enter Email & Password ', 400));
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.correctPassword(password))) {
    return next(new AppError('Invalid Email or Password ', 401));
  }
  const token = signToken(user._id);
  res.status(200).json({ status: httpStatusText.SUCCESS, token });
});

const protect = asyncWrapper(async (req, res, next) => {
  let token;
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AppError('Please login', 401));
  }
  token = authorization.split(' ')[1];
  if (!token) {
    return next(new AppError('Please login', 401));
  }

  const decoded = jwt.verify(token, process.env.SECRET_KEY);

  const freshUser = await User.findById(decoded.id);
  if (!freshUser) {
    return next(new AppError('user does not exisit ', 401));
  }
  if (freshUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError('Password has changed , please login again ', 401)
    );
  }
  req.user = freshUser;
  next();
});

const restrictTo = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    if (!roles.includes(userRole)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};
const forgetPassword = asyncWrapper(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new AppError('There is no user with email address ', 404));
  }
  const resetToken = user.createPasswordResetToken();
  const resetURL = `http://localhost:3000/api/v1/user/resetPassword/${resetToken}`;
  await user.save({ validateBeforeSave: false });
  const info = await sendEmail({
    email,
    subject: 'Password Reset',
    message: `Click this link to reset your password: ${resetURL}`,
    category: 'Password Reset'
  });
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    message: 'Password reset link sent to your email'
  });
});

const resetPassword = asyncWrapper(async (req, res, next) => {
  const resetToken = req.params.resetToken;
  const passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken,
    passwordResetExpires: { $gt: Date.now() }
  }).select('+password');
  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }
  if (!req.body.newPassword || !req.body.newPasswordConfirm) {
    return next(
      new AppError('Please , Enter New Password and New Password Confirm', 400)
    );
  }
  const isSamePassword = await user.correctPassword(req.body.newPassword);
  if (isSamePassword) {
    return next(
      new AppError(
        'Please provide both a new password and its confirmation.',
        400
      )
    );
  }

  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.newPasswordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    message: 'Password Changed Successfully'
  });
});

const updatePassword = asyncWrapper(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  const correctPassword = await user.correctPassword(req.body.Currentpassword);
  if (!correctPassword) {
    return next(new AppError('Invalid Password ', 401));
  }
  if (req.body.Currentpassword === req.body.newPassword) {
    return next(
      new AppError(
        'New password must be different from your current password.',
        400
      )
    );
  }
  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.newPasswordConfirm;
  await user.save();
  const token = signToken(user.id);
  res.status(200).json({ status: httpStatusText.SUCCESS, token });
});

module.exports = {
  signup,
  login,
  protect,
  restrictTo,
  forgetPassword,
  resetPassword,
  updatePassword
};
