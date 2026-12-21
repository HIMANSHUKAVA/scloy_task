import { model } from "mongoose";
import coupan_schem from "../Schema/Coupan.js";

const coupan_model = model("Coupan", coupan_schem, "Coupan");

export default coupan_model;