const express = require('express');
const {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateMe,
  deleteMe
} = require('./../controllers/userController');
const {
  signup,
  login,
  protect,
  forgetPassword,
  resetPassword,
  updatePassword
} = require(`${__dirname}/../controllers/authController`);
const router = express.Router();

router.route('/signup').post(signup);
router.route('/login').post(login);
router.route('/forgetPassword').post(forgetPassword);
router.route('/resetPassword/:resetToken').post(resetPassword);
router.route('/updatePassword').post(protect, updatePassword);
router.route('/updateMe').patch(protect, updateMe);
router.route('/deleteMe').delete(protect, deleteMe);
router
  .route('/')
  .get(protect, getAllUsers)
  .post(createUser);

router
  .route('/:id')
  .get(getUser)
  .patch(updateUser)
  .delete(deleteUser);

module.exports = router;
