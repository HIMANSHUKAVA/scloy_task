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
} from "../MiddleWare/loginMiddlware.js";

const purachse_router = e.Router();

purachse_router.post(
  "/addpurchaseorder",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CreatePOController,
);

purachse_router.get(
  "/viewpurchaseorder",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewPOController,
);

purachse_router.get(
  "/viewpurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewPOByIdController,
);

purachse_router.put(
  "/updatepurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  UpdatePOController,
);

purachse_router.put(
  "/cancelpurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  CancelPOController,
);

purachse_router.put(
  "/receivepurchaseorder/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ReceiveStockController,
);

purachse_router.put(
  "/updatequantity/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  updateproductquantity,
);

export default purachse_router;
