import purchase_model from "../Model/purchasemodel.js";
import product_model from "../Model/ProductModel.js";
import whole_model from "../Model/whallsellarmodel.js";
import warehouse_model from "../Model/War.js";
import Counter from "../Schema/Counter.js";
import mongoose from "mongoose";
import stock_model from "../Schema/warehousebystock.js";
// 1. CREATE PURCHASE ORDER
export async function Createpurchaseorder(order) {
  // Check Warehouse ID
  if (!order.Warehouse_ID) {
    throw new Error("Please select warehouse");
  }

  // Check Warehouse
  const warehouse = await warehouse_model.findById(order.Warehouse_ID);

  if (!warehouse) {
    throw new Error("Warehouse not found");
  }

  if (warehouse.status !== "Active") {
    throw new Error("Selected warehouse is inactive");
  }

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

// 2. VIEW ALL PURCHASE ORDERS
export async function ViewPurchase() {
  const result = await purchase_model
    .find({
      Status: {
        $in: ["Ordered", "Partially Received", "Draft", "Received"],
      },
    })
    .populate(
      "Wholesaler_ID",
      "Wholesaler_Name Company_Name Mobile_number Email Address Contact_person",
    )
    .populate("Warehouse_ID", "warehouseName warehouseCode city state status")
    .sort({ createdAt: -1 });

  return result;
}

// 3. VIEW PURCHASE ORDER BY ID
export async function ViewPurchaseByid(id) {
  const result = await purchase_model
    .findById(id)
    .populate(
      "Wholesaler_ID",
      "Wholesaler_Name Company_Name Mobile_number Email Address Contact_person",
    )
    .populate(
      "Warehouse_ID",
      "warehouseName warehouseCode address city state pincode contactPerson contactNumber status",
    );

  return result;
}

// 4. UPDATE PURCHASE ORDER
export async function UpdatePO(id, order) {
  // Validate warehouse if supplied
  if (order.Warehouse_ID) {
    const warehouse = await warehouse_model.findById(order.Warehouse_ID);

    if (!warehouse) {
      throw new Error("Warehouse not found");
    }

    if (warehouse.status !== "Active") {
      throw new Error("Selected warehouse is inactive");
    }
  }

  const result = await purchase_model.findOneAndUpdate(
    {
      _id: id,
      Status: {
        $in: ["Draft", "Ordered"],
      },
    },
    order,
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!result) {
    throw new Error("Purchase Order not found or cannot be updated");
  }

  return result;
}

// 5. CANCEL PURCHASE ORDER
export async function CancelPo(id) {
  const result = await purchase_model.findOneAndUpdate(
    {
      _id: id,
      Status: {
        $in: ["Draft", "Ordered"],
      },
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

// 6. RECEIVE PURCHASE ORDER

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

    // Check Warehouse
    if (!order.Warehouse_ID) {
      throw new Error("Warehouse not assigned to this Purchase Order");
    }

    const warehouse = await warehouse_model
      .findById(order.Warehouse_ID)
      .session(session);

    if (!warehouse) {
      throw new Error("Warehouse not found");
    }

    if (warehouse.status !== "Active") {
      throw new Error("Warehouse is inactive");
    }

    // Check Products Array
    if (!Array.isArray(data.Products) || data.Products.length === 0) {
      throw new Error("Please provide products");
    }

    // Prevent duplicate product entries in one request
    const productIds = data.Products.map((item) => String(item.Product_ID));

    if (new Set(productIds).size !== productIds.length) {
      throw new Error("Duplicate products are not allowed");
    }

    let result;

    for (const item of data.Products) {
      // Find product in Purchase Order
      const product = order.Products.find(
        (p) => p.Product_ID.toString() === item.Product_ID.toString(),
      );

      if (!product) {
        throw new Error("Product not found in Purchase Order");
      }

      if (
        !Number.isInteger(item.Received_Quantity) ||
        item.Received_Quantity < 1
      ) {
        throw new Error("Received quantity must be at least 1");
      }

      // Check Remaining Quantity
      const remaining = product.Quantity - product.Received_Quantity;

      if (item.Received_Quantity > remaining) {
        throw new Error("Received quantity greater than remaining quantity");
      }

      // 1. Update Purchase Order Received Quantity
      result = await purchase_model.findOneAndUpdate(
        {
          _id: id,
          Status: {
            $in: ["Ordered", "Partially Received"],
          },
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

      // 2. Update Warehouse-wise Stock
      const warehouseStock = await stock_model.findOneAndUpdate(
        {
          Warehouse_ID: order.Warehouse_ID,
          Product_ID: item.Product_ID,
        },
        {
          $inc: {
            Quantity: item.Received_Quantity,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
          session,
        },
      );

      if (!warehouseStock) {
        throw new Error("Warehouse stock update failed");
      }

      // 3. Update Total Product Stock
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

    // 4. Check All Products Received
    const allReceived = result.Products.every(
      (item) => item.Received_Quantity === item.Quantity,
    );

    const newStatus = allReceived ? "Received" : "Partially Received";

    // 5. Update Purchase Order Status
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

// 7. UPDATE PURCHASE QUANTITY
export async function Updatequantity(id, data) {
  try {
    const purchase = await purchase_model.findById(id);

    if (!purchase) {
      throw new Error("Purchase Order not found");
    }

    if (
      purchase.Status === "Partially Received" ||
      purchase.Status === "Received"
    ) {
      throw new Error("Purchase Order cannot be updated at this stage");
    }

    if (purchase.Status === "Cancelled") {
      throw new Error("Cancelled order cannot be edited");
    }

    for (const item of purchase.Products) {
      const updatedProduct = data.Products.find(
        (p) => p.Product_ID.toString() === item.Product_ID.toString(),
      );

      if (!updatedProduct) {
        throw new Error("This product doesn't exist");
      }

      if (
        !Number.isInteger(Number(updatedProduct.Quantity)) ||
        Number(updatedProduct.Quantity) < 1
      ) {
        throw new Error("Quantity must be at least 1");
      }

      item.Quantity = updatedProduct.Quantity;
    }

    await purchase.save();

    return purchase;
  } catch (error) {
    throw new Error(error.message);
  }
}
