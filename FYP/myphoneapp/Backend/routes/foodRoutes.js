const express = require("express");
const multer = require("multer");
const { scanFood, analyzeNutrition, logMealFromScan, getFoodHistory } = require("../controllers/foodController");
const { authMiddleware, strictAuthMiddleware } = require("../middlewares/auth");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/scan-food", authMiddleware, upload.single("image"), scanFood);
router.post("/nutrition/analyze", strictAuthMiddleware, analyzeNutrition);
router.post("/nutrition/log-meal", strictAuthMiddleware, logMealFromScan);
router.get("/nutrition/history", strictAuthMiddleware, getFoodHistory);

module.exports = router;
