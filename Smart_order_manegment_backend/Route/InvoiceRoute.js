import e from "express";

import { pdfcontroller } from "../Controller/InvoiceController.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const pdf_router = e.Router();

// User: Download Invoice
pdf_router.get(
  "/user/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "INVOICE_DOWNLOAD",
    description: "User downloaded an order invoice",
  }),
  pdfcontroller,
);

// Admin: Download Invoice
pdf_router.get(
  "/admin/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ADMIN_INVOICE_DOWNLOAD",
    description: "Admin downloaded an order invoice",
  }),
  pdfcontroller,
);

export default pdf_router;