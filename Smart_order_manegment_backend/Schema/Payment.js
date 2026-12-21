
import mongoose from "mongoose";

const payment_schema = new mongoose.Schema(
  {
    Order_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    User_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },

    Order_Number: {
      type: String,
      required: true,
      trim: true,
    },

    Amount: {
      type: Number,
      required: true,
      min: 0,
    },

    Payment_Method: {
      type: String,
      enum: [
        "UPI",
        "Card",
        "Net Banking",
        "Cash",
        "Pay Later",
        "Wallet",
        "Other",
      ],
      default: "UPI",
    },

    Transaction_ID: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },

    Cashfree_Order_ID: {
      type: String,
      default: "",
    },

    Subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    Tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    Tax_Amount: {
      type: Number,
      default: 0,
      min: 0,
    },

    Grand_Total: {
      type: Number,
      required: true,
      min: 0,
    },

    Payment_Status: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },

    Payment_Date: {
      type: Date,
      default: null,
    },

    Failure_Reason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default payment_schema;
