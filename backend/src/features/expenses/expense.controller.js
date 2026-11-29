import {
  createExpenseWithSplits,
  equalSplit,
  getGroupExpenses,
  getExpenseById,
  updateExpenseById,
  deleteExpenseById,
} from "./expense.service.js";

// Create expense with equal or unequal splits
async function createExpenseWithSplitsController(req, res, next) {
  try {
    const groupId = Number(req.params.groupId);
    const userId = req.user.id;

    const { amount, description, splitType, participants, splits } = req.body;

    let calculatedSplits;

    if (splitType === "EQUAL") {
      calculatedSplits = equalSplit({
        amount,
        participants,
      });
    } else if (splitType === "UNEQUAL") {
      calculatedSplits = splits;
    } else {
      return res.status(400).json({
        message: "Invalid split type",
      });
    }

    const result = await createExpenseWithSplits({
      groupId,
      amount,
      paidBy: userId,
      description,
      splits: calculatedSplits,
    });

    return res.status(201).json({
      message: "Expense created successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

// Get all expenses in a group
async function getGroupExpensesController(req, res, next) {
  try {
    const groupId = Number(req.params.groupId);

    const expenses = await getGroupExpenses(groupId);

    return res.status(200).json({
      message: "Group expenses fetched successfully",
      data: expenses,
    });
  } catch (error) {
    return next(error);
  }
}

// Get expense by ID
async function getExpenseByIdController(req, res, next) {
  try {
    const groupId = Number(req.params.groupId);
    const expenseId = Number(req.params.expenseId);

    const expense = await getExpenseById(groupId, expenseId);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    return res.status(200).json({
      message: "Expense fetched successfully",
      data: expense,
    });
  } catch (error) {
    return next(error);
  }
}

// Update expense
async function updateExpenseByIdController(req, res, next) {
  try {
    const groupId = Number(req.params.groupId);
    const expenseId = Number(req.params.expenseId);
    const userId = req.user.id;

    const updatedExpense = await updateExpenseById(
      groupId,
      expenseId,
      userId,
      req.body,
    );

    return res.status(200).json({
      message: "Expense updated successfully",
      data: updatedExpense,
    });
  } catch (error) {
    return next(error);
  }
}

// Delete expense
async function deleteExpenseByIdController(req, res, next) {
  try {
    const groupId = Number(req.params.groupId);
    const expenseId = Number(req.params.expenseId);
    const userId = req.user.id;

    await deleteExpenseById(groupId, expenseId, userId);

    return res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
}

export {
  createExpenseWithSplitsController,
  getGroupExpensesController,
  getExpenseByIdController,
  updateExpenseByIdController,
  deleteExpenseByIdController,
};
