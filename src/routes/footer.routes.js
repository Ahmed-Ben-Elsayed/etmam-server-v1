const express = require("express");
const router = express.Router();

const footerController = require("../controllers/footer.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

// --- Footer Base ---
router.post(
    "/",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("footer"),
    footerController.upsertFooter
);
router.get("/", footerController.getFooter);
router.delete("/", auth, admin, footerController.resetFooter);

// --- Fast Links ---
router.post("/links", auth, admin, footerController.addFastLink);
router.put("/links/:id", auth, admin, footerController.updateFastLink);
router.delete("/links/:id", auth, admin, footerController.deleteFastLink);

// --- Social Links ---
router.post(
    "/socials",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("footer"),
    footerController.addSocial
);
router.put(
    "/socials/:id",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("footer"),
    footerController.updateSocial
);
router.delete("/socials/:id", auth, admin, footerController.deleteSocial);

module.exports = router;
