import purchase_model from "../Model/purchasemodel.js";
import product_model from "../Model/ProductModel.js";
import whole_model from "../Model/whallsellarmodel.js";
import Counter from "../Schema/Counter.js";
import mongoose from "mongoose";

export async function Createpurchaseorder(order) {
  const year = new Date().getFullYear();

  // Generate PO Number
  const counter = await Counter.findOneAndUpdate(
    { name: `PO-${year}` },
    { $inc: { seq: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  const poNumber = `PO-${year}-${String(counter.seq).padStart(4, "0")}`;

  // Check duplicate PO Number
  const existingPO = await purchase_model.findOne({
    PO_Number: poNumber,
  });

  if (existingPO) {
    const error = new Error("Purchase Order Number already exists");
    error.statusCode = 409;
    throw error;
  }

  const result = await purchase_model.create({
    ...order,
    PO_Number: poNumber,
    Total_Paid: 0,
    Remaining_Amount: order.Grand_Total,
    Payment_Status: "Unpaid",
  });

  return result;
}

export async function ViewPurchase() {
  const result = await purchase_model
    .find({
      Status: {
        $in: ["Ordered", "Partially Received", "Draft", "Received"],
      },
    })
    .populate(
      "Wholesaler_ID",
      "Wholesaler_Name Company_Name Mobile_number  Email Address Contact_person",
    ).sort({ createdAt: -1 });
  return result;
}

export async function ViewPurchaseByid(id) {
  const result = await purchase_model
    .findById(id)
    .populate(
      "Wholesaler_ID",
      "Wholesaler_Name Company_Name Mobile_number  Email Address Contact_person",
    );



  return result;
}

export async function UpdatePO(id, order) {
  const result = await purchase_model.findOneAndUpdate(
    {
      _id: id,
      Status: ["Draft", "Ordered", "Partially Received", , "Received"],
    },
    order,
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  return result;
}

export async function CancelPo(id) {
  const result = await purchase_model.findOneAndUpdate(
    {
      _id: id,
      Status: { $in: ["Draft", "Ordered"] },
    },
    {
      $set: {
        Status: "Cancelled",
      },
      $push: {
        Status_History: {
          Status: "Cancelled",
          Changed_At: new Date(),
        },
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  return result;
}

export async function ReciveOrder(id, data) {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await purchase_model.findById(id).session(session);

    if (!order) {
      throw new Error("Purchase Order not found");
    }

    // Check PO Status
    if (!["Ordered", "Partially Received"].includes(order.Status)) {
      throw new Error("Purchase Order cannot receive stock");
    }

    // Check Products Array
    if (!Array.isArray(data.Products) || data.Products.length === 0) {
      throw new Error("Please provide products");
    }

    let result;

    // Loop Through Products
    for (const item of data.Products) {
      // Find Product in Purchase Order
      const product = order.Products.find(
        (p) => p.Product_ID.toString() === item.Product_ID.toString(),
      );

      if (!product) {
        throw new Error("Product not found in Purchase Order");
      }

      // Validate Received Quantity
      if (
        !Number.isInteger(item.Received_Quantity) ||
        item.Received_Quantity < 1
      ) {
        throw new Error("Received quantity must be at least 1");
      }

      // Calculate Remaining Quantity
      const remaining = product.Quantity - product.Received_Quantity;

      if (item.Received_Quantity > remaining) {
        throw new Error("Received quantity greater than remaining quantity");
      }

      // Update Purchase Order Received Quantity
      result = await purchase_model.findOneAndUpdate(
        {
          _id: id,
          Status: { $in: ["Ordered", "Partially Received"] },
          Products: {
            $elemMatch: {
              Product_ID: item.Product_ID,
              Received_Quantity: product.Received_Quantity,
            },
          },
        },
        {
          $inc: {
            "Products.$.Received_Quantity": item.Received_Quantity,
          },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      if (!result) {
        throw new Error("Purchase Order update failed");
      }

      // Update Product Stock
      const product1 = await product_model.findByIdAndUpdate(
        item.Product_ID,
        {
          $inc: {
            stock: item.Received_Quantity,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
          session,
        },
      );

      if (!product1) {
        throw new Error("Product not found");
      }
    }

    // Calculate Purchase Order Status
    const allReceived = result.Products.every(
      (item) => item.Received_Quantity === item.Quantity,
    );

    const newStatus = allReceived ? "Received" : "Partially Received";

    // Update Status and History
    const finalResult = await purchase_model.findByIdAndUpdate(
      id,
      {
        $set: {
          Status: newStatus,
        },
        $push: {
          Status_History: {
            Status: newStatus,
            Changed_At: new Date(),
          },
        },
      },
      {
        returnDocument: "after",
        session,
      },
    );

    await session.commitTransaction();

    return finalResult;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}

export async function Updatequantity(id, data) {
  try {
    const purchase = await purchase_model.findById(id);

    if (!purchase) {
      throw new Error("Purchase Order not found");
    } else if (
      purchase.Status === "Partially Received" ||
      purchase.Status === "Received"
    ) {
      throw new Error("Purchase Order cannot be updated at this stage");
    } else if (purchase.Status === "Cancelled") {
      throw new Error("canceltion order cannot be edit");
    }

    for (const item of purchase.Products) {
      // console.log(item.Product_ID);
      // console.log(item.Product_Name);
      // console.log(item.Quantity);

      const updatedProduct = data.Products.find(
        (p) => p.Product_ID.toString() === item.Product_ID.toString(),
      );

      if (!updatedProduct) {
        throw new Error("this product doesn't found");
      } else if (updatedProduct.Quantity < 0) {
        throw new Error("negetive index doesnt approved");
      } else if (
        !Number.isInteger(Number(updatedProduct.Quantity)) ||
        Number(updatedProduct.Quantity) < 1
      ) {
        throw new Error("quantity must be 1");
      }

      const newquantity = updatedProduct.Quantity - item.Quantity;

      item.Quantity = updatedProduct.Quantity;
    }

    await purchase.save();
  } catch (error) {
    throw new Error(error.message);
  }
}
