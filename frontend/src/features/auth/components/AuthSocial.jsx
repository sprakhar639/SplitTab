import { GoogleLogo } from "./AuthIcons";

export default function AuthSocial({
  label,
  googleError,
  googleAvailable,
  googleSubmitting,
  isNativeAndroid,
  onGoogleClick,
}) {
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
        {isNativeAndroid ? (
          <button
            type="button"
            className="as-social-circle"
            title="Continue with Google"
            aria-label="Continue with Google"
            onClick={onGoogleClick}
            disabled={!googleAvailable || googleSubmitting}
          >
            <GoogleLogo />
          </button>
        ) : (
          <div
            id="google-signin-button"
            className="as-social-circle"
            title="Continue with Google"
            aria-hidden="true"
          >
            <GoogleLogo />
          </div>
        )}
      </div>

      {googleSubmitting && (
        <p className="as-social-error" role="status">
          Signing in with Google…
        </p>
      )}

      {googleError && (
        <p className="as-field-error as-social-error" role="alert">
          <span>{googleError}</span>
        </p>
      )}
    </>
  );
}