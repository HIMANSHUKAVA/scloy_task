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
  updateuser,
  VerifyUser,
} from "../Controller/LoginController.js";
import {
  VarifyTokenMiddlware,
  HasRoleMiddlware,
} from "../MiddleWare/loginMiddlware.js";

const login_router = e.Router();

login_router.post("/ragister", ragisteruser);
login_router.post("/login-check", loginuser);
login_router.get(
  "/admin/getdeta",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  getdeta,
);
login_router.get(
  "/admin/finduserbyid",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  FindUser
);



login_router.get(
  "/user/profile",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  FindUser,
);


login_router.put(
  "/admin/updatebyuser/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  updatebyid,
);
login_router.put(
  "/user/update/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("User"),
  updateuser,
);
login_router.delete(
  "/admin/deletebyid/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  deletebyid,
);
login_router.put(
  "/admin/toggleroute/:id",
  VarifyTokenMiddlware,
  HasRoleMiddlware("Admin"),
  togglebutton,
);

login_router.get("/verify", VerifyUser);
login_router.post("/logout", VarifyTokenMiddlware, logoutuser);
export default login_router;
