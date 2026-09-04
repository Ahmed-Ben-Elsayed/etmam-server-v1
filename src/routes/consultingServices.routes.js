const express = require("express");
const router = express.Router();

const consultingServicesController = require("../controllers/consultingServices.controller");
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

router.get("/consulting/page-content", consultingServicesController.getConsultingServicesPage);
router.post("/consulting/header", auth, admin, consultingServicesController.upsertHeaderConsultingServices);
router.get("/consulting/header", consultingServicesController.getHeaderConsultingServices);
router.delete("/consulting/header", auth, admin, consultingServicesController.resetHeaderConsultingServices);

router.post(
  "/consulting",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceImages,
  consultingServicesController.createConsultingService
);
router.get("/consulting", consultingServicesController.getConsultingServices);
router.get("/consulting/service/:slug", consultingServicesController.getConsultingServiceBySlug);
router.get("/consulting-categories/:slug", consultingServicesController.getConsultingCategoryBySlug);
router.put(
  "/consulting/:id",
  auth,
  admin,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "img", maxCount: 1 }
  ]),
  uploadServiceImages,
  consultingServicesController.updateConsultingService
);
router.delete("/consulting/:id", auth, admin, consultingServicesController.deleteConsultingService);
router.post(
  "/consulting-categories",
  auth,
  admin,
  upload.single("icon"),
  uploadImageToCloudinary("services"),
  consultingServicesController.createConsultingCategory
);
router.put(
  "/consulting-categories/:id",
  auth,
  admin,
  upload.single("icon"),
  uploadImageToCloudinary("services"),
  consultingServicesController.updateConsultingCategory
);
router.delete("/consulting-categories/:id", auth, admin, consultingServicesController.deleteConsultingCategory);

router.post(
  "/consulting/features",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("services"),
  consultingServicesController.addConsultingServiceFeature
);
router.put(
  "/consulting/features/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("services"),
  consultingServicesController.updateConsultingServiceFeature
);
router.delete("/consulting/features/:id", auth, admin, consultingServicesController.deleteConsultingServiceFeature);

router.post("/consulting/conditions", auth, admin, consultingServicesController.addConsultingServiceCondition);
router.put("/consulting/conditions/:id", auth, admin, consultingServicesController.updateConsultingServiceCondition);
router.delete("/consulting/conditions/:id", auth, admin, consultingServicesController.deleteConsultingServiceCondition);

router.post("/consulting/questions", auth, admin, consultingServicesController.addConsultingServiceQuestion);
router.put("/consulting/questions/:id", auth, admin, consultingServicesController.updateConsultingServiceQuestion);
router.delete("/consulting/questions/:id", auth, admin, consultingServicesController.deleteConsultingServiceQuestion);

module.exports = router;
