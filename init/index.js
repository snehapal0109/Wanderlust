const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/airbnb";

main()
  .then(() => {
    console.log("Connected DB!");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

// Init the database
const initDb = async () => {
  await Listing.deleteMany({});
   initData.data = initData.data.map((obj) => ({...obj,owner:"6ad5cf6b539339fac9ec1346"}))
  await Listing.insertMany(initData.data);
  console.log("Initialized DB!");
};

initDb();
