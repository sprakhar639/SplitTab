import { LogoMark } from "./Logo";

// Full-screen, on-brand loading state (used while the session is checked), so
// the app never flashes a blank white page.
export default function SplashLoader({ label = "Checking your session…" }) {
  return (
    <div className="st-splash" role="status" aria-live="polite">
      <div className="st-splash-glow" aria-hidden="true" />
      <div className="st-splash-mark" aria-hidden="true">
        <span className="st-splash-ring" />
        <LogoMark className="size-14" />
      </div>
      <p className="st-splash-label">{label}</p>
    </div>
  );
}
