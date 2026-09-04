const express = require("express");

const router = express.Router();
const seedController = require("../controllers/seed.controller");
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

router.post(
  "/default-content",
  auth,
  admin,
  seedController.seedDefaultWebsiteContent
);

module.exports = router;
