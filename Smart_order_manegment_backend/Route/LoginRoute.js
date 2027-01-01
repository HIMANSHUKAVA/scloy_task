import e from "express";

import {
  deletebyid,
  FindUser,
  getdeta,
  loginuser,
  logoutuser,
  ragisteruser,
  togglebutton,
  updatebyid,
  UpdateLanguage,
  updateuser,
  VerifyUser,
} from "../Controller/LoginController.js";

import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const login_router = e.Router();

// User: Register
login_router.post("/ragister", ragisteruser);

// User: Login
login_router.post("/login-check", loginuser);

// Admin: Get All Users
login_router.get(
  "/admin/getdeta",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  getdeta,
);

// Admin: Find User
login_router.get(
  "/admin/finduserbyid",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  FindUser
);

// User: View Profile
login_router.get(
  "/user/profile",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  FindUser,
);

// Admin: Update User
login_router.put(
  "/admin/updatebyuser/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ADMIN_USER_UPDATE",
    description: "Admin updated user details",
  }),
  updatebyid,
);

// User: Update Own Profile
login_router.put(
  "/user/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  ActivityAuditMiddleware({
    activity: "USER_PROFILE_UPDATE",
    description: "User updated own profile",
  }),
  updateuser,
);

// Admin: Delete User
login_router.delete(
  "/admin/deletebyid/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ADMIN_USER_DELETE",
    description: "Admin deleted a user",
  }),
  deletebyid,
);

// User: Update Language
login_router.put(
  "/user/update-language",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  UpdateLanguage
);

// Admin: Toggle User Status
login_router.put(
  "/admin/toggleroute/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  ActivityAuditMiddleware({
    activity: "ADMIN_USER_STATUS_CHANGE",
    description: "Admin changed user active status",
  }),
  togglebutton,
);

// Verify Session
login_router.get("/verify", VerifyUser);

// User: Logout
login_router.post("/logout", VarifyTokenMiddlware, logoutuser);

export default login_router;