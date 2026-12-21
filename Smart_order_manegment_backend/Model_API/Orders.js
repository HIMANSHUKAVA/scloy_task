
import mongoose from "mongoose";

import order_model from "../Model/OrdersModel.js";
import product_model from "../Model/ProductModel.js";
import loginmodel from "../Model/LoginModel.js";
import payment_model from "../Model/payment.js";

import { generetnotification } from "../Model_API/notificationapi.js";

import {
  SendCancellationEmail,
  SendOrderStatusEmail,
} from "../Mail/MailAPI.js";

const TAX_PERCENTAGE = 18;

async function SendNotification(type, message, title) {
  try {
    await generetnotification(type, message, title);
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
}

// Common payment data
function CreatePaymentData(order, userId) {
  return {
    Order_ID: order._id,
    User_ID: userId,
    Order_Number: order.orderNumber,
    Amount: order.grandTotal,
    Subtotal: order.subtotal,
    Tax: TAX_PERCENTAGE,
    Tax_Amount: order.taxAmount,
    Grand_Total: order.grandTotal,
    Payment_Method: "UPI",
    Payment_Status: "Pending",
  };
}

// Common order number
function GenerateOrderNumber() {
  return `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

// 1. Create Single Product Order
export async function createorder(data, userId) {
  const { id, quantity, taxAmount = 0 } = data;

  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error("Invalid product ID");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Invalid quantity");
    }

    const calculatedTax = Number(taxAmount);

    if (!Number.isFinite(calculatedTax) || calculatedTax < 0) {
      throw new Error("Invalid tax amount");
    }

    session.startTransaction();

    const user = await loginmodel.findById(userId).session(session);

    if (!user) {
      throw new Error("User not found");
    }

    const product = await product_model.findById(id).session(session);

    if (!product) {
      throw new Error("Product not found");
    }

    // Atomic stock deduction
    const updatedProduct = await product_model.findOneAndUpdate(
      {
        _id: id,
        stock: { $gte: quantity },
      },
      {
        $inc: { stock: -quantity },
      },
      {
        new: true,
        session,
      }
    );

    if (!updatedProduct) {
      throw new Error("Stock is not available");
    }

    const subtotal = Number(product.price) * quantity;
    const grandTotal = subtotal + calculatedTax;

    const orderData = {
      orderNumber: GenerateOrderNumber(),
      userId: user._id,

      products: [
        {
          productId: product._id,
          name: product.productName,
          price: product.price,
          image: product.productImage,
          quantity,
          total: subtotal,
        },
      ],

      subtotal,
      taxAmount: calculatedTax,
      originalGrandTotal: grandTotal,
      discountAmount: 0,
      couponCode: null,
      grandTotal,

      orderStatus: "Pending",

      statusHistory: [
        {
          status: "Pending",
          updatedBy: user._id,
          note: "Order created, waiting for payment",
        },
      ],
    };

    const [result] = await order_model.create(
      [orderData],
      { session }
    );

    const paymentData = CreatePaymentData(result, user._id);

    const [paymentResult] = await payment_model.create(
      [paymentData],
      { session }
    );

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

// 2. Get My Orders
export async function getmyorders(userid) {
  const orders = await order_model
    .find({ userId: userid })
    .sort({ createdAt: -1 });

  const payments = await payment_model.find({
    User_ID: userid,
  });

  return orders.map((order) => {
    const payment = payments.find(
      (item) =>
        String(item.Order_ID) === String(order._id)
    );

    return {
      ...order.toObject(),
      payment: payment || null,
    };
  });
}

// 3. Get Single Order
export async function GstSingleOrder(orderid, userid) {
  const result = await order_model.findOne({
    _id: orderid,
    userId: userid,
  });

  if (!result) {
    throw new Error("Order not found");
  }

  const paymentdetails = await payment_model.findOne({
    Order_ID: orderid,
    User_ID: userid,
  });

  if (!paymentdetails) {
    throw new Error("Payment not found");
  }

  return {
    order: result,
    payment: paymentdetails,
  };
}

// 4. Update Order Status (Admin)
export async function updateorderstatus(orderid, status, adminId) {
  const allowedStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status");
  }

  const oldOrder = await order_model.findById(orderid);

  if (!oldOrder) {
    throw new Error("Order not found");
  }

  const oldStatus = oldOrder.orderStatus;

  if (oldStatus === "Cancelled" || oldStatus === "Delivered") {
    throw new Error("This order status cannot be changed");
  }

  const user = await loginmodel.findById(oldOrder.userId);

  const result = await order_model.findByIdAndUpdate(
    orderid,
    {
      $set: {
        orderStatus: status,
      },
      $push: {
        statusHistory: {
          status,
          updatedBy: adminId,
          note: `Order status updated to ${status}`,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (oldStatus !== status) {
    await SendNotification(
      "order",
      `Order ${result.orderNumber} status changed from ${oldStatus} to ${status}`,
      `Order ${status}`
    );

    try {
      if (user?.email) {
        await SendOrderStatusEmail(
          user.email,
          result,
          user,
          oldStatus
        );
      }
    } catch (error) {
      console.error("Order Status Email Error:", error.message);
    }
  }

  return result;
}

// 5. Get All Paid Orders (Admin)
export async function GetAllOderByadmin() {
  const paidPayments = await payment_model
    .find({
      Payment_Status: "Paid",
    })
    .select("Order_ID");

  const orderIds = paidPayments.map((item) => item.Order_ID);

  return await order_model
    .find({
      _id: { $in: orderIds },
    })
    .populate("userId", "username")
    .sort({ createdAt: -1 });
}

// 6. Cancel Order
export async function CancelRequest(userid, orderid, reason) {
  const session = await mongoose.startSession();

  try {
    if (!reason || !String(reason).trim()) {
      throw new Error("Cancellation reason is required");
    }

    session.startTransaction();

    const user = await loginmodel.findById(userid).session(session);

    if (!user) {
      throw new Error("User not found");
    }

    const order = await order_model
      .findOne({
        _id: orderid,
        userId: userid,
      })
      .session(session);

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.orderStatus === "Cancelled") {
      throw new Error("Order is already cancelled");
    }

    const notAllowedStatus = [
      "Out for Delivery",
      "Delivered",
    ];

    if (notAllowedStatus.includes(order.orderStatus)) {
      throw new Error("This order cannot be cancelled");
    }

    // Restore stock only once
    if (!order.stockRestored) {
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
            new: true,
          }
        );

        if (!updatedProduct) {
          throw new Error(
            "Product not found during stock restoration"
          );
        }
      }
    }

    const result = await order_model.findByIdAndUpdate(
      orderid,
      {
        $set: {
          orderStatus: "Cancelled",
          cancellation: {
            requested: true,
            reason: String(reason).trim(),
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
        new: true,
        runValidators: true,
        session,
      }
    );

    await session.commitTransaction();

    try {
      if (user.email) {
        await SendCancellationEmail(
          user.email,
          result,
          user,
          reason
        );
      }
    } catch (error) {
      console.error("Cancellation Email Error:", error.message);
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

// 7. Create Cart Order
export async function HandlCartapi(data, userid) {
  const { products, taxAmount = 0 } = data;

  const session = await mongoose.startSession();

  try {
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("Cart is empty");
    }

    const calculatedTax = Number(taxAmount);

    if (!Number.isFinite(calculatedTax) || calculatedTax < 0) {
      throw new Error("Invalid tax amount");
    }

    session.startTransaction();

    const user = await loginmodel.findById(userid).session(session);

    if (!user) {
      throw new Error("User not found");
    }

    // Combine duplicate product IDs
    const quantityMap = new Map();

    for (const item of products) {
      const { id, quantity } = item;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid product ID");
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid quantity");
      }

      const key = String(id);

      quantityMap.set(
        key,
        (quantityMap.get(key) || 0) + quantity
      );
    }

    let subtotal = 0;
    const orderProducts = [];

    for (const [id, quantity] of quantityMap.entries()) {
      const product = await product_model.findById(id).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      // Atomic stock deduction
      const updatedProduct = await product_model.findOneAndUpdate(
        {
          _id: id,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedProduct) {
        throw new Error(
          `Insufficient stock for ${product.productName}`
        );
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
    }

    const grandTotal = subtotal + calculatedTax;

    const orderData = {
      orderNumber: GenerateOrderNumber(),
      userId: user._id,
      products: orderProducts,

      subtotal,
      taxAmount: calculatedTax,
      originalGrandTotal: grandTotal,
      discountAmount: 0,
      couponCode: null,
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

    const [result] = await order_model.create(
      [orderData],
      { session }
    );

    const paymentData = CreatePaymentData(result, user._id);

    const [paymentResult] = await payment_model.create(
      [paymentData],
      { session }
    );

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

// 8. Get Single Order (Admin)
export async function GetSingleOrderAdmin(orderid) {
  const result = await order_model.findById(orderid);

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
