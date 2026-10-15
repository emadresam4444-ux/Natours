const User = require('../models/userModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const httpStatusText = require('../utils/httpStatusText');
const appError = require('../utils/AppError');
const getAllUsers = asyncWrapper(async (req, res) => {
  const users = await User.find();
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: users
  });
});
const getUser = asyncWrapper(async (req, res) => {
  const userId = req.params.id;
  const user = await User.findById(userId);
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: user
  });
});
const createUser = (req, res) => {
  res.status(500).json({
    status: 'error',
    message: 'This route is not yet defined!'
  });
};
const updateUser = (req, res) => {
  res.status(500).json({
    status: 'error',
    message: 'This route is not yet defined!'
  });
};
const deleteUser = (req, res) => {
  res.status(500).json({
    status: 'error',
    message: 'This route is not yet defined!'
  });
};
const filterObj = (obj, ...allowedfileds) => {
  const newObj = {};
  Object.keys(obj).forEach(el => {
    if (allowedfileds.includes(el)) {
      newObj[el] = obj[el];
    }
  });
  return newObj;
};
const updateMe = asyncWrapper(async (req, res, next) => {
  const filterBody = filterObj(req.body, 'name', 'email');
  if (req.body.password || req.body.password) {
    return next(new appError('cannot change password in this route'));
  }
  const updateData = await User.findByIdAndUpdate(
    req.user.id,

    filterBody,
    { new: true, runValidators: true }
  );
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: updateData
  });
});
const deleteMe = asyncWrapper(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });
  res.status(204).json({
    status: httpStatusText.SUCCESS,
    data: null
  });
});
module.exports = {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateMe,
  deleteMe
};
