const express = require("express");
const router = express.Router();

const termsController = require("../controllers/terms.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

// --- Terms Section ---
router.post("/sections", auth, admin, termsController.createTermsSection);
router.get("/sections", termsController.getTermsSections);
router.put("/sections/:id", auth, admin, termsController.updateTermsSection);
router.delete("/sections/:id", auth, admin, termsController.deleteTermsSection);

// --- Terms Item ---
router.post("/items", auth, admin, termsController.addTermsItem);
router.put("/items/:id", auth, admin, termsController.updateTermsItem);
router.delete("/items/:id", auth, admin, termsController.deleteTermsItem);

module.exports = router;
