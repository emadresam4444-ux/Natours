const Review = require('../models/reviewModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const ApiFeatures = require('../utils/ApiFeatures');
const AppError = require('../utils/AppError');
const httpStatusText = require('../utils/httpStatusText');
const factory = require('./handlerFactory');

const getReview = asyncWrapper(async (req, res, next) => {
  const tourId = req.params.tourId;
  const reviews = await Review.find({ tour: tourId });
  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: reviews
  });
});

const createReview = asyncWrapper(async (req, res, next) => {
  const { review, rating } = req.body;
  const userReview = await Review.findOne({
    user: req.user.id,
    tour: req.params.tourId
  });
  if (userReview) {
    return res.status(400).json({
      status: httpStatusText.FAIL,
      message: 'You already posted a review before.'
    });
  }
  const myReview = await Review.create({
    review,
    rating,
    tour: req.params.tourId,
    user: req.user.id
  });
  res.status(201).json({
    status: httpStatusText.SUCCESS,
    data: myReview
  });
});
const deleteReview = factory.deleteOne(Review);
module.exports = { getReview, createReview, deleteReview };
