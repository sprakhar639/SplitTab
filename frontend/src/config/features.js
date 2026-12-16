import { FLAGS } from "./featureFlags";

// The on/off switches live in ./featureFlags.js. This file holds the logic
// and the "coming soon" texts, so there is normally nothing to edit here.

const MOCKS_ENABLED = import.meta.env.VITE_ENABLE_MOCKS === "true";

// Text shown on "coming soon" screens. Not a switch: use FLAGS above.
export const FEATURES = {
  expenseHistory: {
    title: "Expense history",
    description:
      "Browse every expense in your groups, with filters, grouping and details.",
    highlights: [
      "Search and filter by group, date and who paid",
      "Group expenses by date, group or person",
      "See how each expense was split",
    ],
    needs: ["GET /expense/:groupId/expenses"],
  },
  groupBalances: {
    title: "Group balances",
    description: "See who's up and who's down in this group.",
    needs: ["GET /expense/:groupId/expenses", "GET /settlements/:groupId"],
  },
  paymentHistory: {
    title: "Payment history",
    description: "A record of every payment made in this group.",
    needs: ["GET /settlements/:groupId"],
  },
  peopleBalances: {
    title: "Settlements",
    description:
      "See what you owe and are owed by each person, across all your groups.",
    highlights: [
      "One balance per person across every group",
      "Settle up or send a reminder in one click",
      "Breakdown of what you owe in each group",
    ],
    needs: [
      "GET /expense/:groupId/expenses",
      "GET /settlements/:groupId",
      "POST /settlements/remind",
    ],
  },
  memberSearch: {
    title: "Find people",
    description: "Search for people by name, username or email.",
    needs: ["GET /users/search?q="],
  },
  invites: {
    title: "Email invites",
    description: "Invite people who don't have a SplitTab account yet.",
    needs: ["GET/POST/DELETE /groups/:groupId/invites"],
  },
  assistant: {
    title: "Munshi AI",
    description:
      "Your AI bookkeeper. Ask questions about your spending and balances in plain language.",
    highlights: [
      "“Where did I spend the most this week?”",
      "“Who owes me the most this month?”",
      "“Which expenses have been the most expensive?”",
    ],
    needs: ["POST /assistant/chat"],
  },
  reminders: {
    title: "Reminders",
    description:
      "Nudges, recurring expenses and spending reports on a schedule.",
    highlights: [
      "Get nudged when you owe money, or nudge people who owe you",
      "Add rent and bills automatically every month",
      "A weekly or monthly spending digest",
    ],
    needs: ["GET/POST/PATCH/DELETE /reminders"],
  },
  paymentReminders: {
    title: "Payment reminders",
    description: "Send a reminder to someone who owes you.",
    needs: ["POST /settlements/remind"],
  },
  integrations: {
    title: "Integrations",
    description: "Choose where your reminders and spending reports are sent.",
    highlights: [
      "WhatsApp, Telegram and SMS",
      "Slack and Discord channels for shared groups",
      "Email, always on",
    ],
    needs: ["GET/POST/DELETE /integrations"],
  },
  help: {
    title: "Help & Support",
    description: "Guides, answers and a way to reach the SplitTab team.",
    highlights: [
      "How splitting, settling and reminders work",
      "Contact support from inside the app",
    ],
    needs: [],
  },
  profileEditing: {
    title: "Edit your profile",
    description: "Change your name, username, email and password.",
    needs: ["PATCH /users/me", "PATCH /users/me/password"],
  },
};


// True when the feature is switched on in FLAGS above.
// Throws on an unknown name so a typo can't silently hide something.
export function isEnabled(key) {
  if (!(key in FLAGS)) throw new Error(`Unknown feature flag "${key}"`);

  return FLAGS[key] || (MOCKS_ENABLED && key in FEATURES);
}

// Old name, still used around the app.
export const isFeatureReady = isEnabled;

// Link to a group's settle-up page, or to the group itself when Settle Up is off.
export function settlePath(groupId) {
  return isEnabled("settleUp")
    ? `/groups/${groupId}/settle`
    : `/groups/${groupId}`;
}

// Where "go home" should land: the first main page that is switched on.
const HOME_ORDER = [
  ["dashboard", "/dashboard"],
  ["groups", "/groups"],
  ["expenseHistory", "/activity"],
  ["peopleBalances", "/balances"],
  ["assistant", "/munshi-ai"],
  ["notifications", "/notifications"],
  ["profile", "/profile"],
];

export function homePath() {
  return HOME_ORDER.find(([key]) => isEnabled(key))?.[1] ?? "/login";
}
