const  express = require ("express");

const  {
  register,
  login,
  generateToken
} = require( "../controllers/Auth.controller.js");

const router = express.Router();

router.post("/register", register);
router.post("/login", login );
router.post("/generateToken", generateToken )

module.exports = router;