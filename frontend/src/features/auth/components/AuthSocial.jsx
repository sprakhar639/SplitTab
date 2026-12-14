import { GoogleLogo } from "./AuthIcons";

// Only providers that really work are shown. Right now that is Google, and
// only when VITE_GOOGLE_CLIENT_ID is configured. Google's own button is placed
// invisibly over the circle by AuthLayout, so clicks reach the real sign-in.
export default function AuthSocial({ label, googleError }) {
  const googleConfigured = Boolean(
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim(),
  );

  if (!googleConfigured) return null;

  return (
    <>
      <div className="as-auth-divider">
        <span />
        {label}
        <span />
      </div>

      <div className="as-social-buttons">
        <div
          id="google-signin-button"
          className="as-social-circle"
          title="Continue with Google"
          aria-hidden="true"
        >
          <GoogleLogo />
        </div>
      </div>

      {googleError && (
        <p className="as-field-error as-social-error" role="alert">
          <span>{googleError}</span>
        </p>
      )}
    </>
  );
}
