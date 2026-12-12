import mongoose from "mongoose";
import Expence_Schema from "../Schema/Expence.js";

const expence_model = mongoose.model(
  "Expense",
  Expence_Schema,
  "Expense"
);

export default expence_model;