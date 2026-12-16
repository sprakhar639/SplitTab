import { useState } from "react";

import { isEnabled } from "../../../config/features";
import { BoltIcon, CheckCircleIcon, GroupsIcon } from "./AuthIcons";

const STEPS = [
  { icon: GroupsIcon, title: "Groups", text: "Plan trips together" },
  { icon: BoltIcon, title: "Split", text: "Divide expenses" },
  { icon: CheckCircleIcon, title: "Settle", text: "Clear balances" },
];

// Same curves as the desktop brand panel (viewBox 540 x 76).
const WIRES = ["M124 38C158 6 208 6 242 38", "M298 38C332 70 384 70 420 38"];

// Compact Groups -> Split -> Settle strip with the animated current, shown
// above the heading on tablet / mobile where the big brand features are hidden.
export default function AuthMiniSteps() {
  const enabled = isEnabled("authFeatureStrip");
  // Wall-clock phase so the animation stays in sync with the rest of the page.
  const [phase] = useState(() => ((Date.now() / 1000) % 3600).toFixed(2));

  if (!enabled) return null;

  return (
    <ul
      className="as-mini-steps"
      style={{ "--as-now": phase }}
      aria-label="How SplitTab works"
    >
      <li className="as-mini-flow" aria-hidden="true">
        <svg viewBox="0 0 540 76" fill="none">
          {WIRES.map((d, i) => (
            <g key={d} style={{ "--seg": i }}>
              <path className="as-wire" d={d} />
              <path className="as-current" d={d} pathLength="100" />
              <path
                className="as-current as-current-core"
                d={d}
                pathLength="100"
              />
            </g>
          ))}
        </svg>
      </li>

      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title} style={{ "--i": i }}>
          <div className="as-node">
            <Icon className="as-mini-icon" />
          </div>
          <strong>{title}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
