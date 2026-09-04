const express = require("express");
const router = express.Router();

const paymentsController = require("../controllers/payments.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

router.post(
    "/",
    auth,
    admin,
    upload.single("img"),
    uploadImageToCloudinary("payments"),
    paymentsController.createPayment
);

router.get("/", paymentsController.getPayments);

router.delete("/:id", auth, admin, paymentsController.deletePayment);

module.exports = router;
