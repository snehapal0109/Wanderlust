

const express = require("express");
const router = express.Router();

const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");

const {
    isLoggedIn,
    isOwner,
    validateListing
} = require("../middleware.js");

// INDEX ROUTE
router.get("/", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listing/index.ejs", { allListings });
}));

// NEW ROUTE
router.get("/new", isLoggedIn, (req, res) => {
    res.render("listing/new.ejs");
});

// CREATE ROUTE
router.post(
    "/",
    isLoggedIn,
    validateListing,
    wrapAsync(async (req, res) => {
        if (!req.body.listing) {
            throw new ExpressError(400, "Listing data is missing!");
        }

        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        await newListing.save();

        req.flash("success", "New Listing Created!");
        res.redirect("/listing");
    })
);

// SHOW ROUTE
router.get("/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate("reviews")
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }

    res.render("listing/show.ejs", { listing });
}));

// EDIT ROUTE
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        const { id } = req.params;
        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listing");
        }

        res.render("listing/edit.ejs", { listing });
    })
);

// UPDATE ROUTE
router.put(
    "/:id",
    isLoggedIn,
    isOwner,
    validateListing,
    wrapAsync(async (req, res) => {
        const { id } = req.params;

        if (!req.body.listing) {
            throw new ExpressError(400, "Listing data is missing!");
        }

        const updatedListing = await Listing.findByIdAndUpdate(
            id,
            { ...req.body.listing },
            { runValidators: true, new: true }
        );

        if (!updatedListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listing");
        }

        req.flash("success", "Listing Updated!");
        res.redirect(`/listing/${id}`);
    })
);

// DELETE ROUTE
router.delete(
    "/:id",
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        const { id } = req.params;
        const deletedListing = await Listing.findByIdAndDelete(id);

        if (!deletedListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listing");
        }

        req.flash("success", "Listing Deleted!");
        res.redirect("/listing");
    })
);

module.exports = router;