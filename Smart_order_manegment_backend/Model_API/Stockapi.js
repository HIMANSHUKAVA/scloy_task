
import mongoose from "mongoose";

import stock_model from "../Schema/warehousebystock.js";
import product_model from "../Model/ProductModel.js";
import warehouse from "../Model/War.js";

// ================= ADD WAREHOUSE STOCK =================

export async function Addstock(stock) {
  const { Warehouse_ID, Product_ID, Quantity } = stock;

  if (!Warehouse_ID || !Product_ID) {
    throw new Error("Warehouse and Product are required");
  }

  if (!mongoose.Types.ObjectId.isValid(Warehouse_ID)) {
    throw new Error("Invalid Warehouse ID");
  }

  if (!mongoose.Types.ObjectId.isValid(Product_ID)) {
    throw new Error("Invalid Product ID");
  }

  if (!Number.isInteger(Quantity) || Quantity <= 0) {
    throw new Error("Quantity must be a positive integer");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Check warehouse
    const warehousedetail = await warehouse
      .findById(Warehouse_ID)
      .session(session);

    if (!warehousedetail) {
      throw new Error("Warehouse not found");
    }

    if (warehousedetail.status !== "Active") {
      throw new Error("Warehouse is inactive");
    }

    // Check product
    const productdetail = await product_model
      .findById(Product_ID)
      .session(session);

    if (!productdetail) {
      throw new Error("Product not found");
    }

    // Add warehouse stock
    const stockdetail = await stock_model.findOneAndUpdate(
      {
        Warehouse_ID,
        Product_ID,
      },
      {
        $inc: {
          Quantity,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
        session,
      }
    );

    // Update product total stock
    await product_model.findByIdAndUpdate(
      Product_ID,
      {
        $inc: {
          stock: Quantity,
        },
      },
      {
        session,
        runValidators: true,
      }
    );

    await session.commitTransaction();

    return stockdetail;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}

// ================= VIEW ALL WAREHOUSE STOCK =================

export async function Viewstock() {
  return await stock_model
    .find()
    .populate("Warehouse_ID")
    .populate("Product_ID");
}

// ================= VIEW STOCK BY ID =================

export async function ViewstockById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid Warehouse Stock ID");
  }

  return await stock_model
    .findById(id)
    .populate("Warehouse_ID")
    .populate("Product_ID");
}

// ================= WAREHOUSE WISE PRODUCT STOCK =================

export async function warehouseviseproduct(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid Warehouse ID");
  }

  const warehousedetail = await warehouse.findById(id);

  if (!warehousedetail) {
    throw new Error("Warehouse not found");
  }

  return await stock_model
    .find({
      Warehouse_ID: id,
    })
    .populate("Product_ID")
    .populate("Warehouse_ID");
}

// ================= PRODUCT WISE WAREHOUSE STOCK =================

export async function ProductWiseStock(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid Product ID");
  }

  const product = await product_model.findById(id);

  if (!product) {
    throw new Error("Product not found");
  }

  return await stock_model
    .find({
      Product_ID: id,
    })
    .populate("Warehouse_ID")
    .populate("Product_ID");
}

// ================= UPDATE WAREHOUSE STOCK =================

export async function UpdateWarehouseStock(id, data) {
  const { Quantity } = data;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid Warehouse Stock ID");
  }

  if (!Number.isInteger(Quantity) || Quantity < 0) {
    throw new Error("Quantity must be a valid non-negative integer");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Find warehouse stock
    const stockdetail = await stock_model
      .findById(id)
      .session(session);

    if (!stockdetail) {
      throw new Error("Warehouse stock not found");
    }

    // Find product
    const productdetail = await product_model
      .findById(stockdetail.Product_ID)
      .session(session);

    if (!productdetail) {
      throw new Error("Product not found");
    }

    // Calculate difference
    const oldQuantity = stockdetail.Quantity;
    const difference = Quantity - oldQuantity;

    // Check total stock
    if (productdetail.stock + difference < 0) {
      throw new Error("Product total stock cannot be negative");
    }

    // Update warehouse stock
    stockdetail.Quantity = Quantity;

    await stockdetail.save({
      session,
    });

    // Update product total stock
    await product_model.findByIdAndUpdate(
      stockdetail.Product_ID,
      {
        $inc: {
          stock: difference,
        },
      },
      {
        session,
        runValidators: true,
      }
    );

    await session.commitTransaction();

    return stockdetail;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}
