import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import AuthBrand from "../components/AuthBrand";
import AuthFooter from "../components/AuthFooter";
import { AuthAlert, AuthField, AuthSubmit } from "../components/AuthField";
import { ArrowRightIcon, LockIcon } from "../components/AuthIcons";
import api from "../../../services/api";
import "../styles/AuthScreen.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const isPasswordValid = password.length >= 8;

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Invalid or missing reset link. Please request a new one.");
      return;
    }

    if (!isPasswordValid) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/auth/reset-password", {
        password,
        token,
      });

      navigate("/login", {
        replace: true,
        state: {
          successMessage:
            "Password changed successfully. Please log in with your new password.",
        },
      });
    } catch (err) {
      setError(
        err.message ||
          "Unable to reset your password. The link may have expired or already been used.",
      );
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
              <h2>Reset password</h2>
              <p>Create a new password for your SplitTab account</p>
            </div>

            {!token ? (
              <>
                <AuthAlert>This reset link is invalid or incomplete.</AuthAlert>
                <p className="as-auth-footer">
                  <Link to="/forgot-password">Request a new reset link</Link>
                </p>
              </>
            ) : (
              <>
                <form onSubmit={handleSubmit} noValidate>
                  <AuthField
                    id="password"
                    name="password"
                    type="password"
                    label="New password"
                    placeholder="New password"
                    icon={LockIcon}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    error={
                      password && !isPasswordValid
                        ? "Password must be at least 8 characters."
                        : ""
                    }
                    disabled={submitting}
                    autoComplete="new-password"
                  />

                  <AuthField
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirm new password"
                    placeholder="Confirm new password"
                    icon={LockIcon}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    error={
                      confirmPassword && !passwordsMatch
                        ? "Passwords do not match."
                        : ""
                    }
                    disabled={submitting}
                    autoComplete="new-password"
                  />

                  <AuthAlert>{error}</AuthAlert>

                  <AuthSubmit
                    loading={submitting}
                    loadingText="Resetting password…"
                  >
                    Reset Password <ArrowRightIcon aria-hidden="true" />
                  </AuthSubmit>
                </form>

                <p className="as-auth-footer">
                  Remembered your password?{" "}
                  <Link to="/login">Back to Log In</Link>
                </p>
              </>
            )}
          </div>
        </div>

        <AuthFooter />
      </section>
    </main>
  );
}
