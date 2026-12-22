
import express from "express";

import {
  AddReturnController,
  AdminFindReturnController,
  AdminViewReturnsController,
  ApproveReturnController,
  CancelReturnController,
  CompleteManualRefundController,
  CompleteReplacementController,
  CreateRefundController,
  FindMyReturnController,
  FindRefundController,
  InitiateCashfreeRefundController,
  ProductReceivedController,
  RejectReturnController,
  ViewMyReturnsController,
  ViewRefundsController,
  CashfreeRefundWebhook,
  CheckCashfreeRefundController
} from "../Controller/Returnrefundcontroler.js";
import sp from "../config/upload.js"
import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

const er_route = express.Router();

// =====================================
// CUSTOMER RETURN ROUTES
// =====================================

// Add Return Request
er_route.post(
  "/api/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  sp.array("images", 5),
  AddReturnController
);
// View My Returns
er_route.get(
  "/api/my-returns",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ViewMyReturnsController
);

// View Single Return
er_route.get(
  "/api/single/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  FindMyReturnController
);

// Cancel Return Request
er_route.put(
  "/api/cancel/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  CancelReturnController
);


// =====================================
// ADMIN RETURN ROUTES
// =====================================

// View All Return Requests
er_route.get(
  "/api/admin/returns",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  AdminViewReturnsController
);

// View Single Return Request
er_route.get(
  "/api/admin/return/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  AdminFindReturnController
);

// Approve Return
er_route.put(
  "/api/admin/return/approve/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ApproveReturnController
);

// Reject Return
er_route.put(
  "/api/admin/return/reject/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  RejectReturnController
);

// Product Received
er_route.put(
  "/api/admin/return/received/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ProductReceivedController
);

// Complete Replacement
er_route.put(
  "/api/admin/return/complete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CompleteReplacementController
);


// =====================================
// ADMIN REFUND ROUTES
// =====================================

// Create Refund
er_route.post(
  "/api/admin/refund/create",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CreateRefundController
);

// View All Refunds
er_route.get(
  "/api/admin/refunds",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewRefundsController
);

// View Single Refund
er_route.get(
  "/api/admin/refund/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  FindRefundController
);

// Complete Manual Refund
er_route.put(
  "/api/admin/refund/manual-complete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CompleteManualRefundController
);

// Initiate Cashfree Refund
er_route.post(
  "/api/admin/refund/cashfree/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  InitiateCashfreeRefundController
);

// Cashfree Refund Webhook
er_route.post(
  "/api/cashfree/refund/webhook",
  CashfreeRefundWebhook
);

er_route.get(
  "/api/admin/refund/check-status/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CheckCashfreeRefundController
);
export default er_route;
