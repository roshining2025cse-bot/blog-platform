import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // Load the post
  useEffect(() => {
    const loadPost = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `https://blog-platform-vzf0.onrender.com/api/posts/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Unable to load post.");
          return;
        }

        setTitle(data.title);
        setContent(data.content);
      } catch (error) {
        console.error(error);
        setError("Unable to connect to server.");
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id, navigate, token]);

  // Save edited post
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      const response = await fetch(
        `https://blog-platform-vzf0.onrender.com/api/posts/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            content,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to update post.");
        return;
      }

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      setError("Unable to connect to server.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Loading Post...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>Edit Post</h1>

        <p>Update your blog post.</p>

        <form onSubmit={handleUpdate}>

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

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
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

export default EditPost;