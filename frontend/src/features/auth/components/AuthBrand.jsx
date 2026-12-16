import { useState } from "react";

import { isEnabled } from "../../../config/features";
import { LogoMark } from "../../../shared/components/Logo";

import { BoltIcon, CheckCircleIcon, GroupsIcon } from "./AuthIcons";

const COPY = {
  login: {
    eyebrow: "SHARED EXPENSES, SIMPLIFIED",
    headline: ["Manage, split, and", "settle expenses"],
    accent: "together.",
    lede: [
      "Create groups, track spending, and settle balances with friends, family, or your team.",
    ],
  },
  register: {
    eyebrow: "JOIN SPLITTAB TODAY",
    headline: ["Start splitting", "expenses in"],
    accent: "seconds.",
    lede: ["Set up in under a minute", "and invite your group."],
  },
};

const FEATURES = [
  { icon: GroupsIcon, title: "Groups", text: "Plan trips together" },
  { icon: BoltIcon, title: "Split", text: "Divide expenses" },
  { icon: CheckCircleIcon, title: "Settle", text: "Clear balances" },
];

// Left brand panel + glowing background curves shared by login and register.
export default function AuthBrand({ variant = "login" }) {
  const copy = COPY[variant] ?? COPY.login;
  // Wall-clock phase (in seconds) so the slow background animations continue
  // seamlessly when switching between Log In and Sign Up (the page remounts).
  const [phase] = useState(() => ((Date.now() / 1000) % 3600).toFixed(2));

  return (
    <>
      <div
        className="as-auth-decor"
        style={{ "--as-now": phase }}
        aria-hidden="true"
      >
        <div className="as-bg" />
        <svg
          className="as-decor as-decor-tl"
          viewBox="0 0 300 150"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="gTL" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#0f5a34" stopOpacity="0" />
              <stop offset="1" stopColor="#5fe04a" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            d="M0 0H215C150 62 85 110 0 135Z"
            fill="url(#gTL)"
            opacity="0.55"
          />
          <path
            d="M215 0C150 62 85 110 0 135"
            fill="none"
            stroke="#8cf06a"
            strokeWidth="1.4"
            opacity="0.8"
          />
        </svg>

        <svg
          className="as-decor as-decor-bl"
          viewBox="0 0 800 130"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="gBL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0f5a34" stopOpacity="0" />
              <stop offset="0.55" stopColor="#2f9a3f" stopOpacity="0.55" />
              <stop offset="1" stopColor="#45c04b" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <path
            d="M0 30C120 0 250 18 380 60C500 98 640 120 800 130H0Z"
            fill="url(#gBL)"
            opacity="0.7"
          />
          <path
            d="M0 30C120 0 250 18 380 60C500 98 640 120 800 130"
            fill="none"
            stroke="#7fe65a"
            strokeWidth="1.3"
            opacity="0.75"
          />
        </svg>

        <svg
          className="as-decor as-decor-br"
          viewBox="0 0 330 240"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="gBR" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#1f8a3a" stopOpacity="0.2" />
              <stop offset="1" stopColor="#5be04a" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path
            d="M330 0C250 25 170 120 115 240H330Z"
            fill="url(#gBR)"
            opacity="0.6"
          />
          <path
            d="M330 0C250 25 170 120 115 240"
            fill="none"
            stroke="#9bf46f"
            strokeWidth="1.6"
            opacity="0.85"
          />
        </svg>
      </div>

      <section className="as-auth-brand-section">
        <div className="as-auth-brand">
          <div className="as-auth-logo">
            <LogoMark className="as-auth-logo-mark" />
            <span className="as-auth-logo-text">SplitTab</span>
          </div>

          <p className="as-auth-eyebrow">{copy.eyebrow}</p>

          <h1 className="as-auth-headline">
            {copy.headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <span className="as-auth-headline-accent">
              {copy.accent}
              <svg
                viewBox="0 0 124 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 9C30 3 70 2 122 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="as-auth-lede">
            {copy.lede.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>

          <ul
            className="as-auth-features"
            style={{
              "--as-now": phase,
              display: isEnabled("authFeatureStrip") ? undefined : "none",
            }}
          >
            {/* Current lines: Groups -> Split -> Settle */}
            <li className="as-flow" aria-hidden="true">
              <svg viewBox="0 0 540 76" fill="none">
                {[
                  "M124 38C158 6 208 6 242 38",
                  "M298 38C332 70 384 70 420 38",
                ].map((d, i) => (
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
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <li key={title} style={{ "--i": i }}>
                <div className="as-node">
                  <Icon className="as-auth-feature-icon" />
                </div>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="as-auth-vline" aria-hidden="true" />
    </>
  );
}
