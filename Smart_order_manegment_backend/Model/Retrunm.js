import { model } from "mongoose";
import return_schema  from "../Schema/Return.js"

const return_model = model("Return" , return_schema , "return");

export default return_model