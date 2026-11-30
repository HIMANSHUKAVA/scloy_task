import { model } from "mongoose"
import  purchase_order_schema from "../Schema/PurchasOrder.js"

const purchase_model = model("PurchaseOrder" , purchase_order_schema , "PurchaseOrder");

export default  purchase_model;