const express = require("express");
const { chatWithGemini } = require("../controllers/chatbotController");
const { strictAuthMiddleware } = require("../middlewares/auth");

const router = express.Router();

router.post("/chatbot/chat", strictAuthMiddleware, chatWithGemini);

module.exports = router;
