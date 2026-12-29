import express from "express";

import {
  CreateNotificationController,
  AllNotificationController,
  MarkReadNotificationController,
  MarkAllReadController,
  DeleteNotificationController,
} from "../Controller/notificationcontroller.js";

import {
  HasRoleMiddlware,
  VarifyTokenMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const router = express.Router();

// Create Notification
router.post(
  "/create",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "NOTIFICATION_CREATE",
    description: "Admin created a notification",
  }),
  CreateNotificationController
);

// Get All Notifications
router.get(
  "/all",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  AllNotificationController
);

// Mark Single Notification as Read
router.put(
  "/read/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "NOTIFICATION_READ",
    description: "Admin marked a notification as read",
  }),
  MarkReadNotificationController
);

// Mark All Notifications as Read
router.put(
  "/read-all",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "NOTIFICATION_READ_ALL",
    description: "Admin marked all notifications as read",
  }),
  MarkAllReadController
);

// Delete Notification
router.delete(
  "/delete/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "NOTIFICATION_DELETE",
    description: "Admin deleted a notification",
  }),
  DeleteNotificationController
);

export default router;