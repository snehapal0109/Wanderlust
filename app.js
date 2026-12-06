
// LOAD ENVIRONMENT VARIABLES
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

// IMPORT PACKAGES
const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");

const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError");

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const User = require("./models/user.js");

// RENDER CONFIGURATION
app.set("trust proxy", 1);

// BASIC MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// EJS SETUP
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);

// DATABASE URL
const MONGO_URL = process.env.MONGO_URL;

// SESSION CONFIGURATION
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing!");
}

if (!MONGO_URL) {
    throw new Error("MONGO_URL is missing!");
}

const store = MongoStore.create({
    mongoUrl: MONGO_URL,
    collectionName: "sessions",
    touchAfter: 24 * 3600
});

store.on("error", (err) => {
    console.log("Session Store Error:", err);
});

const sessionOptions = {
    store,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }
};

// SESSION AND FLASH
app.use(session(sessionOptions));
app.use(flash());

// PASSPORT CONFIGURATION
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// LOCALS FOR EJS
app.use((req, res, next) => {
    res.locals.currUser = req.user || null;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");

    next();
});

// ROOT ROUTE
app.get("/", (req, res) => {
    res.redirect("/login");
});

// LISTING ROUTES
app.use("/listing", listingRouter);

// REVIEW ROUTES
app.use("/listing/:id/reviews", reviewRouter);

// USER ROUTES
app.use("/", userRouter);

// ERROR HANDLER
app.use((err, req, res, next) => {
    const {
        statusCode = 500,
        message = "Something went wrong!"
    } = err;

    console.error(err);

    res.status(statusCode).render("Error", { message });
});

// DATABASE CONNECTION AND SERVER
async function startServer() {
    try {
        await mongoose.connect(MONGO_URL);

        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 8080;

        app.listen(PORT, () => {
            console.log(`Server is listening on port ${PORT}`);
            console.log("RUNNING FILE:", __dirname);
        });

    } catch (err) {
        console.error("MongoDB Connection Error:", err);
        process.exit(1);
    }
}

startServer();
