const express = require("express");
const router = express.Router();

const legalServicesController = require("../controllers/legalServices.controller");
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const uploadServiceImages = async (req, res, next) => {
  try {
    if (req.files) {
      if (req.files.icon && req.files.icon[0]) {
        const uploaded = await uploadToCloudinary(req.files.icon[0].buffer, "services");
        req.iconUrl = uploaded.secure_url;
      }
      if (req.files.img && req.files.img[0]) {
        const uploaded = await uploadToCloudinary(req.files.img[0].buffer, "services");
        req.imgUrl = uploaded.secure_url;
      }
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

router.get("/legal/page-content", legalServicesController.getLegalServicesPage);
router.post("/legal/header", auth, admin, legalServicesController.upsertHeaderServices);
router.get("/legal/header", legalServicesController.getHeaderServices);
router.delete("/legal/header", auth, admin, legalServicesController.resetHeaderServices);

router.post(
  "/legal",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceImages,
  legalServicesController.createLegalService
);
router.get("/legal", legalServicesController.getLegalServices);
router.get("/legal/service/:slug", legalServicesController.getLegalServiceBySlug);
router.put(
  "/legal/:id",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceImages,
  legalServicesController.updateLegalService
);
router.delete("/legal/:id", auth, admin, legalServicesController.deleteLegalService);

router.post(
  "/legal/features",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("services"),
  legalServicesController.addLegalServiceFeature
);
router.put(
  "/legal/features/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("services"),
  legalServicesController.updateLegalServiceFeature
);
router.delete("/legal/features/:id", auth, admin, legalServicesController.deleteLegalServiceFeature);

router.post("/legal/conditions", auth, admin, legalServicesController.addLegalServiceCondition);
router.put("/legal/conditions/:id", auth, admin, legalServicesController.updateLegalServiceCondition);
router.delete("/legal/conditions/:id", auth, admin, legalServicesController.deleteLegalServiceCondition);

router.post("/legal/questions", auth, admin, legalServicesController.addLegalServiceQuestion);
router.put("/legal/questions/:id", auth, admin, legalServicesController.updateLegalServiceQuestion);
router.delete("/legal/questions/:id", auth, admin, legalServicesController.deleteLegalServiceQuestion);

module.exports = router;
