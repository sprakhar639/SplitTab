import { BoltIcon, CheckCircleIcon, GroupsIcon } from "./AuthIcons";

const STEPS = [
  { icon: GroupsIcon, title: "Groups", text: "Plan trips together" },
  { icon: BoltIcon, title: "Split", text: "Divide expenses" },
  { icon: CheckCircleIcon, title: "Settle", text: "Clear balances" },
];

// Compact Groups -> Split -> Settle strip, shown above the heading on
// tablet / mobile where the big brand-panel features are hidden.
export default function AuthMiniSteps() {
  return (
    <ul className="as-mini-steps" aria-label="How SplitTab works">
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title}>
          <Icon className="as-mini-icon" />
          <strong>{title}</strong>
          <span>{text}</span>
          {i < STEPS.length - 1 && (
            <svg
              className="as-mini-link"
              viewBox="0 0 40 16"
              fill="none"
              aria-hidden="true"
            >
              <path d="M2 12C12 0 28 0 38 12" />
            </svg>
          )}
        </li>
      ))}
    </ul>
  );
}
