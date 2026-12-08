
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
      default: "Pending",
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

    // Cashfree Cashgram details
    Cashgram_ID: {
      type: String,
      default: undefined,
    },

    Cashgram_Link: {
      type: String,
      default: undefined,
    },

    Cashgram_Status: {
      type: String,
      default: "PENDING",
    },

    Cashfree_Reference_ID: {
      type: String,
      default: undefined,
    },

    // Actual Cashfree transfer details
    Cashfree_Transfer_ID: {
      type: String,
      default: undefined,
    },

    UTR: {
      type: String,
      default: undefined,
    },

    Transfer_Status: {
      type: String,
      default: "PENDING",
    },
  },
  { timestamps: true }
);

export default PurchasePaymentSchema;
