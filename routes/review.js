const express = require("express");
const router = express.Router({ mergeParams: true });
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const listing = require("../models/listing.js");
const {validateReview} = require("../middleware.js");

// CREATE REVIEW ROUTE
router.post(
    "/",
    validateReview,
    wrapAsync(async (req, res) => {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listing");
        }

        const newReview = new Review(req.body.review);

        // Save review in database
        await newReview.save();

        // Add review ID to listing without calling listing.save()
        await Listing.findByIdAndUpdate(
            id,
            { $push: { reviews: newReview._id } }
        );

        req.flash("success", "New Review Created!");
        res.redirect(`/listing/${id}`);
    })
);

// DELETE REVIEW ROUTE
router.delete(
    "/:reviewID",
    wrapAsync(async (req, res) => {
        const { id, reviewID } = req.params;

        await Listing.findByIdAndUpdate(id, {
            $pull: { reviews: reviewID }
        });

        await Review.findByIdAndDelete(reviewID);

        req.flash("success", "Review Deleted!");
        res.redirect(`/listing/${id}`);
    })
);

module.exports = router;
