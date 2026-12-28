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
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiTm90aWZpY2F0aW9uIEVycm9yOiIsIGVycm9yLm1lc3NhZ2Up__*/;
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
      },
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

    const [result] = await order_model.create([orderData], { session });

    const paymentData = CreatePaymentData(result, user._id);

    const [paymentResult] = await payment_model.create([paymentData], {
      session,
    });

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
      (item) => String(item.Order_ID) === String(order._id),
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
    "Confirmed",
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
    },
  );

  if (oldStatus !== status) {
    await SendNotification(
      "order",
      `Order ${result.orderNumber} status changed from ${oldStatus} to ${status}`,
      `Order ${status}`,
    );

    try {
      if (user?.email) {
        await SendOrderStatusEmail(user.email, result, user, oldStatus);
      }
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiT3JkZXIgU3RhdHVzIEVtYWlsIEVycm9yOiIsIGVycm9yLm1lc3NhZ2Up__*/;
    }
  }

  return result;
}

// 5. Get All Paid Orders (Admin)
// 5. Get All Orders (Admin)
export async function GetAllOderByadmin() {
  return await order_model
    .find({})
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

    const notAllowedStatus = ["Out for Delivery", "Delivered"];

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
          },
        );

        if (!updatedProduct) {
          throw new Error("Product not found during stock restoration");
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
      },
    );

    await session.commitTransaction();

    try {
      if (user.email) {
        await SendCancellationEmail(user.email, result, user, reason);
      }
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ2FuY2VsbGF0aW9uIEVtYWlsIEVycm9yOiIsIGVycm9yLm1lc3NhZ2Up__*/;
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

      quantityMap.set(key, (quantityMap.get(key) || 0) + quantity);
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
        },
      );

      if (!updatedProduct) {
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

    const [result] = await order_model.create([orderData], { session });

    const paymentData = CreatePaymentData(result, user._id);

    const [paymentResult] = await payment_model.create([paymentData], {
      session,
    });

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

const EDIT_ORDER_TAX_PERCENTAGE = 18;

// Common function for Add Product and Edit Order
async function UpdateUnpaidOrder(orderid, userid, products, mode) {
  const session = await mongoose.startSession();

  try {
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("Products are required");
    }

    session.startTransaction();

    const order = await order_model
      .findOne({
        _id: orderid,
        userId: userid,
      })
      .session(session);

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.orderStatus !== "Pending" || order.stockRestored) {
      throw new Error("Only pending orders can be edited");
    }

    const payment = await payment_model
      .findOne({
        Order_ID: order._id,
        User_ID: userid,
      })
      .session(session);

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.Payment_Status !== "Pending") {
      throw new Error("Only unpaid orders can be edited");
    }

    // Do not edit after Cashfree session creation
    if (payment.Cashfree_Order_ID?.trim()) {
      throw new Error(
        "Cashfree payment session already created. Order cannot be edited.",
      );
    }

    // Validate and combine duplicate product IDs
    const requestedMap = new Map();

    for (const item of products) {
      const { id, quantity } = item;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid product ID");
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid product q uantity");
      }

      const key = String(id);

      requestedMap.set(key, (requestedMap.get(key) || 0) + quantity);
    }

    // Existing order products
    const existingMap = new Map();

    for (const item of order.products) {
      const key = String(item.productId);

      existingMap.set(key, {
        quantity: item.quantity,
        price: Number(item.price),
      });
    }

    const finalMap = new Map();

    if (mode === "add") {
      for (const [id, item] of existingMap.entries()) {
        finalMap.set(id, item.quantity);
      }

      for (const [id, quantity] of requestedMap.entries()) {
        finalMap.set(id, (finalMap.get(id) || 0) + quantity);
      }
    } else {
      for (const [id, quantity] of requestedMap.entries()) {
        finalMap.set(id, quantity);
      }
    }

    let subtotal = 0;
    const updatedProducts = [];

    const allProductIds = new Set([...existingMap.keys(), ...finalMap.keys()]);

    for (const id of allProductIds) {
      const oldQuantity = existingMap.get(id)?.quantity || 0;
      const newQuantity = finalMap.get(id) || 0;

      const difference = newQuantity - oldQuantity;

      if (difference === 0) {
        continue;
      }

      if (difference > 0) {
        const stockUpdated = await product_model.findOneAndUpdate(
          {
            _id: id,
            stock: { $gte: difference },
          },
          {
            $inc: { stock: -difference },
          },
          {
            new: true,
            session,
          },
        );

        if (!stockUpdated) {
          throw new Error(`Insufficient stock for product ${id}`);
        }
      } else {
        const stockUpdated = await product_model.findByIdAndUpdate(
          id,
          {
            $inc: { stock: Math.abs(difference) },
          },
          {
            new: true,
            session,
          },
        );

        if (!stockUpdated) {
          throw new Error(`Product not found: ${id}`);
        }
      }
    }

    // Build final product details
    for (const [id, quantity] of finalMap.entries()) {
      const product = await product_model.findById(id).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      // Preserve the original price for existing products
      const oldItem = existingMap.get(id);

      const price = oldItem ? oldItem.price : Number(product.price);

      const total = price * quantity;

      subtotal += total;

      updatedProducts.push({
        productId: product._id,
        name: product.productName,
        image: product.productImage,
        price,
        quantity,
        total,
      });
    }

    // Recalculate GST and total
    const taxAmount = Number(
      ((subtotal * EDIT_ORDER_TAX_PERCENTAGE) / 100).toFixed(2),
    );

    const originalGrandTotal = Number((subtotal + taxAmount).toFixed(2));

    // Preserve existing discount, if any
    const discountAmount = Number(order.discountAmount || 0);

    if (discountAmount > originalGrandTotal) {
      throw new Error("Invalid order discount");
    }

    const grandTotal = Number((originalGrandTotal - discountAmount).toFixed(2));

    // Update existing order
    order.products = updatedProducts;
    order.subtotal = subtotal;
    order.taxAmount = taxAmount;
    order.originalGrandTotal = originalGrandTotal;
    order.grandTotal = grandTotal;

    order.statusHistory.push({
      status: "Pending",
      updatedBy: userid,
      note:
        mode === "add"
          ? "Products added to existing unpaid order"
          : "Existing unpaid order edited",
    });

    await order.save({ session });

    // Update existing payment document (do not create another)
    payment.Amount = grandTotal;
    payment.Subtotal = subtotal;
    payment.Tax = EDIT_ORDER_TAX_PERCENTAGE;
    payment.Tax_Amount = taxAmount;
    payment.Grand_Total = grandTotal;

    await payment.save({ session });

    await session.commitTransaction();

    return {
      order,
      payment,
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


export async function AddProductToOrder(orderid, userid, products) {
  return await UpdateUnpaidOrder(orderid, userid, products, "add");
}


export async function EditUnpaidOrder(orderid, userid, products) {
  return await UpdateUnpaidOrder(orderid, userid, products, "edit");
}
