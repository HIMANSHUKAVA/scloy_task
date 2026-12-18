import { model } from "mongoose";
import forget_schema from "../Schema/Forgetpassword.js";

const forget_model = model("forgetpassword", forget_schema);

export default forget_model;
