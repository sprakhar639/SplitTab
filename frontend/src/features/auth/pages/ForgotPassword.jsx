import { useState } from "react";
import { Link } from "react-router-dom";

import AuthBrand from "../components/AuthBrand";
import AuthFooter from "../components/AuthFooter";
import { AuthAlert, AuthField, AuthSubmit } from "../components/AuthField";
import { ArrowRightIcon, CheckIcon, MailIcon } from "../components/AuthIcons";
import api from "../../../services/api";
import "../styles/AuthScreen.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      return "Email is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return "Please enter a valid email address";
    }

    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      setSuccess(
        "If an account exists for this email, a password reset link will be sent. Please check your inbox.",
      );

      setEmail("");
    } catch (error) {
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="as-screen as-login as-recovery">
      <AuthBrand variant="login" />

      <section className="as-auth-form-section">
        <div className="as-auth-container">
          <div className="as-auth-body">
            <div className="as-auth-heading">
              <h2>Forgot password?</h2>
              <p>Enter your email and we’ll send you a reset link</p>
            </div>

            {success && (
              <p className="as-form-success" role="status">
                <CheckIcon aria-hidden="true" />
                <span>{success}</span>
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <AuthField
                id="email"
                name="email"
                type="email"
                label="Email address"
                placeholder="Email address"
                icon={MailIcon}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                disabled={submitting}
                autoComplete="email"
              />

              <AuthAlert>{error}</AuthAlert>

              <AuthSubmit
                loading={submitting}
                loadingText="Sending reset link…"
              >
                Send Reset Link <ArrowRightIcon aria-hidden="true" />
              </AuthSubmit>
            </form>

            <p className="as-auth-footer">
              Remember your password? <Link to="/login">Back to Log In</Link>
            </p>
          </div>
        </div>

        <AuthFooter />
      </section>
    </main>
  );
}
