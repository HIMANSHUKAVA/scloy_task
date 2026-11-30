import mongoose from "mongoose";

const wholesaler_schema = new mongoose.Schema(
  {
    Wholesaler_Name: {
      type: String,
      required: true,
      trim: true,
    },

    Company_Name: {
      type: String,
      required: true,
      trim: true,
    },

    Contact_person: {
      type: String,
      required: true,
      trim: true,
    },

    Mobile_number: {
      type: String,
      required: true,
      trim: true,
    },

    Email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    Address: {
      type: String,
      required: true,
      trim: true,
    },

    GST_Number: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);


export default wholesaler_schema;