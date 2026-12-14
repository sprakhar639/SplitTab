import { useState } from "react";

import {
  AlertIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  SpinnerIcon,
} from "./AuthIcons";

// Error text that expands smoothly instead of popping in. The last message is
// kept while collapsing so the text doesn't vanish before the space closes.
function FieldError({ id, message }) {
  const [last, setLast] = useState(message || "");
  if (message && message !== last) setLast(message);

  return (
    <div className="as-field-error-wrap" data-open={Boolean(message)}>
      <div>
        <p
          id={id}
          className="as-field-error"
          role={message ? "alert" : undefined}
        >
          <AlertIcon aria-hidden="true" />
          <span>{message || last}</span>
        </p>
      </div>
    </div>
  );
}

// One text / email / password input with an icon. Every auth field uses this,
// so focus, error and disabled states are identical everywhere.
export function AuthField({
  id,
  label,
  icon: Icon,
  type = "text",
  error,
  describedBy,
  disabled = false,
  children,
  ...inputProps
}) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const errorId = `${id}-error`;

  return (
    <div className="as-auth-field">
      <div
        className="as-field-box"
        data-invalid={Boolean(error)}
        data-disabled={disabled}
      >
        <Icon className="as-field-icon" aria-hidden="true" />

        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [error ? errorId : null, describedBy].filter(Boolean).join(" ") ||
            undefined
          }
          disabled={disabled}
          {...inputProps}
        />

        {isPassword && (
          <button
            type="button"
            className="as-password-toggle"
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            disabled={disabled}
            onClick={() => setRevealed((v) => !v)}
          >
            <EyeIcon data-on={revealed} />
            <EyeOffIcon data-on={!revealed} />
          </button>
        )}
      </div>

      <FieldError id={errorId} message={error} />
      {children}
    </div>
  );
}

// Custom checkbox with a smooth checked transition.
export function AuthCheck({
  id,
  checked,
  onChange,
  error,
  disabled,
  children,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="as-auth-field">
      <label className="as-check-option" data-invalid={Boolean(error)}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        <span className="as-check-box" aria-hidden="true">
          <CheckIcon />
        </span>
        <span>{children}</span>
      </label>

      <FieldError id={errorId} message={error} />
    </div>
  );
}

// Primary action button: loading spinner, success tick, no double submits.
export function AuthSubmit({ loading, done, loadingText, doneText, children }) {
  return (
    <button
      type="submit"
      className="as-auth-submit"
      disabled={loading || done}
      aria-busy={loading}
      data-state={done ? "done" : loading ? "loading" : "idle"}
    >
      {loading ? (
        <>
          <SpinnerIcon className="as-spinner" aria-hidden="true" />
          {loadingText}
        </>
      ) : done ? (
        <>
          <CheckIcon aria-hidden="true" />
          {doneText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

// Form-level failure message (wrong password, server error, …).
export function AuthAlert({ children }) {
  if (!children) return null;

  return (
    <p className="as-form-alert" role="alert">
      <AlertIcon aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
