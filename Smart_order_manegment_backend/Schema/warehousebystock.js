// Warehouse-Wise-Stock

import mongoose, { model } from "mongoose";
const warehouse_schema = mongoose.Schema(
  {
    Warehouse_ID: {
      require: true,
      ref: "warehouse",
      type: mongoose.Schema.Types.ObjectId,
    },

    Product_ID: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Product",
  required: true
},

    Quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

warehouse_schema.index({ Warehouse_ID: 1, Product_ID: 1 }, { unique: true });

const stock_model = model("Warehouse-Wise-Stock", warehouse_schema);

export default stock_model;
