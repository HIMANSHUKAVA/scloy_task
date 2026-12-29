import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";
import logger from "../config/logger.js";

import { logUserActivity } from "../config/ActivityLogger.js";
export async function VarifyTokenMiddlware(req, resp, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return resp.status(401).json({
        message: "JWT not provided. Please login.",
      });
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);

    const user = await loginmodel
      .findById(decode.user_id)
      .select("activeSessionId isActive");

    if (!user || user.isActive === false) {
      return resp.status(401).json({
        message: "Please login again",
      });
    }

    // Normal logout: activeSessionId null hai
    if (!user.activeSessionId) {
      return resp.status(401).json({
        message: "Please login again",
      });
    }

    // Another device login: session ID mismatch
    if (
      !decode.sessionId ||
      String(user.activeSessionId) !== String(decode.sessionId)
    ) {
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

export const loggermidllware = (req, resp, next) => {
  const starttime = Date.now();

  resp.on("finish", () => {
    const responseTime = Date.now() - starttime;

    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: resp.statusCode,
      responseTime: `${responseTime}ms`,
    };

    if (resp.statusCode >= 400) {
      logger.error("API Request Failed", logData);
    } else {
      logger.info("API Request", logData);
    }
  });

  next();
};


export const ActivityAuditMiddleware = (config) => {
  return (req, res, next) => {
    const originalJson = res.json;

    let activityLogged = false;

    // String aur object dono formats support honge
    const activity =
      typeof config === "string" ? config : config?.activity;

    const description =
      typeof config === "string"
        ? config.replace(/_/g, " ").toLowerCase()
        : config?.description || activity?.replace(/_/g, " ").toLowerCase();

    res.json = function (responseData) {
      if (
        res.statusCode >= 200 &&
        res.statusCode < 300 &&
        !activityLogged
      ) {
        activityLogged = true;

        try {
          const user = req.user || {};

          const recordId =
            responseData?.data?._id ||
            responseData?.data?.id ||
            responseData?._id ||
            responseData?.id ||
            req.params?.id ||
            null;

          logUserActivity({
            level: "info",
            activity,
            userId: user.user_id || user.id || user._id || null,
            username: user.username || null,
            role: user.role || null,
            email: user.email || null,
            description,
            recordId,
          });
        } catch (error) {
          // Audit logging must not affect application
        }
      }

      return originalJson.call(this, responseData);
    };

    next();
  };
};

