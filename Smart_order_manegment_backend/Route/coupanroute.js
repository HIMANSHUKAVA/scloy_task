import {
  AddCoupanController,
  ApplyCoupanController,
  ChangeCoupanStatusController,
  CoupanUsageController,
  DeleteCoupanController,
  GetAllCoupanController,
  GetCoupanByIdController,
  RemoveCoupanController,
  UpdateCoupanController,
} from "../Controller/Coupancontroller.js";

import express from "express";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const coupan_route = express.Router();

// ================= ADMIN ROUTES =================

// Add Coupon
coupan_route.post(
  "/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "COUPON_CREATE",
    description: "Admin created a new coupon",
  }),
  AddCoupanController
);

// Get All Coupons
coupan_route.get(
  "/all",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetAllCoupanController
);

// Get Coupon Usage Details
coupan_route.get(
  "/usage/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CoupanUsageController
);

// Get Coupon By ID
coupan_route.get(
  "/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetCoupanByIdController
);

// Update Coupon
coupan_route.put(
  "/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "COUPON_UPDATE",
    description: "Admin updated coupon details",
  }),
  UpdateCoupanController
);

// Activate / Deactivate Coupon
coupan_route.patch(
  "/status/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "COUPON_STATUS_CHANGE",
    description: "Admin changed coupon active status",
  }),
  ChangeCoupanStatusController
);

// Delete Coupon
coupan_route.delete(
  "/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "COUPON_DELETE",
    description: "Admin deleted a coupon",
  }),
  DeleteCoupanController
);

// ================= CUSTOMER ROUTES =================

// Apply Coupon
coupan_route.post(
  "/apply",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "COUPON_APPLY",
    description: "User applied a coupon to an order",
  }),
  ApplyCoupanController
);

// Remove Coupon
coupan_route.delete(
  "/remove/:orderid",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "COUPON_REMOVE",
    description: "User removed coupon from an order",
  }),
  RemoveCoupanController
);

export default coupan_route;