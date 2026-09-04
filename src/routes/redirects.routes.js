const express = require("express");
const router = express.Router();

const redirectsController = require("../controllers/redirects.controller");
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

router.get("/resolve", redirectsController.resolveRedirect);

router.get("/", auth, admin, redirectsController.getRedirects);
router.post("/", auth, admin, redirectsController.createRedirect);
router.put("/:id", auth, admin, redirectsController.updateRedirect);
router.delete("/:id", auth, admin, redirectsController.deleteRedirect);

module.exports = router;
