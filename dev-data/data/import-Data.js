const fs = require('fs');
const dotenv = require('dotenv').config();
const mongoose = require('mongoose');
// const DATABASE_URL = process.env.DATABASE;
// const PASSWORD = process.env.PASSWORD;
// const DB = DATABASE_URL.replace('<db_password>', PASSWORD);
const tourModel = require(`${__dirname}/../../models/tourModel.js`);
const userModel = require(`${__dirname}/../../models/userModel.js`);
const reviewModel = require(`${__dirname}/../../models/reviewModel.js`);

mongoose
  .connect('mongodb://localhost:27017/Natours')
  .then(() => {
    console.log('DB connected');
  })
  .catch(err => {
    console.log(err);
  });

const users = JSON.parse(fs.readFileSync(`${__dirname}/users.json`, 'utf-8'));
const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/reviews.json`, 'utf-8')
);
const tours = JSON.parse(fs.readFileSync(`${__dirname}/tours.json`, 'utf-8'));
const importData = async () => {
  try {
    await tourModel.create(tours);
    await userModel.create(users, { validateBeforeSave: false });
    await reviewModel.create(reviews);
    console.log('data Successfully imported ✅');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};
const deleteData = async () => {
  try {
    await tourModel.deleteMany();
    await userModel.deleteMany();
    await reviewModel.deleteMany();
    console.log('data Successfully deleted 🧨');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};
console.log(process.argv);
if (process.argv[2] == '--import') {
  importData();
} else if (process.argv[2] == '--delete') {
  deleteData();
}
