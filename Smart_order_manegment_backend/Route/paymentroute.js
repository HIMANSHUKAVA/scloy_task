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
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

import express from "express";

const payment_route = express.Router();

// Cashfree Webhook Health Check
payment_route.get("/cashfree/webhook", (req, res) => {
  res.status(200).send("Cashfree Webhook Endpoint Running");
});

// User: Create Payment
payment_route.post(
  "/user/createpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "PAYMENT_CREATE",
    description: "User created a payment record",
  }),
  Insertpayment,
);

// User: Confirm Free Order (₹0 payment)
payment_route.post(
  "/user/confirm-free-payment/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "FREE_PAYMENT_CONFIRM",
    description: "User confirmed a zero-amount order",
  }),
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
  ActivityAuditMiddleware({
    activity: "PAYMENT_SUCCESS",
    description: "User payment marked as successful",
  }),
  Successpayment,
);

// User: Dummy Payment Failed
payment_route.put(
  "/user/updatepaymentstatusfailed/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "PAYMENT_FAILED",
    description: "User payment marked as failed",
  }),
  Failedpayment,
);

// Create Cashfree Order
payment_route.post(
  "/user/create-cashfree-order/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "CASHFREE_ORDER_CREATE",
    description: "User initiated Cashfree payment",
  }),
  create_cashfree_payment,
);

// Cashfree Webhook (No JWT)
payment_route.post("/cashfree/webhook", CashfreeWebhook);

export default payment_route;