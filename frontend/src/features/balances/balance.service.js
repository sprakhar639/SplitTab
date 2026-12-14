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

// Turn net balances into the fewest simple "from pays to" transfers.
// Ties are ordered by user id, so every member gets the same result.
export function getSimplifiedDebts(nets) {
  // Work in paise to avoid rounding errors.
  const inPaise = nets
    .map((net) => ({ userId: net.userId, paise: Math.round(net.amount * 100) }))
    .sort(
      (a, b) =>
        Math.abs(b.paise) - Math.abs(a.paise) ||
        String(a.userId).localeCompare(String(b.userId)),
    );
  const receivers = inPaise.filter((net) => net.paise > 0);
  const transfers = [];

  for (const debtor of inPaise.filter((net) => net.paise < 0)) {
    let left = -debtor.paise;

    for (const receiver of receivers) {
      const paid = Math.min(left, receiver.paise);
      if (paid <= 0) continue;

      transfers.push({
        from: debtor.userId,
        to: receiver.userId,
        amount: paid / 100,
      });
      receiver.paise -= paid;
      left -= paid;
    }
  }

  return transfers;
}

// What each person pays you (+) or you pay them (-), simplified per group.
export function getPeopleBalances(expenses, settlements, myId) {
  const groups = new Map();

  for (const expense of expenses) {
    const entry = groups.get(expense.group.id) ?? {
      group: expense.group,
      members: new Map(),
      expenses: [],
    };

    expense.members.forEach((member) => entry.members.set(member.id, member));
    entry.expenses.push(expense);
    groups.set(expense.group.id, entry);
  }

  const people = new Map();

  for (const { group, members, expenses: groupExpenses } of groups.values()) {
    const transfers = getSimplifiedDebts(
      getMemberNetBalances(
        [...members.values()],
        groupExpenses,
        settlements.filter((settlement) => settlement.groupId === group.id),
      ),
    );

    for (const member of members.values()) {
      if (member.id === myId) continue;

      const person = people.get(member.id) ?? {
        ...member,
        net: 0,
        groups: [],
      };

      let amount = 0;

      for (const transfer of transfers) {
        if (transfer.from === member.id && transfer.to === myId) {
          amount += transfer.amount;
        }
        if (transfer.from === myId && transfer.to === member.id) {
          amount -= transfer.amount;
        }
      }

      person.net = Math.round((person.net + amount) * 100) / 100;
      person.groups.push({ group, amount });
      people.set(member.id, person);
    }
  }

  return [...people.values()]
    .map((person) => ({
      ...person,
      groups: person.groups.sort(
        (a, b) => Math.abs(b.amount) - Math.abs(a.amount),
      ),
    }))
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
}
