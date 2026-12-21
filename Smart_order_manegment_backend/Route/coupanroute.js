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
} from "../MiddleWare/loginMiddlware.js";

const coupan_route = express.Router();

// ================= ADMIN ROUTES =================

// Add Coupon
coupan_route.post(
  "/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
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
  UpdateCoupanController
);

// Activate / Deactivate Coupon
coupan_route.patch(
  "/status/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ChangeCoupanStatusController
);

// Delete Coupon
coupan_route.delete(
  "/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  DeleteCoupanController
);

// ================= CUSTOMER ROUTES =================

// Apply Coupon
coupan_route.post(
  "/apply",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ApplyCoupanController
);

// Remove Coupon
coupan_route.delete(
  "/remove/:orderid",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  RemoveCoupanController
);

export default coupan_route;