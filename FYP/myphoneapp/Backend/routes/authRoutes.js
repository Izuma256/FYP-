const express = require("express");
const rateLimit = require("express-rate-limit");
const { signup, login, googleLogin } = require("../controllers/authController");
const { validateSignup, validateLogin } = require("../middlewares/validators");

const { forgotPassword, resetPassword } = require("../controllers/passwordController");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { status: "error", error: "Too many auth attempts, please try again later." },
});

router.post("/signup", authLimiter, validateSignup, signup);
router.post("/login-user", authLimiter, validateLogin, login);
router.post("/google-login", authLimiter, googleLogin);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

module.exports = router;
