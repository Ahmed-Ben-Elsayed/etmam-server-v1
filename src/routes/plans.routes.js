const express = require("express");
const router = express.Router();

const plansController = require("../controllers/plans.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

// --- Plans ---
router.post("/", auth, admin, plansController.createPlan);
router.get("/", plansController.getPlans);
router.put("/:id", auth, admin, plansController.updatePlan);
router.delete("/:id", auth, admin, plansController.deletePlan);

// --- Plans Features ---
router.post("/features", auth, admin, plansController.addPlanFeature);
router.put("/features/:id", auth, admin, plansController.updatePlanFeature);
router.delete("/features/:id", auth, admin, plansController.deletePlanFeature);

module.exports = router;
