const express = require('express');
const {
  getReviews,
  getReview,
  createReview,
  deleteReview,
  updateOne,
  validationAndSetIds
} = require('../controllers/reviewController');
const { protect, restrictTo } = require('../controllers/authController');
const router = express.Router({ mergeParams: true });

router.use(protect);
router
  .route('/')
  .get(getReviews)
  .post(restrictTo('admin', 'lead-guide'), validationAndSetIds, createReview);

router
  .route('/:id')
  .get(getReview)
  .patch(restrictTo('admin', 'lead-guide'), updateOne)
  .delete(restrictTo('admin', 'lead-guide'), deleteReview);
module.exports = router;
