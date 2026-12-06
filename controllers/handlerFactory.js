const { SUCCESS } = require('../utils/httpStatusText');
const asyncWrapper = require('../middleware/asyncWrapper');
const AppError = require('../utils/AppError');
const ApiFeatures = require('../utils/ApiFeatures');

const deleteOne = function(model) {
  return asyncWrapper(async (req, res, next) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) {
      return next(new AppError('no document found with that ID', 404));
    }
    res.status(204).json({ status: SUCCESS, data: null });
  });
};
const updateOne = function(model) {
  return asyncWrapper(async (req, res, next) => {
    const doc = await model.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    if (!doc) {
      return next(new AppError('no document found with that ID', 404));
    }
    res.status(200).json({ status: SUCCESS, data: doc });
  });
};
const createOne = function(model) {
  return asyncWrapper(async (req, res, next) => {
    const doc = await model.create(req.body);
    res.status(201).json({ status: SUCCESS, data: doc });
  });
};

const getOne = function(model, popOptions) {
  return asyncWrapper(async (req, res, next) => {
    let query = model.findById(req.params.id);

    if (popOptions) {
      query = query.populate(popOptions);
    }

    const doc = await query;

    if (!doc) {
      return next(new AppError('This document not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        doc
      }
    });
  });
};
const getAll = function(model) {
  return asyncWrapper(async (req, res) => {
    let filter = {};
    if (req.params.tourId) filter = { tour: req.params.tourId };
    let features = new ApiFeatures(model.find(filter), req.query)
      .filter()
      .sort()
      .limit()
      .paginate();

    const tours = await features.query;
    res.status(200).json({
      status: 'success',
      results: tours.length,
      data: {
        tours
      }
    });
  });
};
module.exports = {
  deleteOne,
  updateOne,
  createOne,
  getOne,
  getAll
};
