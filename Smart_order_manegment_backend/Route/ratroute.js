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
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const rating_route = express.Router();

// ================= CUSTOMER ROUTES =================

// 1. Add Review
rating_route.post(
  "/add/rating",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "REVIEW_CREATE",
    description: "User submitted a product review",
  }),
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
  ActivityAuditMiddleware({
    activity: "REVIEW_UPDATE",
    description: "User updated their product review",
  }),
  UpdateReviewController
);

// 5. Delete My Review
rating_route.delete(
  "/delete/review/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "REVIEW_DELETE",
    description: "User deleted their product review",
  }),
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
  ActivityAuditMiddleware({
    activity: "REVIEW_STATUS_UPDATE",
    description: "Admin changed product review visibility status",
  }),
  UpdateReviewStatusAdminController
);

// 9. Delete Review
rating_route.delete(
  "/admin/deletereview/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ADMIN_REVIEW_DELETE",
    description: "Admin deleted a product review",
  }),
  DeleteReviewAdminController
);

export default rating_route;