import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function CreatePost() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreatePost = async (e) => {
    e.preventDefault();

    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Please enter both a title and content.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("You are not logged in. Please login first.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://blog-platform-vzf0.onrender.com/api/posts/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            content: content.trim(),
          }),
        }
      );

      const data = await response.json();

      console.log("Server response:", data);

      if (!response.ok) {
        setError(data.message || "Failed to create post.");
        return;
      }

      alert("Post published successfully!");

      setTitle("");
      setContent("");

      navigate("/dashboard");

    } catch (error) {
      console.error("Publish error:", error);
      setError(
        "Unable to connect to the server. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">

      <div className="auth-card">

        <h1>Create Post</h1>

        <p>
          Share your ideas with the community.
        </p>

        <form onSubmit={handleCreatePost}>

          <input
            type="text"
            placeholder="Post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Write your blog post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="10"
          />

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Publishing..."
              : "Publish Post"}
          </button>

        </form>

        <p>
          <Link to="/dashboard">
            ← Back to Dashboard
          </Link>
        </p>

      </div>

    </div>
  );
}

export default CreatePost;