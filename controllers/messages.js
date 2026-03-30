const Message = require("../schemas/message");
const mongoose = require("mongoose");

// POST gửi message
exports.sendMessage = async (req, res) => {
  try {
    const from = req.userId; // lấy từ JWT middleware
    const { to, type, content } = req.body;

    const message = new Message({
      from,
      to,
      contentMessage: { type, content }
    });

    await message.save();
    res.send(message);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// GET tin nhắn giữa 2 user
exports.getMessagesByUser = async (req, res) => {
  try {
    const currentUser = req.userId; // lấy từ JWT middleware
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { from: currentUser, to: userId },
        { from: userId, to: currentUser }
      ]
    }).sort({ createdAt: 1 });

    res.send(messages);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// GET tin nhắn cuối cùng mỗi cuộc trò chuyện
exports.getLastMessages = async (req, res) => {
  try {
    const currentUser = req.userId; // lấy từ JWT middleware

    const messages = await Message.aggregate([
      {
        $match: {
          $or: [
            { from: new mongoose.Types.ObjectId(currentUser) },
            { to: new mongoose.Types.ObjectId(currentUser) }
          ]
        }
      },
      {
        $addFields: {
          user: {
            $cond: [
              { $eq: ["$from", new mongoose.Types.ObjectId(currentUser)] },
              "$to",
              "$from"
            ]
          }
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$user",
          lastMessage: { $first: "$$ROOT" }
        }
      }
    ]);

    res.send(messages);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};