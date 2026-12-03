import { model } from "mongoose"
import PurchasePaymentSchema from "../Schema/Wholpayment.js"


const sellar_paymentmodel = model("wholsellarpayment" , PurchasePaymentSchema , "wholsellarpayment");

export default  sellar_paymentmodel;