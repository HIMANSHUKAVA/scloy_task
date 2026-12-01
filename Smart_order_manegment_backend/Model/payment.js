import { model } from "mongoose"
import payment_schmea from "../Schema/Payment.js"

const payment_model = model("payment" , payment_schmea , "payment");

export default payment_model