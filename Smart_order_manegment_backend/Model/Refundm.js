import { model } from "mongoose";
import refund_schema from "../Schema/Refund.js";

const refund_model = model("Refund" , refund_schema , "refund")

export default  refund_model