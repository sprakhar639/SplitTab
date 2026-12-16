import {
  ChartNoAxesColumn,
  CircleHelp,
  House,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

// Primary navigation shared by the desktop sidebar and mobile bottom bar.
export const NAV_ITEMS = [
  { to: "/dashboard", label: "Home", icon: House, feature: "dashboard" },
  { to: "/groups", label: "Groups", icon: Users, feature: "groups" },
  {
    to: "/munshi-ai",
    label: "Munshi AI",
    icon: Sparkles,
    feature: "assistant",
    special: true,
  },
  {
    to: "/activity",
    label: "Activity",
    icon: ReceiptText,
    feature: "expenseHistory",
  },
  {
    to: "/balances",
    label: "Balances",
    icon: Wallet,
    feature: "peopleBalances",
  },
];

export const NAV_FOOTER = [
  { to: "/profile", label: "Settings", icon: Settings, feature: "profile" },
  { to: "/help", label: "Help & Support", icon: CircleHelp, feature: "help" },
];

// Keep the chart icon import used by feature tiles that want it.
export { ChartNoAxesColumn };
