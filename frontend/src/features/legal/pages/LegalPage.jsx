import { Link, useNavigate } from "react-router-dom";

import "../../auth/styles/AuthScreen.css";

const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL?.trim();

// Short, factual summaries of what SplitTab actually does today. Replace with
// your reviewed legal text before a public release.
const PAGES = {
  privacy: {
    title: "Privacy Policy",
    intro: "A plain-language summary of the information SplitTab stores.",
    sections: [
      {
        heading: "Account information",
        body: "When you sign up we store your name, email address and a username. Your password is stored as a salted hash, never as plain text.",
      },
      {
        heading: "Google sign-in",
        body: "If you choose Google sign-in, we receive your name and email address from Google to create or find your account.",
      },
      {
        heading: "Groups and expenses",
        body: "The groups, members, expenses and settlements you or your group members add are stored so balances can be calculated and shown to the people in that group.",
      },
      {
        heading: "Sessions",
        body: "We keep session information so you stay logged in until you log out or the session expires.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: "The basics of using SplitTab.",
    sections: [
      {
        heading: "Using SplitTab",
        body: "SplitTab helps you track shared expenses and see who owes whom. Please use it lawfully and keep your login details private.",
      },
      {
        heading: "Accuracy of balances",
        body: "Balances are calculated from the expenses and settlements that you and your group members enter. Please check entries are correct.",
      },
      {
        heading: "Your account",
        body: "You are responsible for activity under your account. Tell us if you think someone else has accessed it.",
      },
    ],
  },
  support: {
    title: "Help & Support",
    intro: "Need a hand with SplitTab?",
    sections: [
      {
        heading: "Contact us",
        body: SUPPORT_EMAIL
          ? null
          : "Support contact details will be published here soon.",
        email: SUPPORT_EMAIL,
      },
      {
        heading: "Forgot your password?",
        body: null,
        link: { to: "/forgot-password", label: "Reset it here" },
      },
    ],
  },
};

export default function LegalPage({ page }) {
  const navigate = useNavigate();
  const content = PAGES[page];

  function goBack() {
    // Opened in a new tab from the sign-up form: there is nothing to go back to.
    if (window.history.length > 1) navigate(-1);
    else navigate("/login");
  }

  return (
    <main className="as-screen as-legal-page">
      <article className="as-legal-card">
        <button type="button" className="as-legal-back" onClick={goBack}>
          ← Back
        </button>

        <h1>{content.title}</h1>
        <p className="as-legal-intro">{content.intro}</p>

        {content.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body && <p>{section.body}</p>}
            {section.email && (
              <p>
                <a href={`mailto:${section.email}`}>{section.email}</a>
              </p>
            )}
            {section.link && (
              <p>
                <Link to={section.link.to}>{section.link.label}</Link>
              </p>
            )}
          </section>
        ))}
      </article>
    </main>
  );
}
