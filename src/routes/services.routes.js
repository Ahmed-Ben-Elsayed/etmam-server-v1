const express = require("express");
const router = express.Router();

const legalServicesRoutes = require("./legalServices.routes");
const consultingServicesRoutes = require("./consultingServices.routes");

router.use(legalServicesRoutes);
router.use(consultingServicesRoutes);

module.exports = router;
