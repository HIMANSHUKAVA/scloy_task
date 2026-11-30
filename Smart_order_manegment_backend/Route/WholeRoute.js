import {AddWholesellarController , DeleteWholesellarController , FindWholesellarController , UpdateWholesellarController , ViewWholesellarController} from "../Controller/Wholecontroller.js"
import {HasRoleMiddlware , VarifyTokenMiddlware} from "../MiddleWare/loginMiddlware.js"
import e from "express"
const whole_route =  e.Router();

whole_route.post("/addsellar" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , AddWholesellarController)
whole_route.get("/viewsellar" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , ViewWholesellarController)
whole_route.get("/findid/:id" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , FindWholesellarController)
whole_route.put("/updatesellar/:id" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , UpdateWholesellarController);
whole_route.delete("/deletesellar/:id" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , DeleteWholesellarController)

export default whole_route



