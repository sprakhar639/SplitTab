// =====================================================================
//  FEATURE SWITCHES  (edit only this file)
//
//  The ONE file that turns frontend features on and off.
//    true  = shown          false = hidden everywhere
//  Change a value, save, and the page, nav item, menu entry, button or
//  section disappears (or comes back). Nothing else needs editing.
//
//  "Hidden" means: the nav / menu / button is not rendered, and visiting
//  the page's URL sends you to the first page that is still on (see
//  homePath() in features.js).
//
//  Flags marked (needs backend) call endpoints that may not exist yet.
//  VITE_ENABLE_MOCKS=true in frontend/.env.local previews those on sample
//  data even when they are false here.
// =====================================================================
export const FLAGS = {
  // ---------------------------------------------------------------
  // PAGES  (sidebar, bottom bar, account menu and the page URL)
  // ---------------------------------------------------------------
  dashboard: true, //          Home page: /dashboard
  groups: true, //             Groups list: /groups
  expenseHistory: true, //     Activity page (/activity) + a group's Expenses tab + expense details
  peopleBalances: true, //     Balances page: /balances (settle with each person)
  assistant: false, //         Munshi AI chat: /munshi-ai (needs backend)
  reminders: false, //         Reminders page: /reminders (needs backend)
  integrations: false, //      Integrations page: /integrations (needs backend)
  help: false, //              Help & Support page in the app: /help
  notifications: false, //      Bell icon + /notifications page
  profile: true, //            Profile / Settings page: /profile
  legalPages: true, //         /privacy /terms /support + the links to them

  // ---------------------------------------------------------------
  // LOG IN / SIGN UP SCREENS
  // ---------------------------------------------------------------
  registration: true, //       Sign Up page, tab and "Create an account" links
  forgotPassword: true, //     "Forgot password?" link + reset pages
  googleLogin: true, //        "Continue with Google" button
  rememberMe: true, //         "Remember me" checkbox on log in
  authFeatureStrip: true, //   Groups > Split > Settle strip on the auth screens

  // ---------------------------------------------------------------
  // HOME (DASHBOARD) SECTIONS
  // ---------------------------------------------------------------
  dashboardSearch: true, //          Search box
  dashboardBalanceSummary: true, //  Net balance / You will get / You need to pay
  dashboardQuickActions: true, //    Add Expense / Settle Up / Create Group buttons
  dashboardPendingPayments: true, // "Pending payments" list
  dashboardRecentActivity: true, //  "Recent activity" list
  dashboardGroups: true, //          "Your groups" list

  // ---------------------------------------------------------------
  // GROUPS
  // ---------------------------------------------------------------
  createGroup: true, //        "Create Group" buttons
  groupSearch: true, //        Search box on the Groups page
  groupMembers: true, //       Members tab + "Members" menu items
  groupSettings: true, //      Settings tab / page of a group
  groupBalances: true, //      Balances tab of a group
  paymentHistory: true, //     Payment history inside a group's settle page
  addExpense: true, //         "Add Expense" buttons + the add-expense page
  settleUp: false, //           "Settle up" buttons + the settle-up page
  memberSearch: true, //       Find people by name / username / email
  invites: false, //           Email invites (needs backend; no screen uses it yet)

  groupSummary: true, //        Balance + totals tiles on a group's Overview
  groupRecentExpenses: true, //  "Recent Expenses" box on a group's Overview
  groupMembersPreview: true, //  "Members" box on a group's Overview
  groupRename: true, //          Rename-group form in group Settings
  groupDelete: true, //          "Delete group" in group Settings

  // ---------------------------------------------------------------
  // ACTIVITY PAGE & EXPENSE DETAILS
  // ---------------------------------------------------------------
  activitySearch: true, //       Search box on Activity
  activityFilters: true, //      Filter button + group / involvement / date filters
  activityTotals: true, //       "Total expenses" / "Your share" tiles
  activityTypeChips: true, //    All / Expenses / Settlements tabs
  expenseEditing: true, //       "Edit" button on an expense
  expenseDeleting: true, //      "Delete" button on an expense

  // ---------------------------------------------------------------
  // SETTLEMENTS & PROFILE
  // ---------------------------------------------------------------
  paymentReminders: false, //  "Send a reminder" to someone who owes you (needs backend)
  profileEditing: true, //     Edit name, username, email and password
  profileLogout: true, //      "Sign out" card on the Profile page
};
