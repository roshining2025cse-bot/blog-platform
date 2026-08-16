import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./App.css";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreatePost from "./pages/CreatePost";
import EditPost from "./pages/EditPost";

function Home() {
  return (
    <div className="home-container">

      <div className="home-card">

        <h1>Welcome to Blog Platform</h1>

        <p>
          Create, share and discuss amazing blog posts
          with other users.
        </p>

        <div className="home-buttons">

          <Link
            to="/login"
            className="home-btn login-btn"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="home-btn register-btn"
          >
            Create Account
          </Link>

        </div>

      </div>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* HOME */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* REGISTER */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
        <Route
  path="/create-post"
  element={<CreatePost />}
/>
{/* EDIT POST */}
<Route
  path="/edit-post/:id"
  element={<EditPost />}
/>

      </Routes>

    </BrowserRouter>
  );
}

export default App;