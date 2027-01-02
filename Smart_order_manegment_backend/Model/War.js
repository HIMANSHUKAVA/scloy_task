import { model } from "mongoose";
import warehouseSchema from "../Schema/Warehouse.js"


const warehouse = model("warehouse", warehouseSchema);

export default warehouse;