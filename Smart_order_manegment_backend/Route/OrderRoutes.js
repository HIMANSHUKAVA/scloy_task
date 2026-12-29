import express from "express";

import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
  ActivityAuditMiddleware,
} from "../Middleware/loginMiddlware.js";

import {
  add_product_to_order,
  aproverd_request,
  cancelrequest,
  create_order_user,
  edit_order_user,
  fetchorders,
  findsingleorder,
  Getallorderadmin,
  GetAllSingleorder,
  orderchart,
  orderstatus,
  reject,
} from "../Controller/OrderControllers.js";

const order_router = express.Router();

// ================= USER ROUTES =================

// Create Order
order_router.post(
  "/user/ordercreate",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "ORDER_CREATE",
    description: "User created a new order",
  }),
  create_order_user,
);

// View My Orders
order_router.get(
  "/user/orderview",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  fetchorders,
);

// View Single Order
order_router.get(
  "/user/single-order/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  findsingleorder,
);

// Add Products to Existing Order
order_router.put(
  "/user/add-product/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "ORDER_PRODUCT_ADD",
    description: "User added products to an existing order",
  }),
  add_product_to_order,
);

// Edit Existing Order
order_router.put(
  "/user/edit-order/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "ORDER_UPDATE",
    description: "User updated an existing order",
  }),
  edit_order_user,
);

// Send Cancellation Request
order_router.post(
  "/user/cancelrequest/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "ORDER_CANCEL_REQUEST",
    description: "User requested order cancellation",
  }),
  cancelrequest,
);

// ================= ADMIN ROUTES =================

// Fetch All Orders
order_router.get(
  "/admin/fetchorderbyadmin",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  Getallorderadmin,
);

// Update Order Status
order_router.put(
  "/admin/orderstatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ORDER_STATUS_UPDATE",
    description: "Admin updated order status",
  }),
  orderstatus,
);

// Approve Cancellation Request
order_router.put(
  "/admin/approvedrequest/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ORDER_CANCEL_APPROVE",
    description: "Admin approved order cancellation request",
  }),
  aproverd_request,
);

// Reject Cancellation Request
order_router.put(
  "/admin/rejectrequest/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ORDER_CANCEL_REJECT",
    description: "Admin rejected order cancellation request",
  }),
  reject,
);

// View Single Order
order_router.get(
  "/admin/single-order/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetAllSingleorder,
);

// Order Chart
order_router.get(
  "/admin/orderchart",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  orderchart,
);

export default order_router;