import express from "express";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

import {
  createpayments,
  GetPaymentByWholesaler,
  UpdateSellarPaymentStatus,
  ViewAllSellarPayment,
  InitialCashfree,
} from "../Controller/SellarPaymnetcontroller.js";

const pay_route = express.Router();

// Create Supplier Cashgram Payment
pay_route.post(
  "/admin/createsellarpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "SELLER_PAYMENT_CREATE",
    description: "Admin created a supplier payment",
  }),
  createpayments
);

// View All Supplier Payment History
pay_route.get(
  "/admin/viewpaymenthistory",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewAllSellarPayment
);

// Update Payment Status
pay_route.put(
  "/admin/sellarupdatestatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "SELLER_PAYMENT_STATUS_UPDATE",
    description: "Admin updated supplier payment status",
  }),
  UpdateSellarPaymentStatus
);

// Get Payment Details By Wholesaler ID
pay_route.get(
  "/admin/fetchdeta/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetPaymentByWholesaler
);

// Verify Cashfree Cashgram Payment
pay_route.get(
  "/admin/verifycashfree/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  InitialCashfree
);

export default pay_route;