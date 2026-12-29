import express from "express";

import {
  deleteproduct,
  FindByuserid,
  productchart,
  saveproduct,
  updateproduct,
  viewproducts,
} from "../Controller/productcontroller.js";

import sp from "../config/upload.js";
import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const product_router = express.Router();

// NORMAL USER: View Products
product_router.get(
  "/product/user/getdeta",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  viewproducts,
);

product_router.get(
  "/product/user/single-view/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  FindByuserid,
);

// ADMIN: Add Product
product_router.post(
  "/addproduct",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PRODUCT_CREATE",
    description: "Admin created a new product",
  }),
  sp.single("productImage"),
  saveproduct,
);

// ADMIN: Update Product
product_router.put(
  "/updateproductbyid/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PRODUCT_UPDATE",
    description: "Admin updated product details",
  }),
  sp.single("productImage"),
  updateproduct,
);

// ADMIN: Delete Product
product_router.delete(
  "/delete-product/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "PRODUCT_DELETE",
    description: "Admin deleted a product",
  }),
  deleteproduct,
);

// ADMIN: View All Products
product_router.get(
  "/product/admin/viewdeta",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  viewproducts,
);

// ADMIN: View Single Product
product_router.get(
  "/product/admin/single-product/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  FindByuserid,
);

product_router.get(
  "/admin/productchart",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  productchart,
);

export default product_router;
