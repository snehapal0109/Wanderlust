const dns = require("dns");
dns.setServers(["8.8.8.8"]);
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

require("dotenv").config();
const MONGO_URL = process.env.MONGO_URL;


async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected DB!");

    await initDb();

    mongoose.connection.close();
}

const initDb = async () => {
    await Listing.deleteMany({});

    const dataWithOwner = initData.data.map((obj) => ({
        ...obj,
        owner: "6ad5cf6b539339fac9ec1346"
    }));

    await Listing.insertMany(dataWithOwner);

    console.log("Initialized DB!");
};

main().catch((err) => {
    console.log(err);
});
