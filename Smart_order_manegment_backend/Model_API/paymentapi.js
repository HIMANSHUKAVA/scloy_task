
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
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgU3VjY2Vzc2Z1bGx5IFBhaWQ6IiwgcmVzdWx0Ll9pZCk=__*/;

      try {
        await UpdateCoupanUsage(result.Order_ID);
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNvdXBvbiBVc2FnZSBVcGRhdGVkIik=__*/;
      } catch (error) {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ291cG9uIFVzYWdlIEVycm9yOiIsIGVycm9yLm1lc3NhZ2Up__*/;
      }

      try {
        await GenretInvoice(result.Order_ID, result.User_ID);
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkludm9pY2UgR2VuZXJhdGVkIik=__*/;
      } catch (error) {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiSW52b2ljZSBHZW5lcmF0aW9uIEVycm9yOiIsIGVycm9yLm1lc3NhZ2Up__*/;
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
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiVXBkYXRlIFBheW1lbnQgRXJyb3I6IiwgZXJyb3IubWVzc2FnZSk=__*/;
    throw new Error(error.message);
  }
}
