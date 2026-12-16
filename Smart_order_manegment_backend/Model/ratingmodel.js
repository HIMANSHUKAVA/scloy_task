import { model } from "mongoose"
import rating_schema from "../Schema/Rating.js"


const rat_model = model("Rating" , rating_schema , "Rating");

export default rat_model;