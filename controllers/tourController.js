const TourModel = require('../models/tourModel');
const asyncWrapper = require('../middleware/asyncWrapper');
const factory = require('./handlerFactory');
const aliasTopTours = (req, res, next) => {
  if (!req.query.sort) {
    req.query.sort = '-ratingsAverage,price';
  }
  if (!req.query.fields) {
    req.query.fields = 'name,price,ratingsAverage';
  }
  next();
};

const getTourStats = asyncWrapper(async (req, res) => {
  const stats = await TourModel.aggregate([
    {
      $match: { ratingsAverage: { $gte: 4.5 } }
    },
    {
      $group: {
        _id: { $toUpper: '$difficulty' },
        totalTour: { $sum: 1 },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        avgRating: { $avg: '$ratingsAverage' },
        avgPrice: { $avg: '$price' },
        totalRating: { $sum: '$ratingsQuantity' }
      }
    },
    {
      $sort: { totalRating: -1 }
    }
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      stats
    }
  });
});
const getMonthlyPlan = asyncWrapper(async (req, res) => {
  const year = req.params.year;
  const plan = await TourModel.aggregate([
    {
      $unwind: '$startDates'
    },
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id: { $month: '$startDates' },
        numTourStart: { $sum: 1 },
        tours: { $push: '$name' }
      }
    },
    {
      $addFields: {
        month: '$_id'
      }
    },
    {
      $project: {
        _id: 0
      }
    },
    {
      $sort: { month: 1 }
    }
  ]);
  res.status(200).json({
    status: 'success',
    data: {
      plan
    }
  });
});

const getAllTours = factory.getAll(TourModel);
const getTour = factory.getOne(TourModel, { path: 'reviews' });
const createTour = factory.createOne(TourModel);
const updateTour = factory.updateOne(TourModel);
const deleteTour = factory.deleteOne(TourModel);

module.exports = {
  getAllTours,
  getTour,
  createTour,
  updateTour,
  deleteTour,
  aliasTopTours,
  getTourStats,
  getMonthlyPlan
};
