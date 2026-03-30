var express = require("express");
var router = express.Router();

const messageController = require("../controllers/messages");
const authHandler = require("../utils/authHandler");

// gửi tin nhắn
router.post("/", authHandler.checkLogin, messageController.sendMessage);

// lấy tin nhắn giữa 2 user
router.get("/:userId", authHandler.checkLogin, messageController.getMessagesByUser);

// lấy message cuối (danh sách chat)
router.get("/", authHandler.checkLogin, messageController.getLastMessages);

module.exports = router;