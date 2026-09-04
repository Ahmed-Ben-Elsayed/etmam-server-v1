const express = require("express");
const router = express.Router();

const homeController = require("../controllers/home.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require(
  "../middlewares/uploadImageToCloudinary"
);
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const uploadServiceIntroducedImages = async (req, res, next) => {
  try {
    if (req.files) {
      if (req.files.icon && req.files.icon[0]) {
        const uploaded = await uploadToCloudinary(
          req.files.icon[0].buffer,
          "home"
        );
        req.iconUrl = uploaded.secure_url;
      }
      if (req.files.img && req.files.img[0]) {
        const uploaded = await uploadToCloudinary(
          req.files.img[0].buffer,
          "home"
        );
        req.imgUrl = uploaded.secure_url;
      }
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Header Home
router.post(
  "/header",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("home"),
  homeController.upsertHeaderHome
);

router.get(
  "/header",
  homeController.getHeaderHome
);

router.delete(
  "/header",
  auth,
  admin,
  homeController.resetHeaderHome
);

// About Home
router.post(
  "/about",
  auth,
  admin,
  homeController.upserthomeAbout
);

router.get(
  "/about",
  homeController.gethomeAbout
);

router.delete(
  "/about",
  auth,
  admin,
  homeController.resethomeAbout
);

// About Features
router.post(
  "/about/features",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("about"),
  homeController.addAboutFeatures
);

router.get(
  "/about/features",
  homeController.getAboutFeatures
);

router.put(
  "/about/features/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("about"),
  homeController.updateAboutFeature
);

router.delete(
  "/about/features/:id",
  auth,
  admin,
  homeController.deleteAboutFeature
);

// Home Ads
router.post(
  "/ads",
  auth,
  admin,
  homeController.upsertHomeAds
);

router.get(
  "/ads",
  homeController.getHomeAds
);

router.delete(
  "/ads",
  auth,
  admin,
  homeController.resetHomeAds
);

// Home Ads Features
router.post(
  "/ads/features",
  auth,
  admin,
  homeController.addHomeAdsFeatures
);

router.get(
  "/ads/features",
  homeController.getHomeAdsFeatures
);

router.put(
  "/ads/features/:id",
  auth,
  admin,
  homeController.updateHomeAdsFeature
);

router.delete(
  "/ads/features/:id",
  auth,
  admin,
  homeController.deleteHomeAdsFeature
);

router.get("/page-content", homeController.getHomePage);

router.get(
  "/services-display-source",
  homeController.getHomeServicesSettings
);

router.post(
  "/services-display-source",
  auth,
  admin,
  homeController.upsertHomeServicesSettings
);

// --- Services Introduced CRUD ---
router.post(
  "/services-introduced",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceIntroducedImages,
  homeController.createServiceIntroduced
);
router.get("/services-introduced", homeController.getServicesIntroduced);
router.put(
  "/services-introduced/:id",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceIntroducedImages,
  homeController.updateServiceIntroduced
);
router.delete("/services-introduced/:id", auth, admin, homeController.deleteServiceIntroduced);

module.exports = router;
