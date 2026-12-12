import mongoose from "mongoose";

const Expence_Schema = new mongoose.Schema(
  {
    Expense_Title: {
      type: String,
      required: true,
      trim: true,
    },

    Expense_Category: {
      type: String,
      required: true,
      enum: [
        "Office Rent",
        "Employee Salary",
        "Electricity Bill",
        "Internet Bill",
        "Transportation",
        "Packaging",
        "Marketing",
        "Maintenance",
        "Miscellaneous",
        "Other"
      ],
    },

    Amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    Expense_Date: {
      type: Date,
      required: true,
    },

    Description: {
      type: String,
      default: "",
    },

    Payment_Method: {
      type: String,
      required: true,
      enum: ["Cash", "UPI", "Bank Transfer", "Card"],
    },

    Reference_ID: {
      type: String,
      default: "",
    },

    Created_By: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
      required: true,
    },
  },
  { timestamps: true }
);

export default Expence_Schema;