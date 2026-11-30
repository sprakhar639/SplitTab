import api from "../../services/api";
import { getMembers, getMyGroups } from "../groups/group.service";

// Create expense
export async function createExpense(groupId, payload) {
  const response = await api.post(`/expense/${groupId}/expenses`, payload);

  const { expense, splits } = response.data;

  return {
    ...expense,
    splits,
  };
}

// Get group expenses
export async function getExpenses(groupId) {
  const response = await api.get(`/expense/${groupId}/expenses`);

  return response.data;
}

// Get expense by ID
export async function getExpenseById(groupId, expenseId) {
  const response = await api.get(
    `/expense/group/${groupId}/expense/${expenseId}`,
  );

  return response.data;
}

// Update expense
export async function updateExpense(groupId, expenseId, payload) {
  const response = await api.patch(
    `/expense/group/${groupId}/expense/${expenseId}`,
    payload,
  );

  return response.data;
}

// Delete expense
export async function deleteExpense(groupId, expenseId) {
  await api.delete(`/expense/group/${groupId}/expense/${expenseId}`);
}

// Get expenses across all groups
export async function getAllExpenses() {
  const groups = await getMyGroups();

  const perGroup = await Promise.all(
    groups.map(async (group) => {
      const [members, expenses] = await Promise.all([
        getMembers(group.id),
        getExpenses(group.id),
      ]);

      if (!Array.isArray(members)) {
        throw new Error(`Members is not an array for group ${group.id}`);
      }

      if (!Array.isArray(expenses)) {
        throw new Error(`Expenses is not an array for group ${group.id}`);
      }

      return expenses.map((expense) => ({
        ...expense,
        group,
        members,
      }));
    }),
  );

  return {
    groups,
    expenses: perGroup.flat(),
  };
}
