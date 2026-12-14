import { getExpenses } from "../expenses/expense.service";
import { getMembers, getMyGroups } from "../groups/group.service";
import { getSettlements } from "../settlements/settlement.service";

// Loads everything the overview screens (Home, Groups, Activity, Balances)
// need in one pass: every group the user belongs to, with its members,
// expenses and settlements.
export async function loadOverview() {
  const groups = await getMyGroups();

  const loaded = await Promise.all(
    groups.map(async (group) => {
      const [members, expenses, settlements] = await Promise.all([
        getMembers(group.id),
        getExpenses(group.id),
        getSettlements(group.id),
      ]);

      if (!Array.isArray(members)) {
        throw new Error(`Members is not an array for group ${group.id}`);
      }

      if (!Array.isArray(expenses)) {
        throw new Error(`Expenses is not an array for group ${group.id}`);
      }

      return {
        ...group,
        members,
        expenses,
        settlements: Array.isArray(settlements)
          ? settlements.map((s) => ({ ...s, groupId: s.groupId ?? group.id }))
          : [],
      };
    }),
  );

  return { groups: loaded };
}
