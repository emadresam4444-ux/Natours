const Review = require('../models/reviewModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const httpStatusText = require('../utils/httpStatusText');
const factory = require('./handlerFactory');

const getReviews = factory.getAll(Review);
const getReview = factory.getOne(Review);
const validationAndSetIds = asyncWrapper(async (req, res, next) => {
  if (!req.body.tour) req.body.tour = req.params.tourId;
  if (!req.body.user) req.body.user = req.user.id;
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
  next();
});
const deleteReview = factory.deleteOne(Review);
const updateOne = factory.updateOne(Review);
const createReview = factory.createOne(Review);
module.exports = {
  getReviews,
  getReview,
  createReview,
  deleteReview,
  updateOne,
  validationAndSetIds
};
