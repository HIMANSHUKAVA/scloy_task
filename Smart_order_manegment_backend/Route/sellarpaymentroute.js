import {CreateSellarPayment , GetPaymentByWholesaler , UpdateSellarPaymentStatus , ViewAllSellarPayment} from "../Controller/SellarPaymnetcontroller.js"
import express from "express"
import {HasRoleMiddlware , VarifyTokenMiddlware} from '../MiddleWare/loginMiddlware.js'

const pay_route = express.Router();

pay_route.post("/admin/createsellarpayment" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , CreateSellarPayment)
pay_route.get("/admin/viewpaymenthistory" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , ViewAllSellarPayment)
pay_route.put("/admin/sellarupdatestatus/:id" , VarifyTokenMiddlware , HasRoleMiddlware , UpdateSellarPaymentStatus)
pay_route.get("/admin/fetchdeta/:id" , VarifyTokenMiddlware , HasRoleMiddlware("Admin") , GetPaymentByWholesaler)

export default pay_route






