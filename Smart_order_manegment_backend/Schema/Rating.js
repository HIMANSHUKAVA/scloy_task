import mongoose from "mongoose";

const rating_schema = mongoose.Schema(
  {
    userId: {
      require: true,
      ref: "ragister",
      type: mongoose.Schema.Types.ObjectId,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "orders",
      required: true,
    },

    rating: {
      min: 1,
      max: 5,
      type: Number,
      require: true,
    },

    reviewTitle: {
      type: String,
      required: true,
      trim: true,
    },

    reviewDescription: {
      type: String,
      trim: true,
      default: "",
    },

    reviewStatus: {
      type: String,
      enum: ["Visible", "Hidden"],
      default: "Visible",
    },
  },

  {
    timestamps: true,
  },
);


export default rating_schema;