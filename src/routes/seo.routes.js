const express = require("express");
const { getSeoMetadata, getAdminSeoAll, saveAdminSeo, generateDefaultSeo } = require("../controllers/seo.controller");
const protect = require("../middlewares/auth");
const adminOnly = require("../middlewares/admin");
const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

const router = express.Router();

// Admin routes (protected)
router.get("/admin/all", protect, adminOnly, getAdminSeoAll);
router.post("/admin/save", protect, adminOnly, upload.single("ogImage"), uploadImageToCloudinary("seo"), saveAdminSeo);
router.post("/admin/generate-default", protect, adminOnly, generateDefaultSeo);

// Get SEO metadata by static pageName or blog/service slug
router.get("/:identifier", getSeoMetadata);

module.exports = router;
