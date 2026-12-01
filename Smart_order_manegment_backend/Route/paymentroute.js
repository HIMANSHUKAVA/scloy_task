
import {
  Failedpayment,
  Insertpayment,
  Successpayment,
  Viewallpayment,
  Viewpaymentbyid,
  Viewuserpayment,
} from "../Controller/Paymentcontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

import express from "express";

const payment_route = express.Router();

// User: Create Payment
payment_route.post(
  "/user/createpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Insertpayment
);

// Admin: View All Payments
payment_route.get(
  "/admin/viewpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  Viewallpayment
);

// Admin: View Payment By ID
payment_route.get(
  "/admin/viewpayment/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  Viewpaymentbyid
);

// User: View Own Payments
payment_route.get(
  "/user/viewpayment",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Viewuserpayment
);

// User: Dummy Payment Success
payment_route.put(
  "/user/updatepaymentstatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Successpayment
);

// User: Dummy Payment Failed
payment_route.put(
  "/user/updatepaymentstatusfailed/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Failedpayment
);

export default payment_route;
