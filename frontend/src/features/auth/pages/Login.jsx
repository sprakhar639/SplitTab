import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import { homePath, isEnabled } from "../../../config/features";
import { useAuth } from "../../../context/AuthContext";
import AuthBrand from "../components/AuthBrand";
import AuthFooter from "../components/AuthFooter";
import AuthSocial from "../components/AuthSocial";
import AuthMiniSteps from "../components/AuthMiniSteps";
import AuthTabs from "../components/AuthTabs";
import {
  AuthAlert,
  AuthCheck,
  AuthField,
  AuthSubmit,
} from "../components/AuthField";
import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  MailIcon,
} from "../components/AuthIcons";
import "../styles/AuthScreen.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const {
    googleError,
    googleAvailable,
    googleSubmitting,
    isNativeAndroid,
    handleNativeGoogleLogin,
  } = useOutletContext();

  const [formData, setFormData] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const submittingRef = useRef(false);

  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || location.state?.message || "",
  );

  // Clear navigation state after displaying the success message.
  useEffect(() => {
    if (!successMessage) return undefined;

    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    });

    const timer = setTimeout(() => setSuccessMessage(""), 4000);

    return () => clearTimeout(timer);
  }, [successMessage, navigate, location.pathname, location.search]);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
  }

  function validate() {
    const next = {};

    if (!formData.identifier.trim()) {
      next.identifier = "Enter your email or username.";
    }

    if (!formData.password) {
      next.password = "Enter your password.";
    }

    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Guard against double submits (Enter key + click, slow network).
    if (submittingRef.current) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await login({
        identifier: formData.identifier.trim(),
        password: formData.password,
      });

      setDone(true);

      navigate(location.state?.from ?? homePath(), { replace: true });
    } catch (error) {
      setErrors({
        form: error.message || "We couldn't log you in. Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="as-screen as-login">
      <AuthBrand variant="login" />

      <section className="as-auth-form-section">
        <div className="as-auth-container">
          <div className="as-auth-topbar">
            <AuthTabs active="login" />
            <AuthMiniSteps />
          </div>

          <div className="as-auth-body">
            <div className="as-auth-heading">
              <h2>
                Welcome back <span aria-hidden="true">👋</span>
              </h2>
              <p>Log in to your SplitTab account</p>
            </div>

            {successMessage && (
              <p className="as-form-success" role="status">
                <CheckIcon aria-hidden="true" />
                <span>{successMessage}</span>
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <AuthField
                id="identifier"
                name="identifier"
                label="Email or username"
                placeholder="Email or username"
                icon={MailIcon}
                value={formData.identifier}
                onChange={handleChange}
                error={errors.identifier}
                disabled={submitting}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
              />

              <AuthField
                id="password"
                name="password"
                type="password"
                label="Password"
                placeholder="Password"
                icon={LockIcon}
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                disabled={submitting}
                autoComplete="current-password"
              />

              <div className="as-login-options">
                {isEnabled("rememberMe") && (
                  <AuthCheck
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={submitting}
                  >
                    Remember me
                  </AuthCheck>
                )}

                {isEnabled("forgotPassword") && (
                  <Link
                    to="/forgot-password"
                    className="as-auth-link"
                    style={{ marginLeft: "auto" }}
                  >
                    Forgot password?
                  </Link>
                )}
              </div>

              <AuthAlert>{errors.form}</AuthAlert>

              <AuthSubmit
                loading={submitting}
                done={done}
                loadingText="Logging in…"
                doneText="Logged in"
              >
                Log In <ArrowRightIcon aria-hidden="true" />
              </AuthSubmit>
            </form>

            {isEnabled("googleLogin") && (
              <AuthSocial
                label="or continue with"
                googleError={googleError}
                googleAvailable={googleAvailable}
                googleSubmitting={googleSubmitting}
                isNativeAndroid={isNativeAndroid}
                onGoogleClick={handleNativeGoogleLogin}
              />
            )}

            {isEnabled("registration") && (
              <p className="as-auth-footer">
                New to SplitTab? <Link to="/register">Create an account</Link>
              </p>
            )}
          </div>
        </div>

        <AuthFooter />
      </section>
    </main>
  );
}
