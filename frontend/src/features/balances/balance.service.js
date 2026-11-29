import api from "../../services/api";

// Get current user's group balance
export async function getMyBalance(groupId, userId) {
  return api.get(`/settlements/balance/${groupId}/${userId}`);
}

// Calculate net balance for every group member
export function getMemberNetBalances(members, expenses, settlements) {
  const net = new Map(members.map((member) => [member.id, 0]));

  const adjust = (userId, amount) =>
    net.set(userId, (net.get(userId) ?? 0) + amount);

  for (const expense of expenses) {
    adjust(expense.paidBy.id, expense.amount);

    for (const split of expense.splits) {
      adjust(split.userId, -split.amount);
    }
  }

  for (const settlement of settlements) {
    adjust(settlement.fromUserId, settlement.amount);
    adjust(settlement.toUserId, -settlement.amount);
  }

  return [...net.entries()]
    .map(([userId, amount]) => ({
      userId,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);
}

// Calculate what each person owes or is owed
export function getPeopleBalances(expenses, settlements, myId) {
  const people = new Map();

  function person(member) {
    if (!people.has(member.id)) {
      people.set(member.id, {
        ...member,
        net: 0,
        groups: new Map(),
      });
    }

    return people.get(member.id);
  }

  function adjust(userId, group, amount) {
    const entry = people.get(userId);

    if (!entry) return;

    entry.net += amount;

    const current = entry.groups.get(group.id) ?? {
      group,
      amount: 0,
    };

    entry.groups.set(group.id, {
      group,
      amount: current.amount + amount,
    });
  }

  const groupsById = new Map();

  for (const expense of expenses) {
    groupsById.set(expense.group.id, expense.group);

    for (const member of expense.members) {
      if (member.id !== myId) {
        person(member).groups.set(expense.group.id, {
          group: expense.group,
          amount: 0,
        });
      }
    }
  }

  for (const expense of expenses) {
    for (const split of expense.splits) {
      if (expense.paidBy.id === myId && split.userId !== myId) {
        adjust(split.userId, expense.group, split.amount);
      }

      if (split.userId === myId && expense.paidBy.id !== myId) {
        adjust(expense.paidBy.id, expense.group, -split.amount);
      }
    }
  }

  for (const settlement of settlements) {
    const group = groupsById.get(settlement.groupId);

    if (!group) continue;

    if (settlement.fromUserId === myId) {
      adjust(settlement.toUserId, group, settlement.amount);
    }

    if (settlement.toUserId === myId) {
      adjust(settlement.fromUserId, group, -settlement.amount);
    }
  }

  return [...people.values()]
    .map((entry) => ({
      ...entry,
      groups: [...entry.groups.values()].sort(
        (a, b) => Math.abs(b.amount) - Math.abs(a.amount),
      ),
    }))
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
}
