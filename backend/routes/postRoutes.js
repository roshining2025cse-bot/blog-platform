const express = require("express");
const jwt = require("jsonwebtoken");
const Post = require("../models/Post");

const router = express.Router();
router.get("/test", (req, res) => {
  res.json({ message: "Post route works!" });
});
// =========================
// CREATE POST
// =========================

router.post("/", async (req, res) => {
  try {
    // Check login token
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "You must be logged in to create a post.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Get post data
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required.",
      });
    }

    // Create post
    const post = new Post({
      title: title.trim(),
      content: content.trim(),
      author: decoded.id,
    });

    await post.save();

    res.status(201).json({
      message: "Post created successfully!",
      post,
    });

  } catch (error) {
    console.error("Create post error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired login session. Please login again.",
      });
    }

    res.status(500).json({
      message: "Server error while creating post.",
    });
  }
});


// =========================
// GET ALL POSTS
// =========================

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    res.json(posts);

  } catch (error) {
    console.error("Get posts error:", error);

    res.status(500).json({
      message: "Server error while loading posts.",
    });
  }
});

// =========================
// LIKE / UNLIKE POST
// =========================
router.post("/:id/like", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "You must be logged in to like a post.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    const userId = decoded.id.toString();

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      // Unlike
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      // Like
      post.likes.push(decoded.id);
    }

    await post.save();

    res.json({
      message: alreadyLiked
        ? "Post unliked."
        : "Post liked.",
      likes: post.likes.length,
      liked: !alreadyLiked,
    });
  } catch (error) {
    console.error("Like error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired login session.",
      });
    }

    res.status(500).json({
      message: "Server error while liking post.",
    });
  }
});

// =========================
// EDIT POST
// =========================

router.put("/:id", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "You must be logged in to edit a post.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Title and content are required.",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    // Only the author can edit
    if (post.author.toString() !== decoded.id.toString()) {
      return res.status(403).json({
        message: "You can only edit your own posts.",
      });
    }

    post.title = title.trim();
    post.content = content.trim();

    await post.save();

    res.json({
      message: "Post updated successfully.",
      post,
    });

  } catch (error) {
    console.error("Edit post error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired login session.",
      });
    }

    res.status(500).json({
      message: "Server error while editing post.",
    });
  }
});


// =========================
// DELETE POST
// =========================

router.delete("/:id", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "You must be logged in to delete a post.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    // Only the author can delete
    if (post.author.toString() !== decoded.id.toString()) {
      return res.status(403).json({
        message: "You can only delete your own posts.",
      });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({
      message: "Post deleted successfully.",
    });

  } catch (error) {
    console.error("Delete post error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired login session.",
      });
    }

    res.status(500).json({
      message: "Server error while deleting post.",
    });
  }
});
// =========================
// GET SINGLE POST
// =========================

router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name email");

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    res.json(post);

  } catch (error) {
    console.error("Get single post error:", error);

    res.status(500).json({
      message: "Server error while loading post.",
    });
  }
});
module.exports = router;