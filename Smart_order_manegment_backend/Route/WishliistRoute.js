
import {
  remove_wishlist_controller,
  addwishlist,
  Wishlistt,
  single_wishlist,
} from "../Controller/wishlistcontroller.js";

import express from "express";

import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const wish_route = express.Router();

// Add Wishlist
wish_route.post(
  "/user/add-wish/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware("WISHLIST_ADD"),
  addwishlist
);

// Delete Wishlist
wish_route.delete(
  "/user/delete-wish/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware("WISHLIST_REMOVE"),
  remove_wishlist_controller
);

// View Wishlist
wish_route.get(
  "/user/viewlist",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  Wishlistt
);

// Single Wishlist
wish_route.get(
  "/user/wishsingle/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  single_wishlist
);

export default wish_route;
