import { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  GraduationCap,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";

import { registerUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";

import "./signup.css";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setError("Password must not exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!role) {
      setError("Please select your account type.");
      return;
    }

    try {
      setLoading(true);

      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      setSuccess(result.message || "Account created successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      {/* Branding Panel */}
      <section className="signup-brand-panel">
        <div className="signup-brand-content">
          <Link to="/" className="signup-logo">
            <div className="signup-logo-icon">P</div>
            <span>PlaceAI</span>
          </Link>

          <div className="signup-brand-message">
            <span className="signup-brand-eyebrow">START YOUR JOURNEY</span>

            <h1>
              Build your future.
              <br />
              <span>One step at a time.</span>
            </h1>

            <p>
              Discover opportunities, prepare for placements, and connect with
              companies through one platform.
            </p>
          </div>

          <div className="signup-brand-footer">
            <span className="signup-brand-dot"></span>
            <span>Your career journey starts with a single step</span>
          </div>
        </div>
      </section>

      {/* Signup Panel */}
      <section className="signup-form-panel">
        <Link to="/" className="auth-back-home">
          <ArrowLeft size={17} />
          <span>Back to Home</span>
        </Link>
        <div className="signup-form-container">
          <div className="signup-form-header">
            <span className="signup-welcome-label">CREATE YOUR ACCOUNT</span>

            <h2>Join PlaceAI</h2>

            <p>Get started with your placement journey.</p>
          </div>

          <form className="signup-form" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="signup-input-group">
              <label htmlFor="fullName">Full name</label>

              <div className="signup-input-wrapper">
                <User size={18} className="signup-input-icon" />

                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="signup-input-group">
              <label htmlFor="signupEmail">Email address</label>

              <div className="signup-input-wrapper">
                <Mail size={18} className="signup-input-icon" />

                <input
                  type="email"
                  id="signupEmail"
                  name="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="signup-input-group">
              <label htmlFor="signupPassword">Password</label>

              <div className="signup-input-wrapper">
                <Lock size={18} className="signup-input-icon" />

                <input
                  type={showPassword ? "text" : "password"}
                  id="signupPassword"
                  name="password"
                  placeholder="Create a password (8+ characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="signup-input-group">
              <label htmlFor="confirmPassword">Confirm password</label>

              <div className="signup-input-wrapper">
                <Lock size={18} className="signup-input-icon" />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div className="signup-input-group">
              <label>Choose your account type</label>

              <div className="signup-role-options">
                <label
                  className={`signup-role-card ${
                    role === "student" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={role === "student"}
                    onChange={(e) => setRole(e.target.value)}
                  />

                  <GraduationCap size={23} />

                  <span className="signup-role-title">Student</span>
                  <span className="signup-role-description">
                    Explore placements & opportunities
                  </span>
                </label>

                <label
                  className={`signup-role-card ${
                    role === "company" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="company"
                    checked={role === "company"}
                    onChange={(e) => setRole(e.target.value)}
                  />

                  <Building2 size={23} />

                  <span className="signup-role-title">Company</span>

                  <span className="signup-role-description">
                    Recruit & discover talent
                  </span>
                </label>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="signup-message signup-error">{error}</div>
            )}

            {/* Success */}
            {success && (
              <div className="signup-message signup-success">{success}</div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="signup-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span>→</span>}
            </button>

            <p className="signup-terms">
              By creating an account, you agree to use PlaceAI responsibly.
            </p>
          </form>

          <div className="signup-login-link">
            <p>
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Signup;
