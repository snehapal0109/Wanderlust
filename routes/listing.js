const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema} = require("../schema.js");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");

// INDEX ROUTE
router.get("/", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listing/index.ejs", { allListings });
}));

// NEW ROUTE

router.get("/new", isLoggedIn, (req, res) => {
    res.render("listing/new.ejs");
});

// SHOW ROUTE

router.get("/:id", wrapAsync(async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id).populate("reviews").populate("owner");
    if (!listing) {
        req.flash("error", "Listing  you requested was not found!");
        return res.redirect("/listing");
    }
    console.log(listing);
    res.render("listing/show.ejs", { listing });
}));

//Create Route
router.post("/",
    isLoggedIn,
    isOwner,
    validateListing,

    wrapAsync(async (req, res, next) => {
   
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        await newListing.save();
        req.flash("success","New Listing Created!");
        res.redirect("/listing");
    
}));

// EDIT ROUTE

router.get("/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync (async (req, res, next) => {
        let { id } = req.params;
        const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing  you requested was not found!");
        return res.redirect("/listing");
    }
        res.render("listing/edit.ejs", { listing });
    
}));


router.put("/:id",
    isLoggedIn,
    validateListing,
    wrapAsync(async (req, res) => {
        let { id } = req.params;

        await Listing.findByIdAndUpdate(
            id,
            { ...req.body.listing },
            { runValidators: true }
        );

        req.flash("success", "Listing Updated!");
        res.redirect(`/listing/${id}`);
    })
);

// DELETE ROUTE
router.delete("/:id",
    isLoggedIn,
    isOwner,
    wrapAsync (async (req, res, next) => {
        let { id } = req.params;
        const deletedListing = await Listing.findByIdAndDelete(id);
        console.log("Deleted:", deletedListing);
        req.flash("success","Listing Deleted!")
        res.redirect("/listing");
}));

module.exports = router;