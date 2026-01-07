import { Router } from "express";
import userrouter from "./user.route.js";
import adminrouter from "./admin.route.js";
import { forgotPassword, login, logout } from "../controllers/auth.controller.js";
import { verifyAuth } from "../middlewares/verifyAuth.js";

const indexrouter = Router();

indexrouter.use("/user", userrouter);
indexrouter.use("/admin", adminrouter);
indexrouter.route("/login").post(login);
indexrouter.route("/forgetPassword").post(forgotPassword);
indexrouter.route("/logout").post(verifyAuth,logout);

export default indexrouter;
