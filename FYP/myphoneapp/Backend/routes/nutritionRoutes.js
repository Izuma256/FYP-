const express = require("express");
const { getNutrition } = require("../controllers/nutritionController");
const { authMiddleware } = require("../middlewares/auth");

const router = express.Router();

router.get("/user/nutrition", authMiddleware, getNutrition);

module.exports = router;
