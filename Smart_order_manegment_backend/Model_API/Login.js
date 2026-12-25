import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";
import crypto from "crypto";

export function Generettoke(user, sessionId) {
  return jwt.sign(
    {
      user_id: user._id,
      username: user.username,
      role: user.role,
      sessionId: sessionId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "30d",
    },
  );
}

export async function RagisterAPI(user) {
  const result = await loginmodel.create(user);
  return result;
}

export async function LoginApi(email) {
  const result = await loginmodel.findOne({ email });

  return result;
}

export async function GetRagisterdUser() {
  const result = await loginmodel
    .find({ role: "User" })
    .select("-password")
    .sort({ createdAt: -1 });

  return result;
}

export async function UpdateActivesesison(userId, sessionId) {
  return await loginmodel.findByIdAndUpdate(
    userId,
    {
      $set: { activeSessionId: sessionId },
    },
    {
      new: true,
    },
  );
}
export async function GetUserById(id) {
  return await loginmodel.findById(id).select("username email Phone");
}

export async function UpdateById(id, user) {
  const existing_user = await loginmodel.findOne({
    email: user.email,
    _id: { $ne: id },
  });

  if (existing_user) {
    throw new Error("Email already registered. Please use a different email.");
  }

  const result = await loginmodel.findByIdAndUpdate(id, user, {
    new: true,
    runValidators: true,
  });

  return result;
}

export async function UpdateByIdAndUser(id, user) {
  const existing_user = await loginmodel.findOne({
    email: user.email,
    _id: { $ne: id },
  });

  if (existing_user) {
    throw new Error("Email already registered. Please use a different email.");
  }

  const result = await loginmodel.findByIdAndUpdate(id, user, {
    new: true,
    runValidators: true,
  });

  return result;
}

export async function DeleteById(id) {
  const result = await loginmodel.findByIdAndDelete(id);

  return result;
}

export async function ToggleActiveButton(id, isActive) {
  const result = await loginmodel.findByIdAndUpdate(
    id,
    {
      $set: {
        isActive: isActive,
      },
    },
    { new: true, runValidators: true },
  );
  return result;
}
