import { model } from "mongoose"
import wholesaler_schema from "../Schema/Wholseselarschema.js"

const whole_model = model("Wholesaler" , wholesaler_schema , "Wholesaler")

export default whole_model;