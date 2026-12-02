const { SUCCESS } = require('../utils/httpStatusText');
const asyncWrapper = require('../middleware/asyncWrapper');
const AppError = require('../utils/AppError');

const deleteOne = function(model) {
  return asyncWrapper(async (req, res, next) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) {
      return next(new AppError('no document found with that ID', 404));
    }
    res.status(204).json({ status: SUCCESS, data: null });
  });
};

module.exports = {
  deleteOne
};
