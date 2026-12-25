import {
  CashfreeWebhook,
  create_cashfree_payment,
  Failedpayment,
  Insertpayment,
  Successpayment,
  Viewallpayment,
  Viewpaymentbyid,
  Viewuserpayment,
  ConfirmFreePayment,
} from "../Controller/Paymentcontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

import express from "express";

const payment_route = express.Router();

payment_route.get("/cashfree/webhook", (req, res) => {
  res.status(200).send("Cashfree Webhook Endpoint Running");
});
// User: Create Payment
payment_route.post(
  "/user/createpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Insertpayment,
);

// User: Confirm Free Order (₹0 payment)
payment_route.post(
  "/user/confirm-free-payment/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ConfirmFreePayment,
);
// Admin: View All Payments
payment_route.get(
  "/admin/viewpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  Viewallpayment,
);

// Admin: View Payment By ID
payment_route.get(
  "/admin/viewpayment/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  Viewpaymentbyid,
);

// User: View Own Payments
payment_route.get(
  "/user/viewpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Viewuserpayment,
);

// User: Dummy Payment Success
payment_route.put(
  "/user/updatepaymentstatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Successpayment,
);

// User: Dummy Payment Failed
payment_route.put(
  "/user/updatepaymentstatusfailed/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Failedpayment,
);

// Create Cashfree Order
payment_route.post(
  "/user/create-cashfree-order/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  create_cashfree_payment,
);

// Cashfree Webhook (No JWT)
payment_route.post("/cashfree/webhook", CashfreeWebhook);
export default payment_route;
