import { useNavigate, useOutletContext, useParams } from "react-router-dom";

import ExpenseForm from "../components/ExpenseForm";
import { createExpense } from "../expense.service";

export default function AddExpense() {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const { members, myId } = useOutletContext();

  async function handleSubmit(payload) {
    const expense = await createExpense(groupId, payload);

    navigate(`/groups/${groupId}/expenses`, {
      state: {
        message: `Expense “${expense.description || "Expense"}” saved`,
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-xl rounded-xl border border-line bg-white p-6">
        <h1 className="mb-5 text-xl font-extrabold tracking-tight">
          Add expense
        </h1>

        <ExpenseForm
          members={members}
          myId={myId}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/groups/${groupId}/expenses`)}
        />
      </div>
    </div>
  );
}
