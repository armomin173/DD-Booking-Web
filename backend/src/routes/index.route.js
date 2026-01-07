import { Router } from "express";
import userrouter from "./user.route.js";
import adminrouter from "./admin.route.js";
import { forgotPassword, login } from "../controllers/auth.controller.js";

const indexrouter = Router();

indexrouter.use("/user", userrouter);
indexrouter.use("/admin", adminrouter);
indexrouter.route("/login").post(login);
indexrouter.route("/forgetPassword").post(forgotPassword);

export default indexrouter;
