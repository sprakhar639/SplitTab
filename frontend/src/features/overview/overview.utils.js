import {
  getMemberNetBalances,
  getPeopleBalances,
} from "../balances/balance.service";
import { categoryOf } from "../../services/mockAssistant";

export function sameId(a, b) {
  return a != null && b != null && String(a) === String(b);
}

export function memberNameById(members, userId, myId) {
  if (sameId(userId, myId)) return "You";

  return (
    members.find((member) => sameId(member.id, userId))?.name ??
    `User #${userId}`
  );
}

// Flattens groups into the expense/settlement lists the balance helpers use.
export function flatten(data) {
  const expenses = [];
  const settlements = [];

  for (const group of data?.groups ?? []) {
    const { members, expenses: ge, settlements: gs, ...base } = group;

    for (const expense of ge) {
      expenses.push({ ...expense, group: base, members });
    }

    settlements.push(...gs);
  }

  return { expenses, settlements };
}

// Running net position over time: used for the sparkline on balance cards.
export function buildTrend(expenses, settlements, myId, points = 14) {
  const events = [];

  for (const expense of expenses) {
    const share =
      expense.splits?.find((split) => sameId(split.userId, myId))?.amount ?? 0;
    const paid = sameId(expense.paidBy?.id, myId) ? expense.amount : 0;

    events.push({ at: new Date(expense.createdAt), delta: paid - share });
  }

  for (const settlement of settlements) {
    if (sameId(settlement.fromUserId, myId)) {
      events.push({
        at: new Date(settlement.createdAt),
        delta: settlement.amount,
      });
    } else if (sameId(settlement.toUserId, myId)) {
      events.push({
        at: new Date(settlement.createdAt),
        delta: -settlement.amount,
      });
    }
  }

  events.sort((a, b) => a.at - b.at);

  if (events.length < 3) return null;

  let running = 0;
  const series = events.map((event) => (running += event.delta));

  return series.slice(-points);
}

// Totals and per-person balances across all groups.
export function computeStats(data, myId) {
  const { expenses, settlements } = flatten(data);
  const people = getPeopleBalances(expenses, settlements, myId);

  const owedToMe = people
    .filter((person) => person.net > 0)
    .reduce((sum, person) => sum + person.net, 0);

  const iOwe = people
    .filter((person) => person.net < 0)
    .reduce((sum, person) => sum - person.net, 0);

  const groupBalances = new Map();

  for (const group of data.groups) {
    const nets = getMemberNetBalances(
      group.members,
      group.expenses,
      group.settlements,
    );
    const mine = nets.find((net) => sameId(net.userId, myId));

    groupBalances.set(group.id, mine?.amount ?? 0);
  }

  return {
    people,
    owedToMe,
    iOwe,
    net: owedToMe - iOwe,
    owedCount: people.filter((person) => person.net > 0).length,
    oweCount: people.filter((person) => person.net < 0).length,
    attention: people.filter((person) => person.net !== 0),
    groupBalances,
    trend: buildTrend(expenses, settlements, myId),
  };
}

const CATEGORY_ICONS = {
  Stay: "stay",
  "Food & drinks": "food",
  Travel: "travel",
  Bills: "bills",
  Shopping: "shopping",
  Fun: "fun",
  Other: "other",
};

export function expenseIconKey(description) {
  return CATEGORY_ICONS[categoryOf(description)] ?? "other";
}

// Expenses and settlements merged into one newest-first activity feed.
export function buildActivity(data, myId) {
  const items = [];

  for (const group of data?.groups ?? []) {
    for (const expense of group.expenses) {
      const share =
        expense.splits?.find((split) => sameId(split.userId, myId))?.amount ??
        0;
      const paidByMe = sameId(expense.paidBy?.id, myId);
      const payer = memberNameById(group.members, expense.paidBy?.id, myId);

      items.push({
        id: `e-${group.id}-${expense.id}`,
        kind: "expense",
        title: expense.description || "Expense",
        icon: expenseIconKey(expense.description),
        groupId: group.id,
        groupName: group.name,
        expenseId: expense.id,
        amount: expense.amount,
        share,
        paidByMe,
        payer,
        involved: paidByMe ? "paid" : share > 0 ? "owe" : "none",
        createdAt: expense.createdAt,
      });
    }

    for (const settlement of group.settlements) {
      const fromMe = sameId(settlement.fromUserId, myId);
      const toMe = sameId(settlement.toUserId, myId);
      const other = memberNameById(
        group.members,
        fromMe ? settlement.toUserId : settlement.fromUserId,
        myId,
      );

      items.push({
        id: `s-${group.id}-${settlement.id}`,
        kind: "settlement",
        title: fromMe ? `Settlement to ${other}` : `Settlement from ${other}`,
        icon: "settle",
        groupId: group.id,
        groupName: group.name,
        amount: settlement.amount,
        direction: toMe ? "in" : fromMe ? "out" : "other",
        other,
        involved: fromMe || toMe ? "settle" : "none",
        createdAt: settlement.createdAt,
      });
    }
  }

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// Picks an icon for a group from its name. First matching rule wins.
const GROUP_RULES = [
  [
    "food",
    /food|dinner|lunch|breakfast|brunch|eat|meal|restaurant|cafe|canteen|mess|tiffin|snack|biryani|chai|swiggy|zomato/,
  ],
  ["pizza", /pizza|burger|party food|fast ?food/],
  [
    "drinks",
    /drink|beer|\bbar\b|pub|booze|wine|cocktail|club|nightout|night out/,
  ],
  ["coffee", /coffee|tea|chai/],
  [
    "party",
    /party|birthday|bday|wedding|celebrat|festival|diwali|holi|new year|reunion|function/,
  ],
  ["movie", /movie|film|cinema|netflix|\bshow\b|concert|event/],
  ["game", /game|gaming|cricket|football|sport|match|ipl|badminton|turf/],
  ["gym", /gym|fitness|workout|yoga|health/],
  ["music", /music|band|dj/],
  ["flight", /flight|airport|plane|abroad|international/],
  [
    "road",
    /road ?trip|ride|bike|drive|\bcar\b|cab|uber|\bola\b|fuel|petrol|commute/,
  ],
  [
    "camp",
    /camp|trek|hike|hiking|mountain|manali|himalaya|adventure|ladakh|kasol/,
  ],
  [
    "trip",
    /trip|goa|travel|tour|holiday|vacation|vaca|beach|journey|jaipur|kerala|shimla|outing/,
  ],
  ["stay", /hotel|stay|resort|airbnb|villa|hostel booking/],
  [
    "shopping",
    /shop|mall|market|amazon|flipkart|clothes|grocer|vegetable|kirana/,
  ],
  ["gift", /gift|present|surprise/],
  [
    "bills",
    /bill|wifi|internet|electric|rent|recharge|utility|utilities|maid|gas|water|subscription/,
  ],
  ["home", /flat|home|house|room|roommate|pg\b|apartment|family|household/],
  [
    "college",
    /college|school|class|campus|study|uni\b|university|batch|exam|project|lab|semester|hostel/,
  ],
  [
    "office",
    /office|work|team|colleague|company|buddies|business|startup|client/,
  ],
  ["pet", /\bpet\b|\bdog\b|\bcat\b/],
  ["money", /fund|pool|savings|invest|loan|money|chit/],
];

export function groupIconKey(name = "") {
  const n = String(name).toLowerCase();

  for (const [key, pattern] of GROUP_RULES) {
    if (pattern.test(n)) return key;
  }

  return "people";
}

export function greeting(now = new Date()) {
  const hour = now.getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}
