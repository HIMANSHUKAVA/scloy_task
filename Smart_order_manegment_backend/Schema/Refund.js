import mongoose from "mongoose";

const refund_schema = new mongoose.Schema(
  {
    Return_Request_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Return",
      required: true,
      unique: true,
    },

    Order_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "orders",
      required: true,
    },

    Payment_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "payment",
      required: true,
    },

    User_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },

    Refund_Amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    Refund_Method: {
      type: String,
      enum: ["Original Payment", "UPI", "Bank Transfer", "Cash", "Manual"],
      required: true,
    },

    Refund_Status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed"],
      default: "Pending",
    },

    Transaction_ID: {
      type: String,
      default: "",
    },

    Cashfree_Refund_ID: {
      type: String,
      default: "",
    },

    Cashfree_Refund_Status: {
      type: String,
      default: "",
    },

    Refund_Initiated_At: {
      type: Date,
      default: null,
    },

    Refund_Failure_Reason: {
      type: String,
      default: "",
    },

    Admin_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },

    Refund_Date: {
      type: Date,
      default: null,
    },

    Admin_Notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

export default refund_schema;
