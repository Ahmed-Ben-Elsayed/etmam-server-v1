const express = require("express");
const router = express.Router();

const aboutController = require("../controllers/about.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

// Custom helper to upload vision & mission files to Cloudinary
const uploadVisionMissionImages = async (req, res, next) => {
  try {
    if (req.files) {
      if (req.files.visionImg && req.files.visionImg[0]) {
        const uploaded = await uploadToCloudinary(
          req.files.visionImg[0].buffer,
          "about"
        );
        req.visionImgUrl = uploaded.secure_url;
      }
      if (req.files.missionImg && req.files.missionImg[0]) {
        const uploaded = await uploadToCloudinary(
          req.files.missionImg[0].buffer,
          "about"
        );
        req.missionImgUrl = uploaded.secure_url;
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

// --- Header About ---
router.post(
  "/header",
  auth,
  admin,
  aboutController.upsertHeaderAbout
);
router.get(
  "/header",
  aboutController.getHeaderAbout
);
router.delete(
  "/header",
  auth,
  admin,
  aboutController.resetHeaderAbout
);

// --- About About ---
router.post(
  "/about-about",
  auth,
  admin,
  aboutController.upsertAboutAbout
);
router.get(
  "/about-about",
  aboutController.getAboutAbout
);
router.delete(
  "/about-about",
  auth,
  admin,
  aboutController.resetAboutAbout
);

// --- Vision Mission ---
router.post(
  "/vision-mission",
  auth,
  admin,
  upload.fields([
    { name: "visionImg", maxCount: 1 },
    { name: "missionImg", maxCount: 1 }
  ]),
  uploadVisionMissionImages,
  aboutController.upsertVisionMission
);
router.get(
  "/vision-mission",
  aboutController.getVisionMission
);
router.delete(
  "/vision-mission",
  auth,
  admin,
  aboutController.resetVisionMission
);

// --- About Ads ---
router.post(
  "/ads",
  auth,
  admin,
  aboutController.upsertAboutAds
);
router.get(
  "/ads",
  aboutController.getAboutAds
);
router.delete(
  "/ads",
  auth,
  admin,
  aboutController.resetAboutAds
);

// --- About Ads Features ---
router.post(
  "/ads/features",
  auth,
  admin,
  aboutController.addAboutAdsFeatures
);
router.get(
  "/ads/features",
  aboutController.getAboutAdsFeatures
);
router.put(
  "/ads/features/:id",
  auth,
  admin,
  aboutController.updateAboutAdsFeature
);
router.delete(
  "/ads/features/:id",
  auth,
  admin,
  aboutController.deleteAboutAdsFeature
);

// --- Why Choice ---
router.post(
  "/why-choice",
  auth,
  admin,
  aboutController.upsertWhyChoice
);
router.get(
  "/why-choice",
  aboutController.getWhyChoice
);
router.delete(
  "/why-choice",
  auth,
  admin,
  aboutController.resetWhyChoice
);

// --- Why Choice Features ---
router.post(
  "/why-choice/features",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("about"),
  aboutController.addWhyChoiceFeature
);
router.get(
  "/why-choice/features",
  aboutController.getWhyChoiceFeatures
);
router.put(
  "/why-choice/features/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("about"),
  aboutController.updateWhyChoiceFeature
);
router.delete(
  "/why-choice/features/:id",
  auth,
  admin,
  aboutController.deleteWhyChoiceFeature
);

router.get("/page-content", aboutController.getAboutPage);

module.exports = router;
