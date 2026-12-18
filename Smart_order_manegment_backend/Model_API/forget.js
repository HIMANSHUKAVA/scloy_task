
import {
  SendOtpEmail,
  Sendresetsuccessemail,
} from "../Mail/MailAPI.js";

import forget_model from "../Model/forgetmodel.js";
import loginmodel from "../Model/LoginModel.js";

import bcrypt from "bcryptjs";
import crypto from "crypto";



export async function forgetapi(email) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    const message =
      "If the email is registered, an OTP has been sent.";

    const userdeta = await loginmodel.findOne({
      email: normalizedEmail,
    });

    // Generic response: do not reveal account existence.
    if (!userdeta) {
      return {
        success: true,
        message,
      };
    }

    // Check existing OTP record and resend cooldown.
    const existingRecord = await forget_model.findOne({
      user_id: userdeta._id,
    });

    if (existingRecord?.Last_Sent_At) {
      const elapsed =
        Date.now() - existingRecord.Last_Sent_At.getTime();

      const cooldown = 60 * 1000;

      if (elapsed < cooldown) {
        throw new Error(
          "Please wait 60 seconds before requesting another OTP."
        );
      }
    }

    // Generate secure 6-digit OTP.
    const generatedOTP = crypto.randomInt(100000, 1000000);

    // Hash OTP before storing.
    const hashedOTP = await bcrypt.hash(
      String(generatedOTP),
      10
    );

    // OTP expires after 5 minutes.
    const expiryTime = new Date(
      Date.now() + 5 * 60 * 1000
    );

    const otpData = {
      user_id: userdeta._id,
      Email: normalizedEmail,
      OTP_hash: hashedOTP,
      OTP_Expires_At: expiryTime,
      Last_Sent_At: new Date(),
      OTP_Attempts: 0,
      Verified: false,
      Reset_Token_Hash: null,
      Reset_Token_Expires_At: null,
    };

    await forget_model.findOneAndUpdate(
      {
        user_id: userdeta._id,
      },
      {
        $set: otpData,
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      }
    );

    // Send OTP email.
    try {
      await SendOtpEmail(
        normalizedEmail,
        generatedOTP
      );
    } catch (mailError) {

      // Invalidate OTP if email delivery fails.
      await forget_model.findOneAndUpdate(
        {
          user_id: userdeta._id,
        },
        {
          $set: {
            OTP_Expires_At: new Date(),
            Verified: false,
            OTP_hash: null,
            Reset_Token_Hash: null,
            Reset_Token_Expires_At: null,
          },
        }
      );

      throw new Error("Unable to send OTP email.");
    }

    return {
      success: true,
      message,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}



export async function varifyotp(email, otp) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    const otpdeta = await forget_model.findOne({
      Email: normalizedEmail,
    });

    if (!otpdeta) {
      throw new Error("Invalid or expired OTP.");
    }

    if (otpdeta.Verified) {
      throw new Error("OTP already verified.");
    }

    const currentTime = new Date();

    // Check OTP expiry.
    if (
      !otpdeta.OTP_Expires_At ||
      otpdeta.OTP_Expires_At.getTime() <= currentTime.getTime()
    ) {
      throw new Error("OTP has expired.");
    }

    // Maximum 5 incorrect attempts.
    if (otpdeta.OTP_Attempts >= 5) {
      throw new Error(
        "Maximum OTP attempts reached. Please request a new OTP."
      );
    }

    if (!otpdeta.OTP_hash) {
      throw new Error("Invalid or expired OTP.");
    }

    // Compare entered OTP with hashed OTP.
    const otpMatched = await bcrypt.compare(
      String(otp),
      otpdeta.OTP_hash
    );

    if (!otpMatched) {

      // Atomic attempt increment.
      const attemptUpdate = await forget_model.findOneAndUpdate(
        {
          _id: otpdeta._id,
          Verified: false,
          OTP_hash: otpdeta.OTP_hash,
          OTP_Attempts: { $lt: 5 },
          OTP_Expires_At: { $gt: new Date() },
        },
        {
          $inc: {
            OTP_Attempts: 1,
          },
        },
        {
          returnDocument: "after",
        }
      );

      if (!attemptUpdate) {
        throw new Error(
          "Maximum OTP attempts reached. Please request a new OTP."
        );
      }

      if (attemptUpdate.OTP_Attempts >= 5) {
        throw new Error(
          "Maximum OTP attempts reached. Please request a new OTP."
        );
      }

      throw new Error("Incorrect OTP.");
    }

    // Generate secure reset token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // SHA-256 hash for high-entropy reset token.
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Reset token expires after 10 minutes.
    const tokenExpiry = new Date(
      Date.now() + 10 * 60 * 1000
    );

    // Atomic OTP verification.
    const updatedRecord = await forget_model.findOneAndUpdate(
      {
        _id: otpdeta._id,
        Verified: false,
        OTP_hash: otpdeta.OTP_hash,
        OTP_Attempts: { $lt: 5 },
        OTP_Expires_At: { $gt: new Date() },
      },
      {
        $set: {
          Verified: true,
          OTP_hash: null,
          Reset_Token_Hash: hashedToken,
          Reset_Token_Expires_At: tokenExpiry,
          OTP_Expires_At: tokenExpiry,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!updatedRecord) {
      throw new Error(
        "OTP verification failed. Please try again."
      );
    }

    return {
      success: true,
      message: "OTP verified successfully.",
      resetToken,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}


export async function resetpassword(
  resetToken,
  newpass,
  confirmpass
) {
  let session;

  try {

    // Password confirmation.
    if (newpass !== confirmpass) {
      throw new Error("Passwords do not match.");
    }

    // Password strength validation.
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=])[A-Za-z\d@$!%*?&#^()_+\-=]{8,}$/;

    if (!passwordRegex.test(newpass)) {
      throw new Error(
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
      );
    }

    if (!resetToken) {
      throw new Error("Invalid or expired reset token.");
    }

    // Hash the received reset token.
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Find valid reset authorization.
    const matchedRecord = await forget_model.findOne({
      Verified: true,
      Reset_Token_Hash: hashedToken,
      Reset_Token_Expires_At: {
        $gt: new Date(),
      },
    });

    if (!matchedRecord) {
      throw new Error("Invalid or expired reset token.");
    }

    // Hash new password.
    const hashedPassword = await bcrypt.hash(
      newpass,
      10
    );

    // Transaction: password update and token consumption
    // must succeed together.
    session = await loginmodel.db.startSession();

    await session.withTransaction(async () => {

      // Consume reset token only once.
      const consumedToken = await forget_model.findOneAndUpdate(
        {
          _id: matchedRecord._id,
          Verified: true,
          Reset_Token_Hash: hashedToken,
          Reset_Token_Expires_At: {
            $gt: new Date(),
          },
        },
        {
          $set: {
            Verified: false,
            OTP_hash: null,
            OTP_Expires_At: new Date(),
            OTP_Attempts: 0,
            Reset_Token_Hash: null,
            Reset_Token_Expires_At: null,
          },
        },
        {
          session,
          returnDocument: "after",
        }
      );

      if (!consumedToken) {
        throw new Error(
          "Reset token is invalid or already used."
        );
      }

      // Update user's password.
      const passwordUpdated = await loginmodel.findOneAndUpdate(
        {
          _id: matchedRecord.user_id,
        },
        {
          $set: {
            password: hashedPassword,
          },
        },
        {
          session,
          returnDocument: "after",
        }
      );

      if (!passwordUpdated) {
        throw new Error("Password reset failed.");
      }
    });

    // Send confirmation email after successful transaction.
    try {
      await Sendresetsuccessemail(
        matchedRecord.Email,
        matchedRecord.Email
      );
    } catch (mailError) {
      // console.log(
      //   "Reset success email error:",
      //   mailError.message
      // );

      throw new Error(mailError.message)
    }

    return {
      success: true,
      message: "Password reset successfully.",
    };

  } catch (error) {
    throw new Error(error.message);

  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
