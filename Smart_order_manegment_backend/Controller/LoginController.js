import {
  DeleteById,
  Generettoke,
  GetRagisterdUser,
  GetUserById,
  LoginApi,
  RagisterAPI,
  ToggleActiveButton,
  UpdateById,
  UpdateActivesesison,
  UpdateByIdAndUser,
  UpdateUserLanguage,
} from "../Model_API/Login.js";

import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { logUserActivity } from "../config/ActivityLogger.js";

// COOKIE OPTIONS
const cookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  path: "/",
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const clearTokenCookie = (resp) => {
  resp.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  });
};

// COMMON DUPLICATE ERROR HANDLER
const handleDuplicateError = (error, resp) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];

    return resp.status(409).json({
      message:
        field === "Phone"
          ? "Mobile number already registered"
          : "Email already registered",
    });
  }

  return null;
};

// COMMON VALIDATION ERROR HANDLER
const handleValidationError = (error, resp) => {
  const message = error.message || "";

  if (message.includes("Mobile number") || message.includes("mobile number")) {
    return resp.status(400).json({
      message,
    });
  }

  if (message.includes("Email already registered")) {
    return resp.status(409).json({
      message,
    });
  }

  return null;
};

// REGISTER USER
export async function ragisteruser(req, resp) {
  try {
    const { username, email, password, phone } = req.body;

    if (!username || !email || !password || !phone) {
      return resp.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await loginmodel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return resp.status(409).json({
        message: "Email already registered",
      });
    }

    const newpass = await bcrypt.hash(password, 10);

    const user = {
      username: username.trim(),
      email: normalizedEmail,
      password: newpass,
      Phone: phone,
      role: "User",
    };

    const result = await RagisterAPI(user);

    const sessionId = crypto.randomUUID();

    await UpdateActivesesison(result._id, sessionId);

    const token = Generettoke(result, sessionId);

    resp.cookie("token", token, cookieOptions);

    // USER REGISTRATION ACTIVITY
    logUserActivity({
      activity: "USER_REGISTERED",
      userId: result._id,
      username: result.username,
      role: result.role,
      email: result.email,
      description: "New user registered successfully",
      recordId: result._id,
    });

    return resp.status(201).json({
      message: "User created successfully",
      data: {
        id: result._id,
        username: result.username,
        email: result.email,
        role: result.role,
        phone: result.Phone,
      },
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "USER_REGISTRATION_FAILED",
      description: error.message || "Registration failed",
    });

    const duplicateResponse = handleDuplicateError(error, resp);
    if (duplicateResponse) return duplicateResponse;

    const validationResponse = handleValidationError(error, resp);
    if (validationResponse) return validationResponse;

    return resp.status(500).json({
      message: error.message || "Registration failed",
    });
  }
}

// LOGIN USER
export async function loginuser(req, resp) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      logUserActivity({
        level: "error",
        activity: "LOGIN_FAILED",
        description: "Login failed: Email or password missing",
      });

      return resp.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await LoginApi(normalizedEmail);

    // USER NOT FOUND
    if (!result) {
      logUserActivity({
        level: "error",
        activity: "LOGIN_FAILED",
        email: normalizedEmail,
        description: "Login failed: User not found",
      });

      return resp.status(401).json({
        message: "Invalid username or password",
      });
    }

    // USER DISABLED
    if (result.isActive === false) {
      logUserActivity({
        level: "error",
        activity: "LOGIN_FAILED",
        userId: result._id,
        username: result.username,
        role: result.role,
        email: result.email,
        description: "Login failed: Account is disabled",
        recordId: result._id,
      });

      return resp.status(403).json({
        message: "Admin Disabled Your Login Account. Try Some Time Later",
      });
    }

    const matched = await bcrypt.compare(password, result.password);

    // WRONG PASSWORD
    if (!matched) {
      logUserActivity({
        level: "error",
        activity: "LOGIN_FAILED",
        userId: result._id,
        username: result.username,
        role: result.role,
        email: result.email,
        description: "Login failed: Invalid password",
        recordId: result._id,
      });

      return resp.status(401).json({
        message: "Invalid username or password",
      });
    }

    const sessionId = crypto.randomUUID();

    await UpdateActivesesison(result._id, sessionId);

    const token = Generettoke(result, sessionId);

    resp.cookie("token", token, cookieOptions);

    // SUCCESSFUL LOGIN
    logUserActivity({
      activity: "LOGIN_SUCCESS",
      userId: result._id,
      username: result.username,
      role: result.role,
      email: result.email,
      description: "User logged in successfully",
      recordId: result._id,
    });

    return resp.status(200).json({
      message: "Login successful",
      data: {
        id: result._id,
        username: result.username,
        email: result.email,
        role: result.role,
        phone: result.Phone,
      },
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "LOGIN_ERROR",
      description: error.message || "Login failed due to server error",
    });

    return resp.status(500).json({
      message: error.message || "Login failed",
    });
  }
}

// GET REGISTERED USERS
export async function getdeta(req, res) {
  try {
    const result = await GetRagisterdUser();

    return res.status(200).json({
      message: "Users fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

// FIND LOGGED-IN USER
export async function FindUser(req, res) {
  try {
    const userid = req.user.user_id;

    const result = await GetUserById(userid);

    if (!result) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

// ADMIN UPDATE USER
export async function updatebyid(req, resp) {
  try {
    const id = req.params.id;

    const { username, email, password } = req.body;
    const phone = req.body.phone ?? req.body.Phone;

    if (!username || !email || !phone) {
      return resp.status(400).json({
        message: "Username, email and mobile number are required",
      });
    }

    const updateData = {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      Phone: phone,
    };

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const result = await UpdateById(id, updateData);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    // ADMIN UPDATED USER
    logUserActivity({
      activity: "USER_UPDATED_BY_ADMIN",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: "Admin updated user details",
      recordId: id,
    });

    return resp.status(200).json({
      message: "User updated successfully",
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "USER_UPDATE_FAILED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: error.message || "User update failed",
      recordId: req.params.id,
    });

    const duplicateResponse = handleDuplicateError(error, resp);
    if (duplicateResponse) return duplicateResponse;

    const validationResponse = handleValidationError(error, resp);
    if (validationResponse) return validationResponse;

    return resp.status(500).json({
      message: "Update method failed",
      error: error.message,
    });
  }
}

// USER PROFILE UPDATE
export async function updateuser(req, resp) {
  try {
    const id = req.user.user_id;

    const { username, email, password } = req.body;
    const phone = req.body.phone ?? req.body.Phone;

    if (!username || !email || !phone) {
      return resp.status(400).json({
        message: "Username, email and mobile number are required",
      });
    }

    const updateData = {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      Phone: phone,
    };

    if (password && password.trim()) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const result = await UpdateByIdAndUser(id, updateData);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    // USER PROFILE UPDATED
    logUserActivity({
      activity: "USER_PROFILE_UPDATED",
      userId: result._id,
      username: result.username,
      role: req.user.role,
      email: result.email,
      description: "User updated own profile",
      recordId: result._id,
    });

    return resp.status(200).json({
      message: "User updated successfully",
      data: {
        id: result._id,
        username: result.username,
        email: result.email,
        phone: result.Phone,
      },
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "USER_PROFILE_UPDATE_FAILED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: error.message || "Profile update failed",
    });

    const duplicateResponse = handleDuplicateError(error, resp);
    if (duplicateResponse) return duplicateResponse;

    const validationResponse = handleValidationError(error, resp);
    if (validationResponse) return validationResponse;

    return resp.status(500).json({
      message: error.message || "Update method failed",
    });
  }
}

// DELETE USER
export async function deletebyid(req, resp) {
  try {
    const id = req.params.id;

    const result = await DeleteById(id);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    // USER DELETED
    logUserActivity({
      activity: "USER_DELETED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: "Admin deleted a user",
      recordId: id,
    });

    return resp.status(200).json({
      message: "User Deleted",
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "USER_DELETE_FAILED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: error.message || "User deletion failed",
      recordId: req.params.id,
    });

    return resp.status(500).json({
      message: "Error Occurred while deleting user",
    });
  }
}

// TOGGLE USER ACTIVE STATUS
export async function togglebutton(req, resp) {
  const id = req.params.id;
  const { isActive } = req.body;

  try {
    const result = await ToggleActiveButton(id, isActive);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    // USER STATUS CHANGED
    logUserActivity({
      activity: result.isActive ? "USER_ENABLED" : "USER_DISABLED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: result.isActive
        ? "Admin enabled user account"
        : "Admin disabled user account",
      recordId: id,
    });

    return resp.status(200).json({
      message: result.isActive
        ? "User enabled successfully"
        : "User disabled successfully",
      isActive: result.isActive,
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "USER_STATUS_UPDATE_FAILED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: error.message || "User status update failed",
      recordId: id,
    });

    return resp.status(500).json({
      message: error.message,
    });
  }
}

export async function VerifyUser(req, res) {
  try {
    res.set({
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    });

    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await loginmodel
      .findById(decoded.user_id)
      .select("activeSessionId isActive username role language");

    if (!user || user.isActive === false) {
      clearTokenCookie(res);

      return res.status(401).json({
        message: "Please login again",
      });
    }

    if (
      !decoded.sessionId ||
      !user.activeSessionId ||
      String(user.activeSessionId) !== String(decoded.sessionId)
    ) {
      clearTokenCookie(res);

      return res.status(401).json({
        code: "SESSION_REPLACED",
        message:
          "Your account has been logged in on another device. Please log in again.",
      });
    }

    return res.status(200).json({
      message: "User authenticated",
      data: {
        user_id: decoded.user_id,
        username: decoded.username,
        role: decoded.role,
        language: user.language || "en",
      },
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      clearTokenCookie(res);

      return res.status(401).json({
        code: "TOKEN_EXPIRED",
        message: "Session expired. Please login again",
      });
    }

    clearTokenCookie(res);

    return res.status(401).json({
      message: "Invalid session. Please login again",
    });
  }
}

// LOGOUT USER
export async function logoutuser(req, resp) {
  try {
    const userid = req.user.user_id;

    await loginmodel.findByIdAndUpdate(userid, {
      $set: {
        activeSessionId: null,
      },
    });

    clearTokenCookie(resp);

    // USER LOGOUT ACTIVITY
    logUserActivity({
      activity: "LOGOUT",
      userId: userid,
      username: req.user.username,
      role: req.user.role,
      description: "User logged out successfully",
      recordId: userid,
    });

    return resp.status(200).json({
      message: "Logout Successfully",
    });
  } catch (error) {
    logUserActivity({
      level: "error",
      activity: "LOGOUT_FAILED",
      userId: req.user?.user_id,
      username: req.user?.username,
      role: req.user?.role,
      description: error.message || "Logout failed",
    });

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// UPDATE USER LANGUAGE
export async function UpdateLanguage(req, res) {
  try {
    const { language } = req.body;

    if (!["en", "hi", "gu"].includes(language)) {
      return res.status(400).json({
        message: "Invalid language",
      });
    }

    const result = await UpdateUserLanguage(req.user.user_id, language);

    if (!result) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Language updated successfully",
      language: result.language,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}
