
import payment_model from "../Model/payment.js";
import { GenretInvoice } from "./Invoice.js";
import { UpdateCoupanUsage } from "../Model_API/coupanapi.js";

// Normalize Payment Status
function NormalizePaymentStatus(status) {
  const value = String(status || "").toUpperCase();

  switch (value) {
    case "SUCCESS":
    case "PAID":
      return "Paid";

    case "FAILED":
    case "FAILURE":
      return "Failed";

    case "PENDING":
    case "NOT_ATTEMPTED":
      return "Pending";

    default:
      throw new Error(`Invalid payment status: ${status}`);
  }
}

// Create Payment
export async function createpayment(payment) {
  try {
    return await payment_model.create(payment);
  } catch (error) {
    throw new Error(error.message);
  }
}

// View All Payments
export async function viewallpayment() {
  try {
    return await payment_model
      .find()
      .populate("User_ID", "username email")
      .sort({ createdAt: -1 });
  } catch (error) {
    throw new Error(error.message);
  }
}

// View Payment By ID
export async function viewpaymentbyid(id) {
  try {
    const result = await payment_model.findById(id);

    if (!result) {
      throw new Error("Payment not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// Update Payment
export async function updatepayment(id, data) {
  try {
    if (!id) {
      throw new Error("Payment ID is required");
    }

    if (!data || Object.keys(data).length === 0) {
      throw new Error("Payment update data is required");
    }

    const updateData = { ...data };

    if (updateData.Payment_Status) {
      updateData.Payment_Status = NormalizePaymentStatus(
        updateData.Payment_Status
      );
    }

    let result;
    let isNewlyPaid = false;

    // SUCCESSFUL PAYMENT
    if (updateData.Payment_Status === "Paid") {
      if (!updateData.Payment_Date) {
        updateData.Payment_Date = new Date();
      }

      updateData.Failure_Reason = "";

      // Atomic update: prevent duplicate Paid processing
      result = await payment_model.findOneAndUpdate(
        {
          _id: id,
          Payment_Status: { $ne: "Paid" },
        },
        {
          $set: updateData,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (result) {
        isNewlyPaid = true;
      } else {
        result = await payment_model.findById(id);

        if (!result) {
          throw new Error("Payment not found");
        }

        if (result.Payment_Status !== "Paid") {
          throw new Error("Payment status could not be updated");
        }
      }
    }

    // FAILED OR PENDING PAYMENT
    else {
      if (updateData.Payment_Status === "Failed") {
        updateData.Failure_Reason =
          updateData.Failure_Reason || "Payment failed";
      }

      if (updateData.Payment_Status === "Pending") {
        updateData.Failure_Reason = "";
      }

      result = await payment_model.findOneAndUpdate(
        {
          _id: id,
          Payment_Status: { $ne: "Paid" },
        },
        {
          $set: updateData,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!result) {
        result = await payment_model.findById(id);

        if (!result) {
          throw new Error("Payment not found");
        }

        if (result.Payment_Status === "Paid") {
          throw new Error("Paid payment cannot be changed");
        }
      }
    }

    // SUCCESS OPERATIONS ONLY ONCE
    if (isNewlyPaid) {
      console.log("Payment Successfully Paid:", result._id);

      try {
        await UpdateCoupanUsage(result.Order_ID);
        console.log("Coupon Usage Updated");
      } catch (error) {
        console.error("Coupon Usage Error:", error.message);
      }

      try {
        await GenretInvoice(result.Order_ID, result.User_ID);
        console.log("Invoice Generated");
      } catch (error) {
        console.error("Invoice Generation Error:", error.message);
      }
    }

    return {
      success: true,
      message: isNewlyPaid
        ? "Payment successfully completed"
        : "Payment already verified",
      data: result,
    };
  } catch (error) {
    console.error("Update Payment Error:", error.message);
    throw new Error(error.message);
  }
}
