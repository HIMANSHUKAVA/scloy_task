import mongoose from "mongoose";
import order_model from "../Model/OrdersModel.js";
import product_model from "../Model/ProductModel.js";
import loginmodel from "../Model/LoginModel.js";
import { io } from "../app.js";
import { createpayment } from "./paymentapi.js";
import payment_model from "../Model/payment.js";
import { generetnotification } from "../Model_API/notificationapi.js";
import {
  SendCancellationEmail,
  SendOrderEmail,
  SendOrderStatusEmail,
  SendLowStockEmail,
} from "../Mail/MailAPI.js";
import { GenretInvoice } from "./Invoice.js";
import Counter from "../Schema/Counter.js";

async function SendNotification(type, message, title) {
  try {
    await generetnotification(type, message, title);
  } catch (error) {
    // console.log("Notification failed:", error.message);
  }
}

export async function createorder(data, userId) {
  const { id, quantity, taxAmount = 0 } = data;

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const user = await loginmodel.findById(userId).session(session);

    if (!user) {
      throw new Error("User not found");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Invalid quantity");
    }

    const product = await product_model.findById(id).session(session);

    if (!product) {
      throw new Error("Product not found");
    }

    if (product.stock < quantity) {
      throw new Error("Stock is not available");
    }

    const total_price = product.price * quantity;

    const orderNumber = `ORD-${Date.now()}`;

    // Frontend se calculated tax amount receive ho raha hai
    const calculatedTax = Number(taxAmount) || 0;

    const grandTotal = total_price + calculatedTax;

    const orderData = {
      orderNumber,
      userId,

      products: [
        {
          productId: product._id,
          name: product.productName,
          price: product.price,
          image: product.productImage,
          quantity,
          total: total_price,
        },
      ],

      subtotal: total_price,
      taxAmount: calculatedTax,
      grandTotal,

      orderStatus: "Pending",

      statusHistory: [
        {
          status: "Pending",
          updatedBy: userId,
          note: "Order created, waiting for payment",
        },
      ],
    };

    const [result] = await order_model.create([orderData], { session });

    // Decrease product stock
    product.stock -= quantity;
    await product.save({ session });

    const payment = {
      Order_ID: result._id,
      User_ID: result.userId,
      Order_Number: result.orderNumber,
      Amount: result.grandTotal,
      Subtotal: result.subtotal,
      Tax: 18,
      Tax_Amount: result.taxAmount,
      Grand_Total: result.grandTotal,
      Payment_Method: "UPI",
      Payment_Status: "Pending",
    };

    const paymentResult = await payment_model.create([payment], { session });
    await session.commitTransaction();

    return {
      order: result,
      payment: paymentResult,
    };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function getmyorders(userid) {
  const orders = await order_model
    .find({ userId: userid })
    .sort({ createdAt: -1 });

  const payments = await payment_model.find({
    User_ID: userid,
  });

  const result = orders.map((order) => {
    const payment = payments.find(
      (p) => p.Order_ID.toString() === order._id.toString(),
    );

    return {
      ...order.toObject(),
      payment: payment || null,
    };
  });

  return result;
}
export async function GstSingleOrder(orderid, userid) {
  const result = await order_model.findOne({
    _id: orderid,
    userId: userid,
  });

  const paymentdetails = await payment_model.findOne({
    Order_ID: orderid,
  });

  if (!result) {
    throw new Error("Order not found");
  } else if (!paymentdetails) {
    throw new Error("payment no found");
  }
  return {
    order: result,
    payment: paymentdetails,
  };
}

export async function updateorderstatus(orderid, status, adminId) {
  const oldOrder = await order_model.findById(orderid);

  if (!oldOrder) {
    throw new Error("Order not found");
  }

  const oldStatus = oldOrder.orderStatus;
  const user = await loginmodel.findById(oldOrder.userId);

  const result = await order_model.findByIdAndUpdate(
    orderid,
    {
      $set: {
        orderStatus: status,
      },
      $push: {
        statusHistory: {
          status: status,
          updatedBy: adminId,
          note: `Order status updated to ${status}`,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  // Notification only when status changes
  if (oldStatus !== status) {
    await SendNotification(
      "order",
      `Order ${result.orderNumber} status changed from ${oldStatus} to ${status}`,
      `Order ${status}`,
    );
  }

  try {
    await SendOrderStatusEmail(user.email, result, user, oldStatus);

    // console.log("email sended");
  } catch (error) {
    // console.log("Order Email Error:", error.message);
  }

  return result;
}

export async function GetAllOderByadmin() {
  try {
    const paidPayments = await payment_model
      .find({
        Payment_Status: "Paid",
      })
      .select("Order_ID");

    const orderIds = paidPayments.map((item) => item.Order_ID);

    const result = await order_model
      .find({
        _id: { $in: orderIds },
      })
      .populate("userId", "username")
      .sort({ createdAt: -1 });

    return result;
  } catch (error) {
    // console.log("GetAllOderByadmin Error:", error);
    throw error;
  }
}
export async function CancelRequest(userid, orderid, reason) {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const user = await loginmodel.findById(userid);

    if (!user) {
      throw new Error("User not found");
    }

    // Step 1: Check order
    const order = await order_model
      .findOne({
        _id: orderid,
        userId: userid,
      })
      .session(session);

    if (!order) {
      throw new Error("Order not found");
    }

    // Step 2: Check cancellation reason
    if (!reason || !reason.trim()) {
      throw new Error("Cancellation reason is required");
    }

    // Step 3: Check order status
    const notAllowedStatus = ["Out for Delivery", "Delivered"];

    if (notAllowedStatus.includes(order.orderStatus)) {
      throw new Error("This order cannot be cancelled");
    }

    // Step 4: Restore product stock
    for (const item of order.products) {
      const updatedProduct = await product_model.findByIdAndUpdate(
        item.productId,
        {
          $inc: {
            stock: item.quantity,
          },
        },
        {
          session,
          returnDocument: "after",
        },
      );

      if (!updatedProduct) {
        throw new Error("Product not found during stock restoration");
      }
    }

    // Step 5: Update order status
    const result = await order_model.findByIdAndUpdate(
      orderid,
      {
        $set: {
          orderStatus: "Cancelled",
          cancellation: {
            requested: true,
            reason: reason.trim(),
            status: "Cancelled",
            requestedAt: new Date(),
          },
          stockRestored: true,
        },
        $push: {
          statusHistory: {
            status: "Cancelled",
            updatedBy: userid,
            note: "Order cancelled by customer",
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        session,
      },
    );

    // Step 6: Commit transaction
    await session.commitTransaction();

    // Step 7: Send cancellation email
    try {
      await SendCancellationEmail(user.email, result, user, reason);

      // console.log("Cancellation Email Sent");
    } catch (error) {
      // console.log("Order Email Error:", error.message);
    }

    return result;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function HandlCartapi(data, userid) {
  const { products, taxAmount = 0 } = data;

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Find User
    const user = await loginmodel.findById(userid).session(session);

    if (!user) {
      throw new Error("User not found");
    }

    // Validate Cart
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("Cart is empty");
    }

    let subtotal = 0;
    const orderProducts = [];

    // Loop through Cart Products
    for (const item of products) {
      const { id, quantity } = item;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid product ID");
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid quantity");
      }

      // Find Product
      const product = await product_model.findById(id).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for ${product.productName}`);
      }

      const total = Number(product.price) * quantity;

      subtotal += total;

      orderProducts.push({
        productId: product._id,
        name: product.productName,
        price: product.price,
        image: product.productImage,
        quantity,
        total,
      });

      // Decrease Stock
      product.stock -= quantity;

      await product.save({ session });
    }

    // Calculate Tax
    const calculatedTax = Number(taxAmount);

    if (!Number.isFinite(calculatedTax) || calculatedTax < 0) {
      throw new Error("Invalid tax amount");
    }

    const grandTotal = subtotal + calculatedTax;

    const orderNumber = `ORD-${Date.now()}`;

    // Create Order
    const orderData = {
      orderNumber,
      userId: user._id,
      products: orderProducts,
      subtotal,
      taxAmount: calculatedTax,
      grandTotal,
      orderStatus: "Pending",

      statusHistory: [
        {
          status: "Pending",
          updatedBy: user._id,
          note: "Cart order created, waiting for payment",
        },
      ],
    };

    const [result] = await order_model.create([orderData], { session });

    // Create Pending Payment
    const paymentData = {
      Order_ID: result._id,
      User_ID: user._id,
      Order_Number: result.orderNumber,
      Amount: result.grandTotal,
      Subtotal: result.subtotal,
      Tax: 18,
      Tax_Amount: result.taxAmount,
      Grand_Total: result.grandTotal,
      Payment_Method: "UPI",
      Payment_Status: "Pending",
    };

    const [paymentResult] = await payment_model.create([paymentData], {
      session,
    });

    // Commit Transaction
    await session.commitTransaction();

    return {
      order: result,
      payment: paymentResult,
    };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function GetSingleOrderAdmin(orderid) {
  const result = await order_model.findOne({
    _id: orderid,
  });

  if (!result) {
    throw new Error("Order not found");
  }

  const paymentdetails = await payment_model.findOne({
    Order_ID: orderid,
  });

  if (!paymentdetails) {
    throw new Error("Payment not found");
  }

  return {
    order: result,
    payment: paymentdetails,
  };
}
