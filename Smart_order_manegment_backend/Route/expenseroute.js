import e from "express";

import {
  AddExpenseController,
  DeleteExpenseController,
  ExpenseSummaryController,
  MonthlyExpenseReportController,
  UpdateExpenseController,
  ViewExpenseByIdController,
  ViewExpenseController,
} from "../Controller/expensecontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const expense_router = e.Router();

// Admin: Add Expense
expense_router.post(
  "/admin/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "EXPENSE_CREATE",
    description: "Admin created a new expense",
  }),
  AddExpenseController
);

// Admin: View All Expenses
expense_router.get(
  "/admin/all",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewExpenseController
);

// Admin: View Single Expense
expense_router.get(
  "/admin/single/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewExpenseByIdController
);

// Admin: Update Expense
expense_router.put(
  "/admin/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "EXPENSE_UPDATE",
    description: "Admin updated expense details",
  }),
  UpdateExpenseController
);

// Admin: Delete Expense
expense_router.delete(
  "/admin/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "EXPENSE_DELETE",
    description: "Admin deleted an expense",
  }),
  DeleteExpenseController
);

// Admin: Expense Summary
expense_router.get(
  "/admin/summary",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ExpenseSummaryController
);

// Admin: Monthly Expense Report
expense_router.get(
  "/admin/monthly-report",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  MonthlyExpenseReportController
);

export default expense_router;