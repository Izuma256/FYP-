const express = require("express");
const { getUserData, submitOnboarding } = require("../controllers/userController");
const { strictAuthMiddleware, authMiddleware } = require("../middlewares/auth");

const router = express.Router();

router.get("/userdata", strictAuthMiddleware, getUserData);
router.post("/user/onboarding", authMiddleware, submitOnboarding);

module.exports = router;
