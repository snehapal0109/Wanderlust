// SESSION CONFIGURATION
const MongoStore = require("connect-mongo");

app.set("trust proxy", 1);

const store = MongoStore.create({
    mongoUrl: process.env.MONGO_URL,
    collectionName: "sessions",
    touchAfter: 24 * 3600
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
const MONGO_URL = process.env.MONGO_URL;

async function startServer() {
    try {
        if (!MONGO_URL) {
            throw new Error("MONGO_URL is missing from .env file!");
        }

        await mongoose.connect(MONGO_URL);

        console.log("Connected to Db!");

        app.listen(8080, () => {
            console.log("Server is Listening to port 8080"); 
            console.log("RUNNING FILE:", __dirname);
        });

    } catch (err) {
        console.error("MongoDB Connection Error:", err);
        process.exit(1);
    }
}

startServer();
