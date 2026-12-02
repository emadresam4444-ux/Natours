const express = require('express');
const { getReview, createReview } = require('../controllers/reviewController');
const { protect, restrictTo } = require('../controllers/authController');
const router = express.Router({ mergeParams: true });

router
  .route('/')
  .get(getReview)
  .post(protect, restrictTo('user'), createReview);

module.exports = router;
