import mongoose from "mongoose";

const PurchasePaymentSchema = new mongoose.Schema(
  {
    Purchase_Order_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseOrder",
      required: true,
    },

    Wholesaler_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wholesaler",
      required: true,
    },

    Amount: {
      type: Number,
      required: true,
      min: 1,
    },

    Payment_Method: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque"],
      required: true,
    },

    Transaction_ID: {
      type: String,
      default: "",
    },

    Payment_Date: {
      type: Date,
      default: Date.now,
    },

    Payment_Status: {
      type: String,
      enum: ["Pending", "Success", "Failed"],
      default: "Success",
    },

    Paid_By: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },

    Notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);


export default PurchasePaymentSchema