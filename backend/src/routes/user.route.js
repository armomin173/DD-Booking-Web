import { Router } from "express";
import { register } from "../controllers/user.controller.js";

const userrouter = Router();

userrouter.route("/register").post(register);

export default userrouter;
