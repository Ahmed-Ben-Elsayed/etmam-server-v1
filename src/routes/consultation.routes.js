const express = require("express");
const router = express.Router();

const consultationController = require("../controllers/consultation.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

// Public Endpoint to submit a consultation booking request
router.post("/", consultationController.createConsultation);

// Secured Endpoints for Admin management
router.get("/", auth, admin, consultationController.getConsultations);
router.put("/:id", auth, admin, consultationController.updateConsultationStatus);
router.delete("/:id", auth, admin, consultationController.deleteConsultation);

module.exports = router;
