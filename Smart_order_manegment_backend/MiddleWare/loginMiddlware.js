import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";

export async function VarifyTokenMiddlware(req, resp, next) {
  try {
    // JWT cookie se read hoga
    const token = req.cookies?.token;

    if (!token) {
      return resp.status(401).json({
        message: "JWT not provided. Please login.",
      });
    }

    // Verify JWT
    const decode = jwt.verify(token, process.env.JWT_SECRET);

    const user = await loginmodel
      .findById(decode.user_id)
      .select("activeSessionId isActive");

    if (!user || user.isActive === false) {
      return resp.status(401).json({
        message: "Please login again",
      });
    }

    if (!decode.sessionId || user.activeSessionId !== decode.sessionId) {
      resp.clearCookie("token", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path : "/"
      });

      return resp.status(401).json({
        code: "SESSION_REPLACED",
        message:
          "Your account has been logged in on another device. Please log in again.",
      });
    }

    req.user = decode;

    next();
  } catch (error) {
    return resp.status(401).json({
      message: "Invalid or expired token",
    });
  }
}

export function HasRoleMiddlware(role) {
  return (req, resp, next) => {
    if (!req.user || req.user.role !== role) {
      return resp.status(403).json({
        message: "Access Denied",
      });
    }

    next();
  };
}
