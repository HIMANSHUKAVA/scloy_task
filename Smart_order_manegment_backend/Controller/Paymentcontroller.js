import {
  createpayment,
  updatepayment,
  viewallpayment,
  viewpaymentbyid,
} from "../Model_API/paymentapi.js";

import payment_model from "../Model/payment.js";
import order_model from "../Model/OrdersModel.js";
import { getCashfreeClient } from "../config/cashfree.js";

// 1. Create Payment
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

    // Check order ownership
    if (String(order.userId) !== String(userid)) {
      return resp.status(403).json({
        message: "You are not authorized for this order",
      });
    }

    // Check existing payment
    const existingPayment = await payment_model.findOne({
      Order_ID: Order_ID,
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
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// 2. View All Payments (Admin)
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

// 3. View Payment By ID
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

// 4. Payment Success
export async function Successpayment(req, resp) {
  try {
    const { id } = req.params;

    const payment = await payment_model.findById(id);

    if (!payment) {
      return resp.status(404).json({
        message: "Payment Not Found",
      });
    }

    // Already paid payment cannot be processed again
    if (payment.Payment_Status === "Paid") {
      return resp.status(400).json({
        message: "Payment is already processed",
      });
    }

    // Only Pending and Failed payments are allowed
    if (
      payment.Payment_Status !== "Pending" &&
      payment.Payment_Status !== "Failed"
    ) {
      return resp.status(400).json({
        message: "Payment cannot be processed",
      });
    }

    // Find order
    const order = await order_model.findById(payment.Order_ID);

    if (!order) {
      return resp.status(404).json({
        message: "Order Not Found",
      });
    }

    // Cancelled order cannot be paid
    if (order.orderStatus === "Cancelled") {
      return resp.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    // Update payment as Paid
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
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// 5. Payment Failed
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
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// 6. View User Payments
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
    return resp.status(500).json({
      message: error.message,
    });
  }
}

export async function create_cashfree_payment(req, resp) {
  try {
    const userid = req.user.user_id;
    const { id } = req.params;

    // Customer details from frontend
    const { customer_phone, customer_name, customer_email } = req.body;

    // 1. Validate phone number
    let phone = String(customer_phone || "").replace(/\D/g, "");

    // Normalize Indian country code if supplied
    if (phone.length === 12 && phone.startsWith("91")) {
      phone = phone.slice(2);
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return resp.status(400).json({
        message: "Valid 10-digit customer phone number is required",
      });
    }

    // 2. Find payment belonging to logged-in user
    const payment = await payment_model.findOne({
      _id: id,
      User_ID: userid,
      Payment_Status: { $in: ["Pending", "Failed"] },
    });

    if (!payment) {
      return resp.status(404).json({
        message: "Pending or Failed payment not found",
      });
    }

    // 3. Find related order
    const order = await order_model.findById(payment.Order_ID);

    if (!order) {
      return resp.status(404).json({
        message: "Order not found",
      });
    }

    // 4. Check order ownership
    if (String(order.userId) !== String(userid)) {
      return resp.status(403).json({
        message: "You are not authorized for this order",
      });
    }

    // 5. Cancelled order cannot be paid
    if (order.orderStatus === "Cancelled") {
      return resp.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    // 6. Take amount from database, never from frontend
    const amount = Number(payment.Grand_Total);

    if (!Number.isFinite(amount) || amount <= 0) {
      return resp.status(400).json({
        message: "Invalid payment amount",
      });
    }

    // 7. Validate webhook configuration
    const webhookUrl = process.env.CASHFREE_WEBHOOK_URL;
    const returnUrl = process.env.CASHFREE_RETURN_URL;

    if (!webhookUrl) {
      return resp.status(500).json({
        message: "Cashfree webhook URL is not configured",
      });
    }

    // 8. Generate unique Cashfree order ID
    const cashfreeOrderId = `SOM_${payment._id}_${Date.now()}`;

    // 9. Prepare Cashfree request
    const request = {
      order_id: cashfreeOrderId,
      order_amount: Number(amount.toFixed(2)),
      order_currency: "INR",

      customer_details: {
        customer_id: String(userid),
        customer_phone: phone,
        ...(customer_name
          ? {
              customer_name: String(customer_name)
                .replace(/[^a-zA-Z0-9 ]/g, "")
                .trim()
                .slice(0, 100),
            }
          : {}),
        ...(customer_email
          ? { customer_email: String(customer_email).trim() }
          : {}),
      },

      order_meta: {
        notify_url: webhookUrl,
        ...(returnUrl ? { return_url: returnUrl } : {}),
      },
    };

    // 10. Create Cashfree order
    const cashfree = getCashfreeClient();
    const response = await cashfree.PGCreateOrder(request);

    // console.log("Cashfree Order Response:", response.data);

    const cashfreeData = response.data;

    if (!cashfreeData?.payment_session_id) {
      return resp.status(502).json({
        message: "Cashfree did not return a payment session",
      });
    }

    // 11. Save Cashfree Order ID in existing payment record
    const updatedPayment = await payment_model.findByIdAndUpdate(
      payment._id,
      {
        Cashfree_Order_ID: cashfreeData.order_id,
        Failure_Reason: "",
      },
      {
        new: true,
        runValidators: true,
      },
    );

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
    console.error(
      "Cashfree Create Order Error:",
      error.response?.data || error,
    );

    return resp.status(500).json({
      message: "Cashfree order creation failed",
      error: error.response?.data || error.message,
    });
  }
}

export async function CashfreeWebhook(req, resp) {
  try {
    // console.log("🔥 CASHFREE WEBHOOK RECEIVED");
    // console.log("Headers:", req.headers);
    // console.log("Raw Body:", req.rawBody);
    // 1. Get Cashfree webhook headers
    const signature = req.headers["x-webhook-signature"];
    const timestamp = req.headers["x-webhook-timestamp"];

    if (!signature || !timestamp || !req.rawBody) {
      return resp.status(400).json({
        message: "Webhook headers or raw body missing",
      });
    }

    // 2. Verify webhook signature
    const cashfree = getCashfreeClient();

    try {
      await cashfree.PGVerifyWebhookSignature(
        signature,
        req.rawBody,
        timestamp,
      );
    } catch (error) {
      console.error("Invalid Cashfree Webhook Signature:", error.message);

      return resp.status(401).json({
        message: "Invalid webhook signature",
      });
    }

    // 3. Read verified event payload
    const event = req.body;
    const eventType = event?.type;
    const data = event?.data || {};

    const cashfreeOrderId = data?.order?.order_id || data?.order_id;

    const paymentData = data?.payment || {};

    if (!cashfreeOrderId) {
      return resp.status(400).json({
        message: "Cashfree Order ID missing in webhook",
      });
    }

    // 4. Find our existing payment using Cashfree Order ID
    const payment = await payment_model.findOne({
      Cashfree_Order_ID: cashfreeOrderId,
    });

    if (!payment) {
      console.error("Payment not found for:", cashfreeOrderId);

      return resp.status(404).json({
        message: "Payment record not found",
      });
    }

    // 5. Prevent duplicate webhook processing
    if (payment.Payment_Status === "Paid") {
      return resp.status(200).json({
        message: "Payment already processed",
      });
    }

    const paymentStatus = String(
      paymentData.payment_status || "",
    ).toUpperCase();

    // 6. Verify the transaction amount
    const notifiedAmount = Number(
      paymentData.payment_amount ?? data?.order?.order_amount,
    );

    if (
      !Number.isFinite(notifiedAmount) ||
      Math.abs(notifiedAmount - Number(payment.Grand_Total)) > 0.01
    ) {
      console.error("Cashfree amount mismatch:", {
        received: notifiedAmount,
        expected: payment.Grand_Total,
      });

      return resp.status(400).json({
        message: "Payment amount mismatch",
      });
    }

    // 7. Map Cashfree payment method to our schema enum
    const paymentGroup = String(paymentData.payment_group || "").toLowerCase();

    let paymentMethod;

    if (paymentGroup.includes("upi")) {
      paymentMethod = "UPI";
    } else if (paymentGroup.includes("card")) {
      paymentMethod = "Card";
    } else if (paymentGroup.includes("netbanking")) {
      paymentMethod = "Net Banking";
    }

    // 8. Handle successful payment
    if (
      eventType === "PAYMENT_SUCCESS_WEBHOOK" &&
      paymentStatus === "SUCCESS"
    ) {
      const transactionId = paymentData.cf_payment_id;

      if (!transactionId) {
        return resp.status(400).json({
          message: "Cashfree transaction ID missing",
        });
      }

      const updatedPayment = await updatepayment(payment._id, {
        Payment_Status: "Paid",
        Payment_Date: new Date(
          paymentData.payment_completion_time || Date.now(),
        ),
        Transaction_ID: String(transactionId),
        ...(paymentMethod ? { Payment_Method: paymentMethod } : {}),
        Failure_Reason: "",
      });

      // Update order status, unless the order was cancelled
      const order = await order_model.findById(payment.Order_ID);

      if (order && order.orderStatus !== "Cancelled") {
        order.orderStatus = "Pending";
        await order.save();
      }

      // console.log("Cashfree Payment Successful:", transactionId);

      return resp.status(200).json({
        message: "Payment successfully verified and updated",
        payment: updatedPayment,
      });
    }

    // 9. Handle failed or user-dropped payment
    const isFailed =
      paymentStatus === "FAILED" ||
      paymentStatus === "USER_DROPPED" ||
      eventType === "PAYMENT_FAILED_WEBHOOK" ||
      eventType === "PAYMENT_USER_DROPPED_WEBHOOK";

    if (isFailed) {
      if (payment.Payment_Status === "Failed") {
        return resp.status(200).json({
          message: "Failed payment already processed",
        });
      }

      const updatedPayment = await updatepayment(payment._id, {
        Payment_Status: "Failed",
        Failure_Reason:
          paymentData.payment_message ||
          paymentStatus ||
          eventType ||
          "Payment Failed",
      });

      // console.log("Cashfree Payment Failed:", cashfreeOrderId);

      return resp.status(200).json({
        message: "Payment failure updated",
        payment: updatedPayment,
      });
    }

    // 10. Ignore other webhook event types
    return resp.status(200).json({
      message: "Webhook received but no payment status change required",
      eventType,
    });
  } catch (error) {
    console.error("Cashfree Webhook Error:", error);

    return resp.status(500).json({
      message: "Webhook processing failed",
    });
  }
}
