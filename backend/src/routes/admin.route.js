import { Router } from "express";
import { register } from "../controllers/admin.controller.js";

const adminrouter = Router();

adminrouter.route("/register").post(register);

export default adminrouter;
