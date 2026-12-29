import {
  CancelPOController,
  CreatePOController,
  ReceiveStockController,
  UpdatePOController,
  updateproductquantity,
  ViewPOByIdController,
  ViewPOController,
} from "../Controller/PurchaseOrderController.js";

import e from "express";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const purachse_router = e.Router();

// Admin: Create Purchase Order
purachse_router.post(
  "/addpurchaseorder",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PURCHASE_ORDER_CREATE",
    description: "Admin created a purchase order",
  }),
  CreatePOController,
);

// Admin: View All Purchase Orders
purachse_router.get(
  "/viewpurchaseorder",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewPOController,
);

// Admin: View Purchase Order By ID
purachse_router.get(
  "/viewpurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewPOByIdController,
);

// Admin: Update Purchase Order
purachse_router.put(
  "/updatepurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PURCHASE_ORDER_UPDATE",
    description: "Admin updated a purchase order",
  }),
  UpdatePOController,
);

// Admin: Cancel Purchase Order
purachse_router.put(
  "/cancelpurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PURCHASE_ORDER_CANCEL",
    description: "Admin cancelled a purchase order",
  }),
  CancelPOController,
);

// Admin: Receive Purchase Order Stock
purachse_router.put(
  "/receivepurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PURCHASE_ORDER_STOCK_RECEIVE",
    description: "Admin received stock against a purchase order",
  }),
  ReceiveStockController,
);

// Admin: Update Product Quantity
purachse_router.put(
  "/updatequantity/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PRODUCT_QUANTITY_UPDATE",
    description: "Admin updated product quantity",
  }),
  updateproductquantity,
);

export default purachse_router;