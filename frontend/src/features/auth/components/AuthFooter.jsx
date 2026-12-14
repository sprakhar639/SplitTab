import { Link } from "react-router-dom";

// Understated legal / help links shown under both auth forms.
export default function AuthFooter() {
  return (
    <footer className="as-legal-links">
      <Link to="/privacy">Privacy Policy</Link>
      <span aria-hidden="true">·</span>
      <Link to="/terms">Terms of Service</Link>
      <span aria-hidden="true">·</span>
      <Link to="/support">Help &amp; Support</Link>
    </footer>
  );
}
