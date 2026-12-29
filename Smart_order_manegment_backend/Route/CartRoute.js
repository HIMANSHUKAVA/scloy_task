
import express from "express";

import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
  ActivityAuditMiddleware
} from "../MiddleWare/loginMiddlware.js";

import {
  Add_Cart,
  removecart,
  viewlist,
} from "../Controller/Cartcontroller.js";

import { createcartcontroller } from "../Controller/OrderControllers.js";



const cart_route = express.Router();

// USER: Create Order From Cart
cart_route.post(
  "/user/cartordercreate",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "CART_ORDER_CREATE",
    description: "User created an order from cart",
  }),
  createcartcontroller,
);

// USER: Add Product To Cart
cart_route.post(
  "/user/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "CART_ADD",
    description: "User added product to cart",
  }),
  Add_Cart,
);

// USER: View Cart
cart_route.get(
  "/user/cartlist",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  viewlist,
);

// USER: Remove Product From Cart
cart_route.delete(
  "/user/removecart/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "CART_REMOVE",
    description: "User removed product from cart",
  }),
  removecart,
);

export default cart_route;
