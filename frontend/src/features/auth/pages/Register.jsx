import { useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";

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
  UserIcon,
} from "../components/AuthIcons";
import "../styles/AuthScreen.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same rule the server enforces (8-128 characters); anything beyond that is
// only advice, never a blocker.
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;

function validateField(name, value) {
  switch (name) {
    case "name": {
      const v = value.trim();
      if (!v) return "Enter your full name.";
      if (v.length < 2) return "Name must be at least 2 characters.";
      return "";
    }
    case "email": {
      const v = value.trim();
      if (!v) return "Enter your email address.";
      if (!EMAIL_REGEX.test(v))
        return "Enter a valid email, like name@example.com.";
      return "";
    }
    case "password":
      if (!value) return "Create a password.";
      if (value.length < MIN_PASSWORD) {
        return `Password must be at least ${MIN_PASSWORD} characters.`;
      }
      if (value.length > MAX_PASSWORD) {
        return `Password must be ${MAX_PASSWORD} characters or fewer.`;
      }
      return "";
    default:
      return "";
  }
}

// Advisory strength meter based on length and character variety.
function passwordStrength(password) {
  if (!password) return { score: 0, label: "" };

  let score = 0;
  if (password.length >= MIN_PASSWORD) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < MIN_PASSWORD) return { score: 1, label: "Too short" };

  return {
    score: Math.max(score, 1),
    label: ["", "Weak", "Fair", "Good", "Strong"][score],
  };
}

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const {
    googleError,
    googleAvailable,
    googleSubmitting,
    isNativeAndroid,
    handleNativeGoogleLogin,
  } = useOutletContext();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const submittingRef = useRef(false);

  const strength = passwordStrength(formData.password);
  const lengthOk = formData.password.length >= MIN_PASSWORD;

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear the field's error as soon as it becomes valid; don't nag while typing.
    setErrors((prev) => ({
      ...prev,
      form: "",
      [name]: prev[name] ? validateField(name, value) : "",
    }));
  }

  function handleBlur(e) {
    const { name, value } = e.target;

    if (!value) return; // empty fields are reported on submit
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  }

  function validate() {
    const next = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };

    if (!agreed) {
      next.terms =
        "Please accept the Terms of Service and Privacy Policy to continue.";
    }

    return Object.fromEntries(Object.entries(next).filter(([, v]) => v));
  }

  // The server generates the username; the client never sends one.
  async function handleSubmit(e) {
    e.preventDefault();

    if (submittingRef.current) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      document
        .querySelector('.as-auth-container [aria-invalid="true"]')
        ?.focus();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setDone(true);

      navigate(homePath(), { replace: true });
    } catch (error) {
      setErrors({
        form:
          error.message || "We couldn't create your account. Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="as-screen as-register">
      <AuthBrand variant="register" />

      <section className="as-auth-form-section">
        <div className="as-auth-container">
          <div className="as-auth-topbar">
            <AuthTabs active="register" />
            <AuthMiniSteps />
          </div>

          <div className="as-auth-body">
            <div className="as-auth-heading">
              <h2>Create your account</h2>
              <p>Join SplitTab and start managing shared expenses.</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <AuthField
                id="name"
                name="name"
                label="Full name"
                placeholder="Full name"
                icon={UserIcon}
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.name}
                disabled={submitting}
                autoComplete="name"
              />

              <AuthField
                id="email"
                name="email"
                type="email"
                label="Email"
                placeholder="Email"
                icon={MailIcon}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
                disabled={submitting}
                autoComplete="email"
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
                onBlur={handleBlur}
                error={errors.password}
                disabled={submitting}
                autoComplete="new-password"
                maxLength={MAX_PASSWORD}
                describedBy="password-help"
              >
                <div id="password-help" className="as-password-help">
                  <p data-ok={lengthOk}>
                    <CheckIcon aria-hidden="true" />
                    At least {MIN_PASSWORD} characters
                  </p>

                  <div
                    className="as-strength"
                    data-score={strength.score}
                    data-visible={Boolean(formData.password)}
                  >
                    <span aria-hidden="true" className="as-strength-bars">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="as-strength-label" aria-live="polite">
                      {strength.label && `Strength: ${strength.label}`}
                    </span>
                  </div>
                </div>
              </AuthField>

              <AuthCheck
                id="terms"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setErrors((prev) => ({ ...prev, terms: "" }));
                }}
                error={errors.terms}
                disabled={submitting}
              >
                I agree to the{" "}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener"
                  className="as-auth-link"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener"
                  className="as-auth-link"
                >
                  Privacy Policy
                </Link>
              </AuthCheck>

              <AuthAlert>{errors.form}</AuthAlert>

              <AuthSubmit
                loading={submitting}
                done={done}
                loadingText="Creating account…"
                doneText="Account created"
              >
                Create account <ArrowRightIcon aria-hidden="true" />
              </AuthSubmit>
            </form>

            {isEnabled("googleLogin") && (
              <AuthSocial
                label="or sign up with"
                googleError={googleError}
                googleAvailable={googleAvailable}
                googleSubmitting={googleSubmitting}
                isNativeAndroid={isNativeAndroid}
                onGoogleClick={handleNativeGoogleLogin}
              />
            )}

            <p className="as-auth-footer">
              Already have an account? <Link to="/login">Log In</Link>
            </p>
          </div>
        </div>

        <AuthFooter />
      </section>
    </main>
  );
}
