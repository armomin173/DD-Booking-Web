import { Router } from "express";
import userrouter from "./user.route.js";



const indexrouter = Router()


indexrouter.route('/user',userrouter)


export default indexrouter