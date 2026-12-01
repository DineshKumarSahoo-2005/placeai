import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import "./login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      const result = await loginUser({
        email: email.trim(),
        password,
      });
      const { user, token } = result.data;

      login(user, token);
      switch (user.role) {
        case "student":
          navigate("/student/dashboard");
          break;
        case "company":
          navigate("/company/dashboard");
          break;
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "interviewer":
          navigate("/interviewer/dashboard");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid email or password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Branding Panel */}
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <a href="/" className="login-logo">
            <div className="login-logo-icon">P</div>
            <span>PlaceAI</span>
          </a>

          <div className="login-brand-message">
            <span className="login-brand-eyebrow">SMART CAMPUS PLACEMENTS</span>

            <h1>
              Your next opportunity
              <br />
              <span>starts here.</span>
            </h1>

            <p>
              Prepare smarter, discover opportunities, and take control of your
              placement journey with PlaceAI.
            </p>
          </div>

          <div className="login-brand-footer">
            <span className="login-brand-dot"></span>
            <span>Empowering the next generation of professionals</span>
          </div>
        </div>
      </section>

      {/* Right Login Panel */}
      <section className="login-form-panel">
        <Link to="/" className="auth-back-home">
          <ArrowLeft size={17} />
          <span>Back to Home</span>
        </Link>
        <div className="login-form-container">
          <div className="login-form-header">
            <span className="login-welcome-label">WELCOME BACK</span>

            <h2>Sign in to PlaceAI</h2>

            <p>Enter your credentials to access your account.</p>
          </div>

          {/* Login Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            {/* Email */}
            <div className="login-input-group">
              <label htmlFor="email">Email address</label>

              <div className="login-input-wrapper">
                <Mail size={18} className="login-input-icon" />

                <input
                  type="email"
                  id="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="login-input-group">
              <label htmlFor="password">Password</label>

              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="login-form-options">
              <label className="login-remember">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              <a href="#" className="login-forgot">
                Forgot password?
              </a>
            </div>

            {error && <div className="login-message login-error">{error}</div>}

            {/* Sign In Button */}
            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              <span>{loading ? "Signing in..." : "Sign in"}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Signup Link */}
          <div className="login-signup-link">
            <p>
              Don't have an account? <a href="/signup">Create account</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
