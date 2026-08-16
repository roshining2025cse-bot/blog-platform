const express = require("express");
const jwt = require("jsonwebtoken");
const Comment = require("../models/Comment");

const router = express.Router();


// =========================
// CREATE COMMENT
// =========================

router.post("/:postId", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "You must be logged in to comment."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty."
      });
    }

    const comment = new Comment({
      content: content.trim(),
      post: req.params.postId,
      author: decoded.id
    });

    await comment.save();

    await comment.populate("author", "name");

    res.status(201).json({
      message: "Comment added successfully!",
      comment
    });

  } catch (error) {
    console.error("Create comment error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired login session."
      });
    }

    res.status(500).json({
      message: "Server error while creating comment."
    });
  }
});


// =========================
// GET COMMENTS
// =========================

router.get("/:postId", async (req, res) => {
  try {
    const comments = await Comment.find({
      post: req.params.postId
    })
      .populate("author", "name")
      .sort({ createdAt: -1 });

    res.json(comments);

  } catch (error) {
    console.error("Get comments error:", error);

    res.status(500).json({
      message: "Server error while loading comments."
    });
  }
});


module.exports = router;