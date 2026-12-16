
import express from "express";

import {
  AddReviewController,
  DeleteReviewAdminController,
  DeleteReviewController,
  GetAllReviewsAdminController,
  GetMyReviewsController,
  GetProductReviewsController,
  GetSingleReviewAdminController,
  UpdateReviewController,
  UpdateReviewStatusAdminController,
} from "../Controller/ratcontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
} from "../MiddleWare/loginMiddlware.js";

const rating_route = express.Router();

// ================= CUSTOMER ROUTES =================

// 1. Add Review
rating_route.post(
  "/add/rating",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  AddReviewController
);

// 2. Get Product Reviews
rating_route.get(
  "/product/:productId",
  GetProductReviewsController
);

// 3. Get My Reviews
rating_route.get(
  "/myreviews",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  GetMyReviewsController
);

// 4. Update My Review
rating_route.put(
  "/update/review/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  UpdateReviewController
);

// 5. Delete My Review
rating_route.delete(
  "/delete/review/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  DeleteReviewController
);


// ================= ADMIN ROUTES =================

// 6. Get All Reviews
rating_route.get(
  "/admin/allreviews",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetAllReviewsAdminController
);

// 7. Get Single Review
rating_route.get(
  "/admin/singlereview/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  GetSingleReviewAdminController
);

// 8. Update Review Status
rating_route.put(
  "/admin/updatestatus/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  UpdateReviewStatusAdminController
);

// 9. Delete Review
rating_route.delete(
  "/admin/deletereview/:id",
  VarifyTokenMiddlware,
  
  HasRoleMiddlware("Admin"),
  DeleteReviewAdminController
);

export default rating_route;
