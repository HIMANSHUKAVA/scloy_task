import mongoose from "mongoose";
const return_schema = new mongoose.Schema(
  {
    User_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },

    Order_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "orders",
      required: true,
    },

    Product_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    Request_Type: {
      type: String,
      enum: ["Return", "Replacement"],
      required: true,
    },

    Refund_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Refund",
      default: null,
    },

    Refund_Status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed"],
      default: null,
    },
    Reason: {
      type: String,
      enum: [
        "Damaged Product",
        "Defective Product",
        "Wrong Product",
        "Missing Parts",
        "Product Not As Described",
        "Quality Issue",
        "Other",
      ],
      required: true,
    },

    Description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    Images: [
      {
        type: String,
      },
    ],

    Status: {
      type: String,
      enum: [
        "Requested",
        "Approved",
        "Rejected",
        "Product Received",
        "Completed",
        "Cancelled",
      ],
      default: "Requested",
    },

    Admin_Reason: {
      type: String,
      default: "",
      trim: true,
    },

    Requested_At: {
      type: Date,
      default: Date.now,
    },

    Approved_At: {
      type: Date,
      default: null,
    },

    Payment_ID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "payment",
      required: true,
    },

    Completed_At: {
      type: Date,
      default: null,
    },

    Cancelled_At: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent multiple active requests for the same order product.
return_schema.index(
  {
    User_ID: 1,
    Order_ID: 1,
    Product_ID: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      Status: {
        $in: ["Requested", "Approved", "Product Received"],
      },
    },
  },
);

export default return_schema;
