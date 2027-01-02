
import express from "express";

import {
  add,
  changeStatus,
  deleteWarehouse,
  update,
  view,
  viewById,
} from "../Controller/Warcontroller.js";

import {
  addstock,
  productwisestock,
  updatewarehousestock,
  viewstock,
  viewstockbyid,
  warehousewiseproduct,
} from "../Controller/stockcontroller.js";

import {
  ActivityAuditMiddleware,
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

const router = express.Router();

// Warehouse Routes

router.post(
  "/warehouse/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("ADD_WAREHOUSE"),
  add
);

router.get(
  "/warehouse/view",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  view
);

router.get(
  "/warehouse/view/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  viewById
);

router.put(
  "/warehouse/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("UPDATE_WAREHOUSE"),
  update
);

router.delete(
  "/warehouse/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("DELETE_WAREHOUSE"),
  deleteWarehouse
);

router.patch(
  "/warehouse/status/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("CHANGE_WAREHOUSE_STATUS"),
  changeStatus
);


// Warehouse Stock Routes

router.post(
  "/warehouse-stock/add",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("ADD_WAREHOUSE_STOCK"),
  addstock
);

router.get(
  "/warehouse-stock/view",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  viewstock
);

router.get(
  "/warehouse-stock/view/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  viewstockbyid
);

router.get(
  "/warehouse-stock/warehouse/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  warehousewiseproduct
);

router.get(
  "/warehouse-stock/product/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  productwisestock
);

router.put(
  "/warehouse-stock/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("UPDATE_WAREHOUSE_STOCK"),
  updatewarehousestock
);

export default router;
