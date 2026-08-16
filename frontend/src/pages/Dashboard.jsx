import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openComments, setOpenComments] = useState({});
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});
  const [commentLoading, setCommentLoading] = useState({});

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const currentUserId = user?.id || user?._id || user?.userId;
// =========================
// LOAD POSTS AND COMMENTS
// =========================

const fetchPosts = async () => {
  try {
    const response = await fetch(
      "https://blog-platform-vzf0.onrender.com/api/posts"
    );

    const data = await response.json();

    if (!response.ok) {
      setError(data.message || "Failed to load posts.");
      return;
    }

    setPosts(data);

    // Load comments for every post
    const commentsData = {};

    for (const post of data) {
      try {
        const commentResponse = await fetch(
          `https://blog-platform-vzf0.onrender.com/api/comments/${post._id}`
        );

        const commentData = await commentResponse.json();

        if (commentResponse.ok) {
          commentsData[post._id] = commentData;
        } else {
          commentsData[post._id] = [];
        }

      } catch (error) {
        console.error(
          "Failed to load comments for post:",
          post._id,
          error
        );

        commentsData[post._id] = [];
      }
    }

    setComments(commentsData);

  } catch (error) {
    console.error("Load posts error:", error);
    setError("Unable to connect to server.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchPosts();
}, []);
  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // =========================
  // LIKE / UNLIKE
  // =========================

  const handleLike = async (postId) => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `https://blog-platform-vzf0.onrender.com/api/posts/${postId}/like`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to like post.");
        return;
      }

      // Update the post immediately
      setPosts((currentPosts) =>
        currentPosts.map((post) => {
          if (post._id !== postId) {
            return post;
          }

          return {
            ...post,
            likes: data.liked
              ? [...(post.likes || []), user.id]
              : (post.likes || []).filter(
                  (id) => id.toString() !== user.id.toString()
                ),
          };
        })
      );

    } catch (error) {
      console.error("Like error:", error);
      alert("Unable to connect to server.");
    }
  };
  // =========================
// DELETE POST
// =========================

const handleDelete = async (postId) => {
  const currentToken = localStorage.getItem("token");

  if (!currentToken) {
    navigate("/login");
    return;
  }

  const confirmed = window.confirm(
    "Are you sure you want to delete this post?"
  );

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(
      `https://blog-platform-vzf0.onrender.com/api/posts/${postId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Unable to delete post.");
      return;
    }

    // Remove the deleted post from the screen
    setPosts((currentPosts) =>
      currentPosts.filter(
        (post) => post._id !== postId
      )
    );

    // Remove its comments from state
    setComments((current) => {
      const updated = { ...current };
      delete updated[postId];
      return updated;
    });

    alert("Post deleted successfully.");

  } catch (error) {
    console.error("Delete error:", error);
    alert("Unable to connect to server.");
  }
};
  // =========================
  // LOAD COMMENTS
  // =========================

  const loadComments = async (postId) => {
    try {
      const response = await fetch(
        `https://blog-platform-vzf0.onrender.com/api/comments/${postId}`
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to load comments.");
        return;
      }

      setComments((current) => ({
        ...current,
        [postId]: data,
      }));

    } catch (error) {
      console.error("Load comments error:", error);
      alert("Unable to connect to server.");
    }
  };

  // =========================
  // TOGGLE COMMENTS
  // =========================

  const handleCommentToggle = async (postId) => {
    const isOpen = openComments[postId];

    setOpenComments((current) => ({
      ...current,
      [postId]: !isOpen,
    }));

    if (!isOpen) {
      await loadComments(postId);
    }
  };

  // =========================
  // ADD COMMENT
  // =========================

  const handleAddComment = async (postId) => {
    const text = commentText[postId]?.trim();

    if (!text) {
      return;
    }

    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      navigate("/login");
      return;
    }

    setCommentLoading((current) => ({
      ...current,
      [postId]: true,
    }));

    try {
      const response = await fetch(
        `https://blog-platform-vzf0.onrender.com/api/comments/${postId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
          body: JSON.stringify({
            content: text,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to add comment.");
        return;
      }

      setComments((current) => ({
        ...current,
        [postId]: [
          data.comment,
          ...(current[postId] || []),
        ],
      }));

      setCommentText((current) => ({
        ...current,
        [postId]: "",
      }));

    } catch (error) {
      console.error("Comment error:", error);
      alert("Unable to connect to server.");
    } finally {
      setCommentLoading((current) => ({
        ...current,
        [postId]: false,
      }));
    }
  };

  // =========================
  // TOTAL COMMENTS
  // =========================

  const totalComments = Object.values(comments)
    .flat()
    .length;

  // =========================
  // RENDER
  // =========================

  return (
    <div className="dashboard-container">

      {/* NAVBAR */}

      <nav className="dashboard-navbar">

        <div className="dashboard-logo">
          Blog Platform
        </div>

        <div className="dashboard-nav-right">

          <span>
            Welcome,{" "}
            <strong>
              {user?.name || "User"}
            </strong>
          </span>

          <button onClick={handleLogout}>
            Logout
          </button>

        </div>

      </nav>

      {/* CONTENT */}

      <main className="dashboard-content">

        {/* HEADER */}

        <div className="dashboard-header">

          <div>
            <h1>
              Welcome to your Dashboard 👋
            </h1>

            <p>
              Create, manage and explore blog posts.
            </p>
          </div>

          <Link
            to="/create-post"
            className="create-post-btn"
          >
            + Create Post
          </Link>

        </div>

        {/* STATS */}

        <div className="dashboard-stats">

          <div className="stat-card">
            <h3>{posts.length}</h3>
            <p>Posts</p>
          </div>

          <div className="stat-card">
            <h3>{totalComments}</h3>
            <p>Comments</p>
          </div>

          <div className="stat-card">
            <h3>
              {posts.reduce(
                (total, post) =>
                  total + (post.likes?.length || 0),
                0
              )}
            </h3>
            <p>Likes</p>
          </div>

        </div>

        {/* POSTS */}

        <section className="posts-section">

          <h2>Recent Posts</h2>

          {loading && (
            <div className="empty-posts">
              <h3>Loading posts...</h3>
            </div>
          )}

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {!loading &&
            !error &&
            posts.length === 0 && (

              <div className="empty-posts">

                <div className="empty-icon">
                  📝
                </div>

                <h3>
                  No posts yet
                </h3>

                <p>
                  Start sharing your ideas by
                  creating your first blog post.
                </p>

                <Link
                  to="/create-post"
                  className="create-post-btn"
                >
                  Create Your First Post
                </Link>

              </div>
            )}

          {!loading &&
            !error &&
            posts.length > 0 && (

              <div className="posts-grid">

                {posts.map((post) => {
                    console.log("THIS POST ID IS:", post._id);


  const likes = post.likes || [];

  const isLiked = user
    ? likes.some(
        (id) =>
          id.toString() ===
          currentUserId?.toString()
      )
    : false;

  const postComments =
    comments[post._id] || [];

  // =========================
  // CHECK POST OWNER
  // =========================

  const postAuthorId = post.author?._id?.toString();
const loggedInUserId = currentUserId?.toString();

console.log("========== OWNER DEBUG ==========");
console.log("POST AUTHOR:", JSON.stringify(post.author, null, 2));
console.log("POST AUTHOR ID:", postAuthorId);
console.log("CURRENT USER:", JSON.stringify(user, null, 2));
console.log("CURRENT USER ID:", loggedInUserId);
console.log("=================================");

const isOwner =
  postAuthorId === loggedInUserId;
                  return (

                    <article
                      className="post-card"
                      key={post._id}
                    >

                      <h3>
                        {post.title}
                      </h3>

                      <p className="post-content">
                        {post.content}
                      </p>

                      {/* POST INFO */}

                      <div className="post-meta">

                        <div>

                          <span>
                            By{" "}
                            {post.author?.name ||
                              "Unknown"}
                          </span>

                          <span>
                            {new Date(
                              post.createdAt
                            ).toLocaleDateString()}
                          </span>

                        </div>

                        {/* ACTIONS */}

                        <div className="post-actions">
                            {/* EDIT - ONLY FOR POST OWNER */}


                          {/* LIKE */}

                          <button
                            type="button"
                            className={
                              isLiked
                                ? "post-action-btn liked"
                                : "post-action-btn"
                            }
                            onClick={() =>
                              handleLike(post._id)
                            }
                          >
                            {isLiked
                              ? "❤️ Liked"
                              : "🤍 Like"}{" "}
                            {likes.length}
                          </button>
                          {isOwner && (
  <button
    type="button"
    className="post-action-btn"
    onClick={() => navigate(`/edit-post/${post._id}`)}
  >
    ✏️ Edit
  </button>
)}
{isOwner && (
  <button
    type="button"
    className="post-action-btn delete-btn"
    onClick={() => handleDelete(post._id)}
  >
    🗑️ Delete
  </button>
)}
                          {/* COMMENT */}

                          <button
                            type="button"
                            className="post-action-btn"
                            onClick={() =>
                              handleCommentToggle(
                                post._id
                              )
                            }
                          >
                            💬 Comment{" "}
                            {postComments.length}
                          </button>

                        </div>

                      </div>

                      {/* COMMENTS */}

                      {openComments[post._id] && (

                        <div className="comments-section">

                          <h4>
                            💬 Comments
                          </h4>

                          {/* ADD COMMENT */}

                          <div className="comment-form">

                            <textarea
                              placeholder="Write a comment..."
                              value={
                                commentText[
                                  post._id
                                ] || ""
                              }
                              onChange={(e) =>
                                setCommentText(
                                  (current) => ({
                                    ...current,
                                    [post._id]:
                                      e.target.value,
                                  })
                                )
                              }
                              rows="3"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                handleAddComment(
                                  post._id
                                )
                              }
                              disabled={
                                commentLoading[
                                  post._id
                                ]
                              }
                            >
                              {commentLoading[
                                post._id
                              ]
                                ? "Posting..."
                                : "Post Comment"}
                            </button>

                          </div>

                          {/* COMMENT LIST */}

                          <div className="comment-list">

                            {postComments.length === 0 && (

                              <p className="no-comments">
                                No comments yet.
                                Be the first to
                                comment!
                              </p>

                            )}

                            {postComments.map(
                              (comment) => (

                                <div
                                  className="comment"
                                  key={comment._id}
                                >

                                  <div className="comment-avatar">
                                    👤
                                  </div>

                                  <div className="comment-body">

                                    <strong>
                                      {comment.author?.name ||
                                        "User"}
                                    </strong>

                                    <p>
                                      {comment.content}
                                    </p>

                                    <small>
                                      {new Date(
                                        comment.createdAt
                                      ).toLocaleString()}
                                    </small>

                                  </div>

                                </div>

                              )
                            )}

                          </div>

                        </div>

                      )}

                    </article>

                  );
                })}

              </div>

            )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;