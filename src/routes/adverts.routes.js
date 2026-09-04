const express = require("express");
const router = express.Router();

const advertsController = require("../controllers/adverts.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

router.post(
    "/",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("adverts"),
    advertsController.createAdvert
);

router.get("/", advertsController.getAdverts);

router.put(
    "/:id",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("adverts"),
    advertsController.updateAdvert
);

router.delete("/:id", auth, admin, advertsController.deleteAdvert);

module.exports = router;
