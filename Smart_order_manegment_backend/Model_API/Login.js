
import jwt from "jsonwebtoken";
import loginmodel from "../Model/LoginModel.js";
import crypto from "crypto";

// Mobile Number Validation
function ValidatePhone(phone, required = false) {
  if (phone === undefined || phone === null || phone === "") {
    if (required) {
      throw new Error("Mobile number is required.");
    }

    return null;
  }

  const mobile = String(phone).trim();

  // Indian mobile number: 10 digits, starts with 6, 7, 8 or 9
  const phoneRegex = /^[6-9][0-9]{9}$/;

  if (!phoneRegex.test(mobile)) {
    throw new Error("Please enter a valid 10-digit Indian mobile number.");
  }

  return mobile;
}

// Check Duplicate Mobile Number
async function CheckDuplicatePhone(phone, excludeId = null) {
  const query = {
    Phone: phone,
  };

  // Current user ko duplicate check se exclude karna
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingUser = await loginmodel.findOne(query);

  if (existingUser) {
    throw new Error(
      "Mobile number already registered. Please use a different number.",
    );
  }
}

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

// REGISTER
export async function RagisterAPI(user) {
  const phone = ValidatePhone(user.Phone, true);

  await CheckDuplicatePhone(phone);

  const result = await loginmodel.create({
    ...user,
    Phone: phone,
  });

  return result;
}

// LOGIN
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
  const result = await loginmodel
    .findById(id)
    .select("username email Phone");

  return result;
}

// ADMIN UPDATE USER
export async function UpdateById(id, user) {
  const existing_user = await loginmodel.findOne({
    email: user.email,
    _id: { $ne: id },
  });

  if (existing_user) {
    throw new Error(
      "Email already registered. Please use a different email.",
    );
  }

  const updateData = { ...user };

  if (user.Phone !== undefined) {
    const phone = ValidatePhone(user.Phone, true);

    await CheckDuplicatePhone(phone, id);

    updateData.Phone = phone;
  }

  const result = await loginmodel.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  return result;
}

// USER UPDATE PROFILE
export async function UpdateByIdAndUser(id, user) {
  const existing_user = await loginmodel.findOne({
    email: user.email,
    _id: { $ne: id },
  });

  if (existing_user) {
    throw new Error(
      "Email already registered. Please use a different email.",
    );
  }

  const updateData = { ...user };

  if (user.Phone !== undefined) {
    const phone = ValidatePhone(user.Phone, true);

    await CheckDuplicatePhone(phone, id);

    updateData.Phone = phone;
  }

  const result = await loginmodel.findByIdAndUpdate(id, updateData, {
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

export async function UpdateUserLanguage(id, language) {
  const result = await loginmodel.findByIdAndUpdate(
    id,
    {
      $set: {
        language: language,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  return result;
}