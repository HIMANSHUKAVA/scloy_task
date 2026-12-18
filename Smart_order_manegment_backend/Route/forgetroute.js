import {ForgotPasswordController ,ResetPasswordController , VerifyOtpController} from "../Controller/ForgotPasswordController.js"


import express from "express";


const f_router = express.Router();

// Forgot Password
f_router.post("/forgot-password", ForgotPasswordController);

// Verify OTP
f_router.post("/verify-otp", VerifyOtpController);

// Reset Password
f_router.post("/reset-password", ResetPasswordController);

export default f_router;
