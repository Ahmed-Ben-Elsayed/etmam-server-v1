const express = require("express");
const router = express.Router();

const partnersController = require("../controllers/partners.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

router.post(
    "/",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("partners"),
    partnersController.createPartnerLogo
);

router.get("/", partnersController.getPartnerLogos);

router.delete("/:id", auth, admin, partnersController.deletePartnerLogo);

module.exports = router;
