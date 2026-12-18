
import {
  forgetapi,
  varifyotp,
  resetpassword,
} from "../Model_API/forget.js";

// 1. Forgot Password Controller
export async function ForgotPasswordController(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const result = await forgetapi(email);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 2. Verify OTP Controller
export async function VerifyOtpController(req, res) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const result = await varifyotp(email, otp);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 3. Reset Password Controller
export async function ResetPasswordController(req, res) {
  try {
    const { resettoken, newpass, confirmpass } = req.body;

    if (!resettoken || !newpass || !confirmpass) {
      return res.status(400).json({
        success: false,
        message: "Reset token, new password and confirm password are required",
      });
    }

    const result = await resetpassword(
      resettoken,
      newpass,
      confirmpass
    );

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
