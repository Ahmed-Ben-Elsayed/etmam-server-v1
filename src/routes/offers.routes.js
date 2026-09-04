const express = require("express");
const router = express.Router();

const offersController = require("../controllers/offers.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

router.post(
    "/",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("offers"),
    offersController.createOffer
);

router.get("/", offersController.getOffers);
router.get("/offer/:slug", offersController.getOfferBySlug);

// --- Header Offers ---
router.post("/header", auth, admin, offersController.upsertHeaderOffers);
router.get("/header", offersController.getHeaderOffers);
router.delete("/header", auth, admin, offersController.resetHeaderOffers);

// --- Consolidated page endpoint ---
router.get("/page-content", offersController.getOffersPage);

router.put(
    "/:id",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("offers"),
    offersController.updateOffer
);

router.delete("/:id", auth, admin, offersController.deleteOffer);

module.exports = router;
