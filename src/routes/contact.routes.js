const express = require("express");
const router = express.Router();

const contactController = require("../controllers/contact.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

// --- Header Contact ---
router.post("/header", auth, admin, contactController.upsertHeaderContact);
router.get("/header", contactController.getHeaderContact);
router.delete("/header", auth, admin, contactController.resetHeaderContact);

// --- Contact Info ---
router.post("/info", auth, admin, contactController.upsertContactInfo);
router.get("/info", contactController.getContactInfo);
router.delete("/info", auth, admin, contactController.resetContactInfo);

// --- Contact Form Messages ---
router.post("/form", contactController.submitContactForm);
router.get("/form", auth, admin, contactController.getContactMessages);
router.put("/form/:id", auth, admin, contactController.updateContactMessageStatus);
router.delete("/form/:id", auth, admin, contactController.deleteContactMessage);

module.exports = router;
