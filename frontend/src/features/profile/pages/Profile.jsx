import { useState } from "react";

import { useAuth } from "../../../context/AuthContext";
import FeatureGate from "../../../shared/components/FeatureGate";
import Avatar from "../../../shared/components/Avatar";
import Button from "../../../shared/components/Button";
import Input from "../../../shared/components/Input";
import { changePassword, updateProfile } from "../profile.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

const card = "st-card flex flex-col gap-4 p-5 sm:p-6";

function Notice({ children }) {
  return (
    <p
      role="status"
      className="flex cursor-default items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/80 px-3 py-2 text-sm font-medium text-emerald-800"
    >
      <span className="flex size-5 items-center justify-center rounded-full bg-emerald-700 text-xs text-white">
        ✓
      </span>
      {children}
    </p>
  );
}

function CardHeading({ title, subtitle }) {
  return (
    <div className="border-b border-line pb-3">
      <h2 className="cursor-default select-none text-base font-extrabold tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-0.5 cursor-default text-[13px] text-mute">{subtitle}</p>
    </div>
  );
}

function FormFooter({ children }) {
  return (
    <div className="mt-auto flex justify-end border-t border-line pt-4">
      {children}
    </div>
  );
}

function FormMessages({ errors, notice }) {
  return (
    <>
      {errors.form && (
        <p className="cursor-default rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      {notice && <Notice>{notice}</Notice>}
    </>
  );
}

// PERSONAL DETAILS FORM
function DetailsForm({ user, onSaved }) {
  const [form, setForm] = useState({
    name: user.name ?? "",
    username: user.username ?? "",
    email: user.email ?? "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const changed = ["name", "username", "email"].some(
    (key) => form[key].trim() !== (user[key] ?? ""),
  );

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      form: "",
    }));

    setNotice("");
  }

  function validate() {
    const newErrors = {};

    const name = form.name.trim();
    const username = form.username.trim();
    const email = form.email.trim();

    if (name.length < 2) {
      newErrors.name = "Name must contain at least 2 characters";
    }

    if (!USERNAME_REGEX.test(username)) {
      newErrors.username = "Use 3-20 letters, numbers or underscores";
    }

    if (!EMAIL_REGEX.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const changes = {
      name: form.name.trim(),
      username: form.username.trim().toLowerCase(),
      email: form.email.trim().toLowerCase(),
    };

    setSaving(true);

    try {
      const updatedUser = await updateProfile(changes);

      onSaved(updatedUser);

      setForm({
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
      });

      setNotice("Profile updated successfully");
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={card}>
      <CardHeading
        title="Personal details"
        subtitle="How you appear to the people in your groups."
      />

      <div className="flex flex-col gap-3.5">
        <Input
          id="profile-name"
          name="name"
          label="Full name"
          placeholder="Enter your full name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />

        <Input
          id="profile-username"
          name="username"
          label="Username"
          placeholder="Choose a username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          autoComplete="username"
        />

        <Input
          id="profile-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
      </div>

      <FormMessages errors={errors} notice={notice} />

      <FormFooter>
        <Button type="submit" loading={saving} disabled={!changed || saving}>
          Save changes
        </Button>
      </FormFooter>
    </form>
  );
}

// PASSWORD FORM
function PasswordForm() {
  const empty = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      form: "",
    }));

    setNotice("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};

    if (!form.currentPassword) {
      newErrors.currentPassword = "Enter your current password";
    }

    if (form.newPassword.length < 8) {
      newErrors.newPassword = "Password must contain at least 8 characters";
    } else if (form.newPassword === form.currentPassword) {
      newErrors.newPassword = "Choose a password you haven't used here";
    }

    if (form.confirmPassword !== form.newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);

    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setForm(empty);
      setNotice("Password changed successfully");
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={card}>
      <CardHeading
        title="Password"
        subtitle="Use at least 8 characters you don't use anywhere else."
      />

      <div className="flex flex-col gap-3.5">
        <Input
          id="current-password"
          name="currentPassword"
          type="password"
          label="Current password"
          placeholder="Enter current password"
          value={form.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          autoComplete="current-password"
        />

        <Input
          id="new-password"
          name="newPassword"
          type="password"
          label="New password"
          placeholder="Enter new password"
          value={form.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          autoComplete="new-password"
        />

        <Input
          id="confirm-new-password"
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          placeholder="Confirm your new password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />
      </div>

      <FormMessages errors={errors} notice={notice} />

      <FormFooter>
        <Button type="submit" loading={saving} disabled={saving}>
          Change password
        </Button>
      </FormFooter>
    </form>
  );
}

// Small icon button that copies `value` and briefly shows a tick.
function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={copied ? "Copied" : `Copy ${label}`}
      aria-label={`Copy ${label}`}
      className="inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-white/70 transition hover:bg-[#ffffff26] hover:text-white"
    >
      {copied ? (
        <svg
          viewBox="0 0 24 24"
          className="size-4 text-lime"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="11" height="11" rx="2.5" />
          <path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" />
        </svg>
      )}
    </button>
  );
}

// PROFILE PAGE
export default function Profile() {
  const { user, updateUser, logout } = useAuth();

  const [signingOut, setSigningOut] = useState(false);

  const displayName = user.name || user.username || user.email;

  async function handleLogout() {
    setSigningOut(true);

    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* HERO */}
      <header className="st-hero relative overflow-hidden p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-24 right-40 size-56 rounded-full bg-lime/10 blur-2xl" />

        <div className="relative">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <span className="rounded-full bg-white/15 p-1 ring-1 ring-white/25">
              <Avatar
                name={displayName}
                id={user.id}
                size="size-16 sm:size-20"
                text="text-xl sm:text-2xl"
              />
            </span>

            <div className="min-w-0">
              <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
                {displayName}
              </h1>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                {user.username && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/25 py-0.5 pl-3 pr-1 font-semibold text-lime">
                    @{user.username}
                    <CopyButton value={user.username} label="username" />
                  </span>
                )}

                {user.email && (
                  <span className="inline-flex min-w-0 items-center gap-1 text-white/75">
                    <span className="truncate">{user.email}</span>
                    <CopyButton value={user.email} label="email" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* FORMS */}
      <FeatureGate feature="profileEditing">
        <section className="grid items-stretch gap-4 @3xl:grid-cols-2">
          <DetailsForm user={user} onSaved={updateUser} />
          <PasswordForm />
        </section>
      </FeatureGate>

      {/* SESSION */}
      <FeatureGate feature="profileLogout">
      <section className="st-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-ink">
            Sign out
          </h2>
          <p className="text-[13px] text-mute">
            Log out of SplitTab on this device.
          </p>
        </div>

        <Button
          variant="danger"
          loading={signingOut}
          onClick={handleLogout}
          className="self-start sm:self-auto"
        >
          Log out
        </Button>
      </section>
      </FeatureGate>
    </div>
  );
}
