import e from "express";
import {AddExpenseController , DeleteExpenseController , ExpenseSummaryController , MonthlyExpenseReportController , UpdateExpenseController , ViewExpenseByIdController , ViewExpenseController} from "../Controller/expensecontroller.js"
import {HasRoleMiddlware , VarifyTokenMiddlware} from "../MiddleWare/loginMiddlware.js"

const expense_router = e.Router();

expense_router.post(
  "/admin/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  AddExpenseController
);

expense_router.get(
  "/admin/all",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewExpenseController
);

expense_router.get(
  "/admin/single/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewExpenseByIdController
);

expense_router.put(
  "/admin/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  UpdateExpenseController
);

expense_router.delete(
  "/admin/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  DeleteExpenseController
);

expense_router.get(
  "/admin/summary",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ExpenseSummaryController
);

expense_router.get(
  "/admin/monthly-report",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  MonthlyExpenseReportController
);

export default expense_router;