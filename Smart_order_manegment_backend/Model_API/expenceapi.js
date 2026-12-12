
import expence_model from "../Model/Expensemodel.js";

// Common date validation
function ValidateExpenseDate(value) {
  if (!value) {
    throw new Error("Expense date is required");
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid expense date");
  }

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  if (date > today) {
    throw new Error("Future date not allowed");
  }

  return date;
}

// Common amount validation
function ValidateAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  return amount;
}


// 1. ADD EXPENSE
export async function Addexpense(expense, adminid) {
  try {
    const amount = ValidateAmount(expense.Amount);
    const expenseDate = ValidateExpenseDate(expense.Expense_Date);

    const ex = {
      Expense_Title: expense.Expense_Title,
      Expense_Category: expense.Expense_Category,
      Amount: amount,
      Expense_Date: expenseDate,
      Description: expense.Description,
      Payment_Method: expense.Payment_Method,
      Reference_ID: expense.Reference_ID,
      Created_By: adminid,
    };

    const result = await expence_model.create(ex);

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}


// 2. VIEW ALL EXPENSES
export async function ViewExpense() {
  try {
    const result = await expence_model.find().sort({ createdAt: -1 });

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}


// 3. VIEW EXPENSE BY ID
export async function Viewexpencebyid(id) {
  try {
    const result = await expence_model.findById(id);

    if (!result) {
      throw new Error("Record not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}


// 4. DELETE EXPENSE
export async function DeleteExpense(id) {
  try {
    const result = await expence_model.findByIdAndDelete(id);

    if (!result) {
      throw new Error("Record not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}


// 5. UPDATE EXPENSE
export async function UpdateExpense(id, expense) {
  try {
    const olddeta = await expence_model.findById(id);

    if (!olddeta) {
      throw new Error("Record not found");
    }

    const updateData = {
      Expense_Title:
        expense.Expense_Title ?? olddeta.Expense_Title,

      Expense_Category:
        expense.Expense_Category ?? olddeta.Expense_Category,

      Amount:
        expense.Amount !== undefined
          ? ValidateAmount(expense.Amount)
          : olddeta.Amount,

      Expense_Date:
        expense.Expense_Date !== undefined
          ? ValidateExpenseDate(expense.Expense_Date)
          : olddeta.Expense_Date,

      Description:
        expense.Description ?? olddeta.Description,

      Payment_Method:
        expense.Payment_Method ?? olddeta.Payment_Method,

      Reference_ID:
        expense.Reference_ID ?? olddeta.Reference_ID,
    };

    const result = await expence_model.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}


// 6. EXPENSE SUMMARY USING AGGREGATION
export async function ExpenseSummary() {
  try {
    const today = new Date();

    // Today start
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);

    // Tomorrow start (exclusive end)
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    // Current month
    const monthstart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    const monthend = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1
    );

    // Current year
    const yearStart = new Date(
      today.getFullYear(),
      0,
      1
    );

    const yearEnd = new Date(
      today.getFullYear() + 1,
      0,
      1
    );

    const result = await expence_model.aggregate([
      {
        $group: {
          _id: null,

          todayExpense: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$Expense_Date", start] },
                    { $lt: ["$Expense_Date", end] },
                  ],
                },
                "$Amount",
                0,
              ],
            },
          },

          monthlyExpense: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$Expense_Date", monthstart] },
                    { $lt: ["$Expense_Date", monthend] },
                  ],
                },
                "$Amount",
                0,
              ],
            },
          },

          yearlyExpense: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$Expense_Date", yearStart] },
                    { $lt: ["$Expense_Date", yearEnd] },
                  ],
                },
                "$Amount",
                0,
              ],
            },
          },

          overallExpense: {
            $sum: "$Amount",
          },
        },
      },
    ]);

    return result[0] || {
      todayExpense: 0,
      monthlyExpense: 0,
      yearlyExpense: 0,
      overallExpense: 0,
    };
  } catch (error) {
    throw new Error(error.message);
  }
}


// 7. MONTHLY CATEGORY-WISE REPORT USING AGGREGATION
export async function MonthlyExpenseReport(month, year) {
  try {
    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000
    ) {
      throw new Error("Invalid month or year");
    }

    const monthstart = new Date(
      selectedYear,
      selectedMonth - 1,
      1
    );

    const monthend = new Date(
      selectedYear,
      selectedMonth,
      1
    );

    const result = await expence_model.aggregate([
      {
        $match: {
          Expense_Date: {
            $gte: monthstart,
            $lt: monthend,
          },
        },
      },

      {
        $group: {
          _id: "$Expense_Category",

          totalAmount: {
            $sum: "$Amount",
          },
        },
      },

      {
        $sort: {
          totalAmount: -1,
        },
      },
    ]);



    const categoryTotal = {};

    result.forEach((item) => {
      categoryTotal[item._id] = item.totalAmount;
    });

    return categoryTotal;

  } catch (error) {
    throw new Error(error.message);
  }
}
