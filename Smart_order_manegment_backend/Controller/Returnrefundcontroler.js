import { getCashfreeClient } from "../config/cashfree.js";
import {
  Add,
  view,
  findbyid,
  cancelrequest,
  adminview,
  adminfindbyid,
  approve,
  reject,
  productreceived,
  complete,
  createRefund,
  viewRefunds,
  findRefundById,
  initiateCashfreeRefund,
  CheckCashfreeRefundStatus,
} from "../Model_API/Returnapi.js";

import refund_model from "../Model/Refundm.js";
// =====================================
// CUSTOMER RETURN CONTROLLERS
// =====================================

// 1. Add Return Request

export async function AddReturnController(req, res) {
  try {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkJPRFk6IiwgcmVxLmJvZHkp__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlVTRVI6IiwgcmVxLnVzZXIp__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkZJTEVTOiIsIHJlcS5maWxlcyk=__*/;

    const userid = req.user?.user_id;

    if (!userid) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const images = (req.files || []).map((file) => file.filename);

    const result = await Add({
      ...req.body,
      User_Id: userid,
      Images: images,
    });

    return res.status(201).json(result);
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkFkZCBSZXR1cm4gRXJyb3I6IiwgZXJyb3IubWVzc2FnZSk=__*/;

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 2. View Own Returns
export async function ViewMyReturnsController(req, res) {
  try {
    const result = await view(req.user.user_id);

    return res.status(200).json({
      success: true,
      message: "My return requests fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 3. Find Own Return By ID
export async function FindMyReturnController(req, res) {
  try {
    const result = await findbyid(req.params.id, req.user.user_id);

    return res.status(200).json({
      success: true,
      message: "Return request fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 4. Cancel Return Request
export async function CancelReturnController(req, res) {
  try {
    const result = await cancelrequest(req.params.id, req.user.user_id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// =====================================
// ADMIN RETURN CONTROLLERS
// =====================================

// 5. Admin View All Returns
export async function AdminViewReturnsController(req, res) {
  try {
    const result = await adminview();

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 6. Admin Find Return By ID
export async function AdminFindReturnController(req, res) {
  try {
    const result = await adminfindbyid(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 7. Approve Return
export async function ApproveReturnController(req, res) {
  try {
    const result = await approve(req.params.id, req.user.user_id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 8. Reject Return
export async function RejectReturnController(req, res) {
  try {
    const result = await reject(
      req.params.id,
      req.user.user_id,
      req.body.reason,
    );

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 9. Product Received
export async function ProductReceivedController(req, res) {
  try {
    const result = await productreceived(req.params.id, req.user.user_id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 10. Complete Replacement
export async function CompleteReplacementController(req, res) {
  try {
    const result = await complete(req.params.id, req.user.user_id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// =====================================
// ADMIN REFUND CONTROLLERS
// =====================================

// 11. Create Manual Refund
export async function CreateRefundController(req, res) {
  try {
    const result = await createRefund(req.body, req.user.user_id);

    return res.status(201).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 12. View All Refunds
export async function ViewRefundsController(req, res) {
  try {
    const result = await viewRefunds();

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 13. Find Refund By ID
export async function FindRefundController(req, res) {
  try {
    const result = await findRefundById(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 14. Complete Manual Refund
export async function CompleteManualRefundController(req, res) {
  try {
    const result = await completeRefund(
      req.params.id,
      req.user.user_id,
      req.body.transactionid || "",
    );

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// =====================================
// CASHFREE REFUND CONTROLLER
// =====================================

// 15. Initiate Cashfree Refund
export async function InitiateCashfreeRefundController(req, res) {
  try {
    const result = await initiateCashfreeRefund(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiSW5pdGlhdGUgQ2FzaGZyZWUgUmVmdW5kOiIsIGVycm9yLm1lc3NhZ2Up__*/;

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function CashfreeRefundWebhook(req, res) {
  try {
    // 1. Get Cashfree signature headers
    const signature = req.headers["x-webhook-signature"];
    const timestamp = req.headers["x-webhook-timestamp"];

    // 2. Validate required headers and raw body
    if (!signature || !timestamp || !req.rawBody) {
      return res.status(400).json({
        success: false,
        message: "Webhook headers or raw body missing",
      });
    }

    // 3. Verify Cashfree signature
    const cashfree = getCashfreeClient();

    let verified;

    try {
      verified = cashfree.PGVerifyWebhookSignature(
        signature,
        req.rawBody,
        timestamp,
      );
    } catch (verificationError) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgICAiQ2FzaGZyZWUgU2lnbmF0dXJlIFZlcmlmaWNhdGlvbiBGYWlsZWQ6IiwKICAgICAgICB2ZXJpZmljYXRpb25FcnJvci5tZXNzYWdlLAogICAgICAp__*/;

      return res.status(401).json({
        success: false,
        message: "Invalid Cashfree webhook signature",
      });
    }

    // 4. Get verified event
    const event = verified?.object || verified;

    if (!event || !event.type) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook event",
      });
    }

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIFJlZnVuZCBXZWJob29rIEV2ZW50OiIsIHsKICAgICAgdHlwZTogZXZlbnQudHlwZSwKICAgICAgZXZlbnRfdGltZTogZXZlbnQuZXZlbnRfdGltZSwKICAgIH0p__*/;

    // 5. Accept supported refund status events
    const supportedEvents = [
      "REFUND_STATUS_WEBHOOK",
      "AUTO_REFUND_STATUS_WEBHOOK",
    ];

    if (!supportedEvents.includes(event.type)) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIldlYmhvb2sgZXZlbnQgaWdub3JlZDoiLCBldmVudC50eXBlKQ==__*/;

      return res.status(200).json({
        success: true,
        message: "Unsupported event ignored",
        event_type: event.type,
      });
    }

    // 6. Extract refund information
    const refundData = event?.data?.refund;

    if (!refundData) {
      return res.status(400).json({
        success: false,
        message: "Refund data missing",
      });
    }

    const cfRefundId = String(refundData.cf_refund_id || "");

    const cashfreeOrderId = refundData.order_id;

    const cashfreeStatus = String(refundData.refund_status || "").toUpperCase();

    if (!cfRefundId || !cashfreeOrderId || !cashfreeStatus) {
      return res.status(400).json({
        success: false,
        message: "Required refund details missing",
      });
    }

    // 7. Find refund record
    const refund = await refund_model.findOne({
      Cashfree_Refund_ID: cfRefundId,
    });

    if (!refund) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJlZnVuZCBub3QgZm91bmQ6IiwgY2ZSZWZ1bmRJZCk=__*/;

      return res.status(404).json({
        success: false,
        message: "Refund record not found",
      });
    }

    // 8. Prevent completed refund from being downgraded
    if (refund.Refund_Status === "Completed") {
      return res.status(200).json({
        success: true,
        message: "Refund already completed",
        Refund_Status: refund.Refund_Status,
      });
    }

    // 9. Verify original successful payment
    const payment = await payment_model.findOne({
      _id: refund.Payment_ID,
      Payment_Status: "Paid",
      Cashfree_Order_ID: cashfreeOrderId,
    });

    if (!payment) {
      return res.status(400).json({
        success: false,
        message: "Payment or Cashfree Order ID mismatch",
      });
    }

    // 10. Verify refund amount
    const webhookAmount = Number(refundData.refund_amount);
    const databaseAmount = Number(refund.Refund_Amount);

    if (
      !Number.isFinite(webhookAmount) ||
      !Number.isFinite(databaseAmount) ||
      Math.abs(webhookAmount - databaseAmount) > 0.01
    ) {
      return res.status(400).json({
        success: false,
        message: "Refund amount mismatch",
      });
    }

    // 11. Normalize refund status
    if (cashfreeStatus === "SUCCESS") {
      refund.Refund_Status = "Completed";

      refund.Refund_Date = refundData.processed_at
        ? new Date(refundData.processed_at)
        : new Date();

      refund.Refund_Failure_Reason = "";
    } else if (cashfreeStatus === "FAILED" || cashfreeStatus === "CANCELLED") {
      refund.Refund_Status = "Failed";

      refund.Refund_Failure_Reason =
        refundData.status_description || "Cashfree refund failed";

      refund.Refund_Date = null;
    } else if (
      cashfreeStatus === "PENDING" ||
      cashfreeStatus === "PROCESSING"
    ) {
      refund.Refund_Status = "Processing";
    } else {
      // Unknown status: do not change database status
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlVua25vd24gQ2FzaGZyZWUgcmVmdW5kIHN0YXR1czoiLCBjYXNoZnJlZVN0YXR1cyk=__*/;

      return res.status(200).json({
        success: true,
        message: "Unknown refund status ignored",
      });
    }

    // 12. Save Cashfree status
    refund.Cashfree_Refund_Status = cashfreeStatus;

    await refund.save();

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJlZnVuZCBVcGRhdGVkIFN1Y2Nlc3NmdWxseToiLCB7CiAgICAgIFJlZnVuZF9JRDogcmVmdW5kLl9pZCwKICAgICAgQ2FzaGZyZWVfUmVmdW5kX0lEOiBjZlJlZnVuZElkLAogICAgICBSZWZ1bmRfU3RhdHVzOiByZWZ1bmQuUmVmdW5kX1N0YXR1cywKICAgICAgQ2FzaGZyZWVfU3RhdHVzOiByZWZ1bmQuQ2FzaGZyZWVfUmVmdW5kX1N0YXR1cywKICAgIH0p__*/;

    // 13. Send response
    return res.status(200).json({
      success: true,
      message: "Cashfree refund webhook processed successfully",
      data: {
        Refund_ID: refund._id,
        Refund_Status: refund.Refund_Status,
        Cashfree_Refund_Status: refund.Cashfree_Refund_Status,
      },
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgIkNhc2hmcmVlIFJlZnVuZCBXZWJob29rIEVycm9yOiIsCiAgICAgIGVycm9yLnJlc3BvbnNlPy5kYXRhIHx8IGVycm9yLm1lc3NhZ2UsCiAgICAp__*/;

    return res.status(500).json({
      success: false,
      message: "Cashfree refund webhook processing failed",
    });
  }
}

export async function CheckCashfreeRefundController(req, res) {
  try {
    const result = await CheckCashfreeRefundStatus(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
