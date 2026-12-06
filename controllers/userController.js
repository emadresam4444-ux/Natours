const User = require('../models/userModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const httpStatusText = require('../utils/httpStatusText');
const appError = require('../utils/AppError');
const factory = require('./handlerFactory');

const getAllUsers = factory.getAll(User);
const getUser = factory.getOne(User);
const createUser = (req, res) => {
  res.status(500).json({
    status: 'error',
    message: 'This route is not yet defined! Please use Sign up'
  });
};
const updateUser = factory.updateOne(User);
const deleteUser = factory.deleteOne(User);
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
const getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};
module.exports = {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateMe,
  deleteMe,
  getMe
};
