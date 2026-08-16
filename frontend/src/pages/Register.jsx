import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Password requirements
  const passwordRules = {
    length: password.length >= 10,
    uppercase: /[A-Z]/.test(password),
    digit: /\d/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(password),
  };

  const passwordValid =
    passwordRules.length &&
    passwordRules.uppercase &&
    passwordRules.digit &&
    passwordRules.special;

  // Confirm password ONLY checks whether both passwords match
  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Check empty fields
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill all fields.");
      return;
    }

    // Check password requirements
    if (!passwordValid) {
      setError(
        "Password does not meet all the requirements."
      );
      return;
    }

    // IMPORTANT: password and confirm password must match
    if (password !== confirmPassword) {
      setError("Password and Confirm Password must be the same.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://blog-platform-vzf0.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setSuccess("Account created successfully!");

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error(error);
      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>Create Account</h1>

        <p>Join our Blog Platform</p>

        <form onSubmit={handleRegister}>

          {/* NAME */}
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {/* EMAIL */}
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* PASSWORD */}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {/* PASSWORD REQUIREMENTS */}
          <div className="password-rules">
            <p>Password must contain:</p>

            <div
              className={
                passwordRules.length
                  ? "rule valid"
                  : "rule"
              }
            >
              {passwordRules.length ? "✓" : "○"} At least 10
              characters
            </div>

            <div
              className={
                passwordRules.uppercase
                  ? "rule valid"
                  : "rule"
              }
            >
              {passwordRules.uppercase ? "✓" : "○"} At least
              one uppercase letter
            </div>

            <div
              className={
                passwordRules.digit
                  ? "rule valid"
                  : "rule"
              }
            >
              {passwordRules.digit ? "✓" : "○"} At least one
              digit
            </div>

            <div
              className={
                passwordRules.special
                  ? "rule valid"
                  : "rule"
              }
            >
              {passwordRules.special ? "✓" : "○"} At least one
              special character
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          {/* PASSWORD MATCH STATUS */}
          {confirmPassword.length > 0 && (
            <div
              className={
                passwordsMatch
                  ? "password-match valid"
                  : "password-match invalid"
              }
            >
              {passwordsMatch
                ? "✓ Passwords match"
                : "✕ Passwords do not match"}
            </div>
          )}

          {/* SUBMIT */}
          <button type="submit" disabled={loading}>
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        {/* SUCCESS */}
        {success && (
          <p className="success-message">
            {success}
          </p>
        )}

        {/* ERROR */}
        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        <p>
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;