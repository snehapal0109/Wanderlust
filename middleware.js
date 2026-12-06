const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError");
const listing = require("./models/listing.js");
const{listingSchema,reviewSchema} = require("./schema.js");
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }
    next();
};
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session && req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }
    next();
};
module.exports.isOwner =  async (req,res,next) => {
    let {id} = req.params;
     const listing = await Listing.findById(id);
            if (!listing.owner.equals(res.locals.currUser._id)) {
                req.flash("error", "You are not Owner of this listing.");
                return res.redirect(`/listing/${id}`);
            }
            next();
};

module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

//validate Review
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg);
    }else {
    next();
    }
};

