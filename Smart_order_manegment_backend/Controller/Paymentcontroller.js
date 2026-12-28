import {
  createpayment,
  updatepayment,
  viewallpayment,
  viewpaymentbyid,
} from "../Model_API/paymentapi.js";

import { UpdateCoupanUsage } from "../Model_API/coupanapi.js";
import loginmodel from "../Model/LoginModel.js";
import payment_model from "../Model/payment.js";
import order_model from "../Model/OrdersModel.js";
import { getCashfreeClient } from "../config/cashfree.js";
import mongoose from "mongoose";
// ==========================================
// VERIFY CASHFREE WEBHOOK SIGNATURE
// ==========================================

function VerifyCashfreeWebhookSignature(signature, timestamp, rawBody) {
  if (!signature || !timestamp || !rawBody) {
    throw new Error("Webhook signature, timestamp or raw body missing");
  }

  const cashfree = getCashfreeClient();

  return cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);
}

// ==========================================
// 1. CREATE PAYMENT
// ==========================================

export async function Insertpayment(req, resp) {
  try {
    const userid = req.user.user_id;
    const { Order_ID, Payment_Method } = req.body;

    const order = await order_model.findById(Order_ID);

    if (!order) {
      return resp.status(404).json({
        message: "Order not found",
      });
    }

    if (String(order.userId) !== String(userid)) {
      return resp.status(403).json({
        message: "You are not authorized for this order",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return resp.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    const existingPayment = await payment_model.findOne({
      Order_ID,
      Payment_Status: "Pending",
    });

    if (existingPayment) {
      return resp.status(200).json({
        message: "Payment already exists",
        data: existingPayment,
      });
    }

    const payment = {
      Order_ID: order._id,
      User_ID: userid,
      Order_Number: order.orderNumber,
      Amount: order.grandTotal,
      Subtotal: order.subtotal,
      Tax: order.tax || 0,
      Tax_Amount: order.taxAmount || 0,
      Grand_Total: order.grandTotal,
      Payment_Method: Payment_Method || "UPI",
      Payment_Status: "Pending",
    };

    const result = await createpayment(payment);

    return resp.status(201).json({
      message: "Payment Created Successfully",
      data: result,
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiSW5zZXJ0IFBheW1lbnQgRXJyb3I6IiwgZXJyb3Ip__*/;

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 2. VIEW ALL PAYMENTS (ADMIN)
// ==========================================

export async function Viewallpayment(req, resp) {
  try {
    const result = await viewallpayment();

    return resp.status(200).json({
      message: "Payment Details Fetched Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 9. CONFIRM FREE PAYMENT (₹0)
// ==========================================

export async function ConfirmFreePayment(req, resp) {
  const session = await mongoose.startSession();

  try {
    const userid = req.user.user_id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return resp.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    let responseData = null;

    await session.withTransaction(async () => {
      // Find user's payment
      const payment = await payment_model
        .findOne({
          _id: id,
          User_ID: userid,
        })
        .session(session);

      if (!payment) {
        throw new Error("Payment not found");
      }

      // Already paid check
      if (payment.Payment_Status === "Paid") {
        throw new Error("Payment is already processed");
      }

      if (!["Pending", "Failed"].includes(payment.Payment_Status)) {
        throw new Error("Payment cannot be processed");
      }

      // Do not convert an existing Cashfree session into free payment
      if (payment.Cashfree_Order_ID) {
        throw new Error(
          "Cashfree payment session already exists. Please complete that payment.",
        );
      }

      // Find order and verify ownership
      const order = await order_model
        .findOne({
          _id: payment.Order_ID,
          userId: userid,
        })
        .session(session);

      if (!order) {
        throw new Error("Order not found or unauthorized");
      }

      if (order.orderStatus === "Cancelled" || order.stockRestored) {
        throw new Error("Cancelled order cannot be paid");
      }

      // Verify final amount from both database records
      const orderAmount = Number(order.grandTotal);
      const paymentAmount = Number(payment.Grand_Total);

      if (
        !Number.isFinite(orderAmount) ||
        !Number.isFinite(paymentAmount) ||
        orderAmount !== 0 ||
        paymentAmount !== 0
      ) {
        throw new Error(
          "Free payment is allowed only when final payable amount is ₹0",
        );
      }

      // Require an applied coupon for this free-order flow
      if (!order.couponCode) {
        throw new Error("Valid free coupon is required");
      }

      // Confirm payment
      payment.Payment_Status = "Paid";
      payment.Payment_Date = new Date();
      payment.Payment_Method = "Other";
      payment.Amount = 0;
      payment.Grand_Total = 0;
      payment.Transaction_ID = `FREE-${order._id}`;
      payment.Failure_Reason = "";

      await payment.save({ session });

      // Keep order status consistent with existing Cashfree webhook
      if (order.orderStatus !== "Pending") {
        order.orderStatus = "Pending";
        await order.save({ session });
      }

      responseData = {
        payment_id: payment._id,
        order_id: order._id,
        order_number: order.orderNumber,
        payment_status: payment.Payment_Status,
        order_status: order.orderStatus,
        grand_total: 0,
      };
    });


    const couponResult = await UpdateCoupanUsage(responseData.order_id);

    if (couponResult?.success === false) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRnJlZSBQYXltZW50IENvdXBvbiBVc2FnZSBFcnJvcjoiLCBjb3Vwb25SZXN1bHQp__*/;
      return resp.status(500).json({
        success: false,
        message:
          "Payment confirmed, but coupon usage update failed. Please contact support.",
        data: responseData,
      });
    }

    return resp.status(200).json({
      success: true,
      message: "Free order confirmed successfully",
      data: responseData,
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ29uZmlybSBGcmVlIFBheW1lbnQgRXJyb3I6IiwgZXJyb3Ip__*/;

    return resp.status(400).json({
      success: false,
      message: error.message || "Free payment confirmation failed",
    });
  } finally {
    await session.endSession();
  }
}

// ==========================================
// 3. VIEW PAYMENT BY ID
// ==========================================

export async function Viewpaymentbyid(req, resp) {
  try {
    const { id } = req.params;

    const result = await viewpaymentbyid(id);

    if (!result) {
      return resp.status(404).json({
        message: "Payment Not Found",
      });
    }

    return resp.status(200).json({
      message: "Payment Details Fetched Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 4. PAYMENT SUCCESS (DUMMY ROUTE)
// ==========================================

export async function Successpayment(req, resp) {
  try {
    const { id } = req.params;

    const payment = await payment_model.findById(id);

    if (!payment) {
      return resp.status(404).json({
        message: "Payment Not Found",
      });
    }

    if (payment.Payment_Status === "Paid") {
      return resp.status(400).json({
        message: "Payment is already processed",
      });
    }

    if (
      payment.Payment_Status !== "Pending" &&
      payment.Payment_Status !== "Failed"
    ) {
      return resp.status(400).json({
        message: "Payment cannot be processed",
      });
    }

    const order = await order_model.findById(payment.Order_ID);

    if (!order) {
      return resp.status(404).json({
        message: "Order Not Found",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return resp.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    const result = await updatepayment(id, {
      Payment_Status: "Paid",
      Payment_Date: new Date(),
      Transaction_ID: `TXN-${Date.now()}`,
    });

    order.orderStatus = "Pending";
    await order.save();

    return resp.status(200).json({
      message: "Payment Successful",
      data: result,
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiU3VjY2VzcyBQYXltZW50IEVycm9yOiIsIGVycm9yKQ==__*/;

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 5. PAYMENT FAILED
// ==========================================

export async function Failedpayment(req, resp) {
  try {
    const { id } = req.params;
    const { Failure_Reason } = req.body;

    const payment = await payment_model.findById(id);

    if (!payment) {
      return resp.status(404).json({
        message: "Payment Not Found",
      });
    }

    if (payment.Payment_Status !== "Pending") {
      return resp.status(400).json({
        message: "Payment is already processed",
      });
    }

    const result = await updatepayment(id, {
      Payment_Status: "Failed",
      Failure_Reason: Failure_Reason || "Payment Failed",
    });

    return resp.status(200).json({
      message: "Payment Failed",
      data: result,
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRmFpbGVkIFBheW1lbnQgRXJyb3I6IiwgZXJyb3Ip__*/;

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 6. VIEW USER PAYMENTS
// ==========================================

export async function Viewuserpayment(req, resp) {
  try {
    const userid = req.user.user_id;

    const result = await payment_model
      .find({
        User_ID: userid,
      })
      .populate("Order_ID");

    return resp.status(200).json({
      message: "User Payment Details Fetched Successfully",
      data: result,
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiVmlldyBVc2VyIFBheW1lbnQgRXJyb3I6IiwgZXJyb3Ip__*/;

    return resp.status(500).json({
      message: error.message,
    });
  }
}

// ==========================================
// 7. CREATE CASHFREE PAYMENT ORDER
// ==========================================

export async function create_cashfree_payment(req, resp) {
  try {
    const userid = req.user.user_id;
    const { id } = req.params;

    // Find user
    const user = await loginmodel
      .findById(userid)
      .select("username email Phone");

    if (!user) {
      return resp.status(404).json({
        message: "User not found",
      });
    }

    // Validate phone number
    let phone = String(user.Phone || "").replace(/\D/g, "");

    if (phone.length === 12 && phone.startsWith("91")) {
      phone = phone.slice(2);
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return resp.status(400).json({
        message: "Valid 10-digit phone number is not available in your profile",
      });
    }

    // Find payment
    const payment = await payment_model.findOne({
      _id: id,
      User_ID: userid,
      Payment_Status: {
        $in: ["Pending", "Failed"],
      },
    });

    if (!payment) {
      return resp.status(404).json({
        message: "Pending or Failed payment not found",
      });
    }

    // Find order
    const order = await order_model.findById(payment.Order_ID);

    if (!order) {
      return resp.status(404).json({
        message: "Order not found",
      });
    }

    if (String(order.userId) !== String(userid)) {
      return resp.status(403).json({
        message: "You are not authorized for this order",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return resp.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    // Validate amount
    const amount = Number(payment.Grand_Total);

    if (!Number.isFinite(amount) || amount <= 0) {
      return resp.status(400).json({
        message: "Invalid payment amount",
      });
    }

    // Cashfree URLs
    const webhookUrl = process.env.CASHFREE_WEBHOOK_URL;
    const returnUrl = process.env.CASHFREE_RETURN_URL;

    if (!webhookUrl) {
      return resp.status(500).json({
        message: "Cashfree webhook URL is not configured",
      });
    }

    // Generate Cashfree order ID
    const cashfreeOrderId = `SOM_${payment._id}_${Date.now()}`;

    // Cashfree request
    const request = {
      order_id: cashfreeOrderId,
      order_amount: Number(amount.toFixed(2)),
      order_currency: "INR",

      customer_details: {
        customer_id: String(userid),
        customer_phone: phone,

        ...(user.username
          ? {
              customer_name: String(user.username)
                .replace(/[^a-zA-Z0-9 ]/g, "")
                .trim()
                .slice(0, 100),
            }
          : {}),

        ...(user.email
          ? {
              customer_email: String(user.email).trim(),
            }
          : {}),
      },

      order_meta: {
        notify_url: webhookUrl,
        ...(returnUrl ? { return_url: returnUrl } : {}),
      },
    };

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlxuPT09PT09PT09PSBDQVNIRlJFRSBPUkRFUiA9PT09PT09PT09Iik=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgSUQ6IiwgcGF5bWVudC5faWQp__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIE9yZGVyIElEOiIsIGNhc2hmcmVlT3JkZXJJZCk=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkFtb3VudDoiLCBhbW91bnQp__*/;

    // Create Cashfree order
    const cashfree = getCashfreeClient();

    const response = await cashfree.PGCreateOrder(request);
    const cashfreeData = response.data;

    if (!cashfreeData?.payment_session_id) {
      throw new Error("Cashfree payment session ID not received");
    }

    // Update local payment
    const updatedPayment = await payment_model.findByIdAndUpdate(
      payment._id,
      {
        Cashfree_Order_ID: cashfreeData.order_id,
        Failure_Reason: "",
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedPayment) {
      throw new Error("Local payment record update failed");
    }

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIE9yZGVyIENyZWF0ZWQ6IiwgY2FzaGZyZWVEYXRhLm9yZGVyX2lkKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgU2Vzc2lvbiBSZWNlaXZlZDoiLCB0cnVlKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIj09PT09PT09PT0gQ0FTSEZSRUUgT1JERVIgRU5EID09PT09PT09PT1cbiIp__*/;

    return resp.status(200).json({
      message: "Cashfree Order Created Successfully",
      data: {
        payment_id: updatedPayment._id,
        cashfree_order_id: cashfreeData.order_id,
        payment_session_id: cashfreeData.payment_session_id,
        order_amount: cashfreeData.order_amount,
        order_currency: cashfreeData.order_currency,
        payment_status: updatedPayment.Payment_Status,
      },
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ2FzaGZyZWUgQ3JlYXRlIE9yZGVyIEVycm9yOiIsIGVycm9yKQ==__*/;

    return resp.status(500).json({
      message: "Cashfree order creation failed",
      error: error.response?.data || error.message,
    });
  }
}

// ==========================================
// 8. CASHFREE WEBHOOK
// ==========================================

export async function CashfreeWebhook(req, res) {
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlxuPT09PT09PT09PSBDQVNIRlJFRSBXRUJIT09LIFNUQVJUID09PT09PT09PT0iKQ==__*/;

  try {
    // Get webhook headers
    const signature = req.headers["x-webhook-signature"];
    const timestamp = req.headers["x-webhook-timestamp"];

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIldlYmhvb2sgVVJMIEhJVCIp__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlNpZ25hdHVyZSBQcmVzZW50OiIsIEJvb2xlYW4oc2lnbmF0dXJlKSk=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlRpbWVzdGFtcCBQcmVzZW50OiIsIEJvb2xlYW4odGltZXN0YW1wKSk=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJhdyBCb2R5IFByZXNlbnQ6IiwgQm9vbGVhbihyZXEucmF3Qm9keSkp__*/;

    // Validate headers and raw body
    if (!signature || !timestamp || !req.rawBody) {
      return res.status(400).json({
        success: false,
        message: "Webhook headers or raw body missing",
      });
    }

    // Verify signature
    let verifiedEvent;

    try {
      verifiedEvent = VerifyCashfreeWebhookSignature(
        signature,
        timestamp,
        req.rawBody,
      );

      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlNpZ25hdHVyZSBWZXJpZmllZCBTdWNjZXNzZnVsbHkiKQ==__*/;
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiU2lnbmF0dXJlIFZlcmlmaWNhdGlvbiBGYWlsZWQ6IiwgZXJyb3Ip__*/;

      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    // Get event object
    const event = verifiedEvent?.object;

    if (!event) {
      return res.status(400).json({
        success: false,
        message: "Verified event object missing",
      });
    }

    const cashfreeOrderId = event?.data?.order?.order_id;
    const paymentData = event?.data?.payment;

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkV2ZW50IFR5cGU6IiwgZXZlbnQudHlwZSk=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIE9yZGVyIElEOiIsIGNhc2hmcmVlT3JkZXJJZCk=__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgRGF0YToiLCBwYXltZW50RGF0YSk=__*/;

    // Validate payload
    if (!cashfreeOrderId || !paymentData) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook payload",
      });
    }

    // Ignore events other than payment success
    if (event.type !== "PAYMENT_SUCCESS_WEBHOOK") {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkV2ZW50IElnbm9yZWQ6IiwgZXZlbnQudHlwZSk=__*/;

      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    // Check payment status
    if (paymentData.payment_status !== "SUCCESS") {
      return res.status(200).json({
        success: true,
        message: "Payment is not successful",
      });
    }

    // Find local payment
    const payment = await payment_model.findOne({
      Cashfree_Order_ID: cashfreeOrderId,
    });

    if (!payment) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiTG9jYWwgUGF5bWVudCBOb3QgRm91bmQ6IiwgY2FzaGZyZWVPcmRlcklkKQ==__*/;

      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkV4cGVjdGVkIEFtb3VudDoiLCBwYXltZW50LkdyYW5kX1RvdGFsKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJlY2VpdmVkIEFtb3VudDoiLCBwYXltZW50RGF0YS5wYXltZW50X2Ftb3VudCk=__*/;

    // Verify amount in paise
    const expectedAmount = Math.round(Number(payment.Grand_Total) * 100);

    const receivedAmount = Math.round(Number(paymentData.payment_amount) * 100);

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkV4cGVjdGVkIEFtb3VudCAoUGFpc2UpOiIsIGV4cGVjdGVkQW1vdW50KQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJlY2VpdmVkIEFtb3VudCAoUGFpc2UpOiIsIHJlY2VpdmVkQW1vdW50KQ==__*/;

    if (
      !Number.isFinite(expectedAmount) ||
      !Number.isFinite(receivedAmount) ||
      expectedAmount !== receivedAmount
    ) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiUGF5bWVudCBBbW91bnQgTWlzbWF0Y2giKQ==__*/;

      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch",
      });
    }

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgQW1vdW50IE1hdGNoZWQiKQ==__*/;

    // Find related order before updating payment
    const order = await order_model.findById(payment.Order_ID);

    if (!order) {
      throw new Error("Related Order Not Found");
    }

    // Update payment only if it is not already Paid
    if (payment.Payment_Status !== "Paid") {
      const updatedPayment = await payment_model.findOneAndUpdate(
        {
          _id: payment._id,
          Payment_Status: { $ne: "Paid" },
        },
        {
          Payment_Status: "Paid",
          Payment_Date: paymentData.payment_time
            ? new Date(paymentData.payment_time)
            : new Date(),
          Failure_Reason: "",
        },
        {
          returnDocument: "after",
          runValidators: true,
        },
      );

      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgVXBkYXRlZDoiLCB1cGRhdGVkUGF5bWVudD8uX2lkKQ==__*/;

      // Another webhook may have updated it first
      if (!updatedPayment) {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgd2FzIGFscmVhZHkgdXBkYXRlZCBieSBhbm90aGVyIHdlYmhvb2siKQ==__*/;
      }
    } else {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgQWxyZWFkeSBQYWlkIC0gQ2hlY2tpbmcgUmVtYWluaW5nIFVwZGF0ZXMiKQ==__*/;
    }

    // Update order only once per webhook execution
    if (order.orderStatus !== "Cancelled") {
      if (order.orderStatus !== "Pending") {
        order.orderStatus = "Pending";
        await order.save();
      }

      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk9yZGVyIFN0YXR1czoiLCBvcmRlci5vcmRlclN0YXR1cyk=__*/;
    } else {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk9yZGVyIGlzIGFscmVhZHkgQ2FuY2VsbGVkIik=__*/;
    }

    // Update coupon usage after successful payment
    // This function must prevent duplicate usage for the same order.
    const couponResult = await UpdateCoupanUsage(payment.Order_ID);

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNvdXBvbiBVc2FnZSBSZXN1bHQ6IiwgY291cG9uUmVzdWx0KQ==__*/;

    if (couponResult?.success === false) {
      throw new Error(couponResult.message || "Coupon usage update failed");
    }

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIj09PT09PT09PT0gQ0FTSEZSRUUgV0VCSE9PSyBFTkQgPT09PT09PT09PSIp__*/;

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiPT09PT09PT09PSBDQVNIRlJFRSBXRUJIT09LIEVSUk9SID09PT09PT09PT0iKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRXJyb3IgTmFtZToiLCBlcnJvci5uYW1lKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRXJyb3IgTWVzc2FnZToiLCBlcnJvci5tZXNzYWdlKQ==__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRnVsbCBFcnJvcjoiLCBlcnJvcik=__*/;

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
      error: error.message,
    });
  }
}
