
import mongoose from "mongoose";

const coupan_schema = new mongoose.Schema(
  {
    couponCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      uppercase: true,
    },

    discountType: {
      type: String,
      enum: ["Percentage", "Fixed"],
      required: true,
    },

    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },

    minOrderAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    maxDiscount: {
      type: Number,
      default: null,
      min: 0,
    },

    startDate: {
      type: Date,
      required: true,
    },

    

    expiryDate: {
      type: Date,
      required: true,
    },

    usageLimit: {
      type: Number,
      required: true,
      min: 1,
    },

    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    usageDetails: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ragister",
        },

        orderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "orders",
        },

        discountAmount: {
          type: Number,
          required: true,
        },

        usedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);



export default coupan_schema;
