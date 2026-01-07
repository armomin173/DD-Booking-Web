import { Router } from "express";
import userrouter from "./user.route.js";



const indexrouter = Router()


indexrouter.use('/user',userrouter)


export default indexrouter