import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string") {
      return data;
    }

    return data?.message || data?.error || fallback;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    if (name === "email") {
      // Changing the email invalidates the current UI verification state.
      setOtp("");
      setOtpSent(false);
      setEmailVerified(false);
      setVerificationToken("");
      setSuccess("");
      setError("");
    }
  };

  const handleSendOtp = async () => {
    const email = form.email.trim().toLowerCase();

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setError("");
    setSuccess("");
    setOtpLoading(true);

    try {
      const response = await api.post("/auth/send-otp", {
        email
      });

      setOtpSent(true);
      setSuccess(
        response.data?.message ||
        "OTP sent. Please check your email."
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to send OTP.")
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the valid 6-digit OTP.");
      return;
    }

    setError("");
    setSuccess("");
    setOtpLoading(true);

    try {
      const response = await api.post("/auth/verify-otp", {
        email: form.email.trim().toLowerCase(),
        otp
      });

      setVerificationToken(response.data.verificationToken);
      setEmailVerified(true);

      setSuccess(
        response.data.message || "Email verified successfully."
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "OTP verification failed.")
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!emailVerified || !verificationToken) {
      setError("Please verify your email before registering.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        ...form,
        email: form.email.trim().toLowerCase(),
        verificationToken
      });

      alert(
        typeof response.data === "string"
          ? response.data
          : "Registration successful."
      );

      navigate("/login");
    } catch (err) {
      setError(
        getErrorMessage(err, "Registration failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">

        <div className="register-banner">
          <div className="register-banner-content">

            <span className="register-small-title">
              JOIN MOVIEBOOKING
            </span>

            <h1>
              Create your account and start booking.
            </h1>

            <p>
              Discover movies, select your favourite shows,
              choose seats and manage your bookings easily.
            </p>

            <div className="register-features">
              <span>✓ Fast movie booking</span>
              <span>✓ Select your favourite seats</span>
              <span>✓ Receive ticket by email</span>
              <span>✓ View booking history</span>
            </div>

          </div>
        </div>

        <div className="register-form-section">
          <div className="register-card">

            <div className="register-heading">
              <span className="create-text">
                GET STARTED
              </span>

              <h2>Create Account</h2>

              <p>
                Verify your email and create your account.
              </p>
            </div>

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}

            {success && (
              <div className="register-success">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="register-field">
                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="register-field">
                <label>Email Address</label>

                <div className="register-email-row">
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    disabled={emailVerified}
                  />

                  {!emailVerified && (
                    <button
                      type="button"
                      className="register-inline-btn"
                      onClick={handleSendOtp}
                      disabled={otpLoading || !form.email.trim()}
                    >
                      {otpLoading
                        ? "Please wait..."
                        : otpSent
                          ? "Resend OTP"
                          : "Send OTP"}
                    </button>
                  )}
                </div>
              </div>

              {otpSent && !emailVerified && (
                <div className="register-field">
                  <label>Enter Email OTP</label>

                  <div className="register-email-row">
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        )
                      }
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                    />

                    <button
                      type="button"
                      className="register-inline-btn"
                      onClick={handleVerifyOtp}
                      disabled={otpLoading || otp.length !== 6}
                    >
                      {otpLoading ? "Checking..." : "Verify OTP"}
                    </button>
                  </div>
                </div>
              )}

              {emailVerified && (
                <div className="register-success">
                  ✓ Email verified successfully
                </div>
              )}

              <div className="register-field">
                <label>Password</label>

                <div className="register-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="register-show-password"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="main-register-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

            </form>

            <div className="register-login">
              <span>Already have an account?</span>
              <Link to="/login">Login</Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;