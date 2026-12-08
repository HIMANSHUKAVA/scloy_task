
import express from "express";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

import {
  createpayments,
  GetPaymentByWholesaler,
  UpdateSellarPaymentStatus,
  ViewAllSellarPayment,
  InitialCashfree,
} from "../Controller/SellarPaymnetcontroller.js";

const pay_route = express.Router();

// Create supplier Cashgram payment
pay_route.post(
  "/admin/createsellarpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  createpayments
);

// View all supplier payment history
pay_route.get(
  "/admin/viewpaymenthistory",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewAllSellarPayment
);

// Update payment status
pay_route.put(
  "/admin/sellarupdatestatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  UpdateSellarPaymentStatus
);

// Get payment details by wholesaler ID
pay_route.get(
  "/admin/fetchdeta/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetPaymentByWholesaler
);

// Verify Cashfree Cashgram payment
pay_route.get(
  "/admin/verifycashfree/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  InitialCashfree
);

export default pay_route;
