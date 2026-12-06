

const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError");
const { listingSchema, reviewSchema } = require("./schema.js");

// CHECK LOGIN
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }
    next();
};

// SAVE REDIRECT URL
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session && req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }
    next();
};

// CHECK LISTING OWNER
module.exports.isOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        // CHECK IF LISTING EXISTS
        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listing");
        }

        // CHECK IF OWNER EXISTS
        if (!listing.owner) {
            req.flash("error", "This listing has no owner assigned!");
            return res.redirect(`/listing/${id}`);
        }

        // CHECK IF USER IS OWNER
        if (!listing.owner.equals(req.user._id)) {
            req.flash("error", "You are not the owner of this listing!");
            return res.redirect(`/listing/${id}`);
        }

        next();

    } catch (err) {
        next(err);
    }
};

// VALIDATE LISTING
module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details
            .map((el) => el.message)
            .join(",");

        return next(new ExpressError(400, errMsg));
    }

    next();
};

// VALIDATE REVIEW
module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMsg = error.details
            .map((el) => el.message)
            .join(",");

        return next(new ExpressError(400, errMsg));
    }

    next();
};
