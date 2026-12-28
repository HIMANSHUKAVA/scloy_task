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
} from "../Model_API/Login.js";

import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";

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

// REGISTER USER
export async function ragisteruser(req, resp) {
  try {
    const { username, email, password, phone } = req.body;

    const existingUser = await loginmodel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return resp.status(409).json({
        message: "Email already registered",
      });
    }

    const newpass = await bcrypt.hash(password, 10);

    const user = {
      username,
      email: email.trim().toLowerCase(),
      password: newpass,
      Phone: phone,
      role: "User",
    };

    const result = await RagisterAPI(user);

    const sessionId = crypto.randomUUID();

    await UpdateActivesesison(result._id, sessionId);

    const token = Generettoke(result, sessionId);

    resp.cookie("token", token, cookieOptions);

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
    if (error.code === 11000) {
      return resp.status(409).json({
        message: "Email already registered",
      });
    }

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// LOGIN USER
export async function loginuser(req, resp) {
  try {
    const { email, password } = req.body;

    const result = await LoginApi(email);

    if (!result) {
      return resp.status(401).json({
        message: "Invalid username or password",
      });
    }

    if (result.isActive === false) {
      return resp.status(403).json({
        message: "Admin Disabled Your Login Account. Try Some Time Later",
      });
    }

    const matched = await bcrypt.compare(password, result.password);

    if (!matched) {
      return resp.status(401).json({
        message: "Invalid username or password",
      });
    }

    const sessionId = crypto.randomUUID();

    await UpdateActivesesison(result._id, sessionId);

    const token = Generettoke(result, sessionId);

    resp.cookie("token", token, cookieOptions);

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
    return resp.status(500).json({
      message: error.message,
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
    const { username, email, phone, password } = req.body;

    const updateData = {
      username,
      email,
      Phone: phone,
    };

    // Update password only when a new password is provided
    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const result = await UpdateById(id, updateData);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    return resp.status(200).json({
      message: "User updated successfully",
    });
  } catch (error) {
    if (error.message.includes("Email already registered")) {
      return resp.status(409).json({
        message: error.message,
      });
    }

    return resp.status(500).json({
      message: "Update method failed",
      error: error.message,
    });
  }
}

// USER PROFILE UPDATE

export async function updateuser(req, resp) {
  try {
    const id = req.params.id;
    const { username, email, phone, password } = req.body;

    const updateData = {
      username,
      email,
      Phone: phone,
    };

    // Update password only when user enters a new password
    if (password && password.trim()) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const result = await UpdateByIdAndUser(id, updateData);

    if (!result) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    return resp.status(200).json({
      message: "User updated successfully",
      data: result,
    });
  } catch (error) {
    if (error.message.includes("Email already registered")) {
      return resp.status(409).json({
        message: error.message,
      });
    }

    return resp.status(500).json({
      message: "Update method failed",
      error: error.message,
    });
  }
}

// DELETE USER
export async function deletebyid(req, resp) {
  try {
    const id = req.params.id;

    await DeleteById(id);

    return resp.status(200).json({
      message: "User Deleted",
    });
  } catch (error) {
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

    return resp.status(200).json({
      message: result.isActive
        ? "User enabled successfully"
        : "User disabled successfully",
      isActive: result.isActive,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// VERIFY USER SESSION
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
      .select("activeSessionId isActive username role");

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

    return resp.status(200).json({
      message: "Logout Successfully",
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}
