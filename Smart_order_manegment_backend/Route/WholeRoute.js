
import {
  AddWholesellarController,
  DeleteWholesellarController,
  FindWholesellarController,
  UpdateWholesellarController,
  ViewWholesellarController,
} from "../Controller/Wholecontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

import express from "express";

const whole_route = express.Router();

// Add Wholeseller
whole_route.post(
  "/addsellar",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("WHOLESALER_CREATE"),
  AddWholesellarController
);

// View Wholesellers
whole_route.get(
  "/viewsellar",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ViewWholesellarController
);

// Find Wholeseller
whole_route.get(
  "/findid/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  FindWholesellarController
);

// Update Wholeseller
whole_route.put(
  "/updatesellar/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("WHOLESALER_UPDATE"),
  UpdateWholesellarController
);

// Delete Wholeseller
whole_route.delete(
  "/deletesellar/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware("WHOLESALER_DELETE"),
  DeleteWholesellarController
);

export default whole_route;
