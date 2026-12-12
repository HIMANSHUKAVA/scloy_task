import {Addexpense , DeleteExpense , ExpenseSummary , MonthlyExpenseReport , UpdateExpense , ViewExpense , Viewexpencebyid} from "../Model_API/expenceapi.js"

// 1. Add Expense
export async function AddExpenseController(req, res) {
  try {
    const adminid = req.user.user_id;

    const result = await Addexpense(req.body, adminid);

    return res.status(201).json({
      message: "Expense added successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 2. View All Expenses
export async function ViewExpenseController(req, res) {
  try {
    const result = await ViewExpense();

    return res.status(200).json({
      message: "Expenses fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

// 3. View Expense By ID
export async function ViewExpenseByIdController(req, res) {
  try {
    const result = await Viewexpencebyid(req.params.id);

    return res.status(200).json({
      message: "Expense fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
}

// 4. Update Expense
export async function UpdateExpenseController(req, res) {
  try {
    const result = await UpdateExpense(req.params.id, req.body);

    return res.status(200).json({
      message: "Expense updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 5. Delete Expense
export async function DeleteExpenseController(req, res) {
  try {
    const result = await DeleteExpense(req.params.id);

    if (!result) {
      return res.status(404).json({
        message: "Expense record not found",
      });
    }

    return res.status(200).json({
      message: "Expense deleted successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

// 6. Expense Summary
export async function ExpenseSummaryController(req, res) {
  try {
    const result = await ExpenseSummary();

    return res.status(200).json({
      message: "Expense summary fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

// 7. Monthly Expense Report
export async function MonthlyExpenseReportController(req, res) {
  try {
    const { month, year } = req.query;

    const result = await MonthlyExpenseReport(month, year);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}