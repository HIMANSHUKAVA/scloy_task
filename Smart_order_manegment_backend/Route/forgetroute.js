import {
  ForgotPasswordController,
  ResetPasswordController,
  VerifyOtpController,
} from "../Controller/ForgotPasswordController.js";

import express from "express";

import {
  ActivityAuditMiddleware,
} from "../MiddleWare/loginMiddlware.js";

const f_router = express.Router();

// Forgot Password
f_router.post(
  "/forgot-password",
  ActivityAuditMiddleware({
    activity: "FORGOT_PASSWORD_REQUEST",
    description: "User requested password reset OTP",
  }),
  ForgotPasswordController
);

// Verify OTP
f_router.post(
  "/verify-otp",
  ActivityAuditMiddleware({
    activity: "PASSWORD_OTP_VERIFY",
    description: "User attempted password reset OTP verification",
  }),
  VerifyOtpController
);

// Reset Password
f_router.post(
  "/reset-password",
  ActivityAuditMiddleware({
    activity: "PASSWORD_RESET",
    description: "User attempted to reset password",
  }),
  ResetPasswordController
);

export default f_router;