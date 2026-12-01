import {
  createpayment,
  updatepayment,
  viewallpayment,
  viewpaymentbyid,
} from "../Model_API/paymentapi.js";

import payment_model from "../Model/payment.js";
import order_model from "../Model/OrdersModel.js";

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
