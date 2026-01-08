import { Router } from "express";
import { getuserbyid, register, updateUser } from "../controllers/user.controller.js";
import { verifyAuth } from "../middlewares/verifyAuth.js";
import { verifyRole } from "../middlewares/verifyRole.js";

const userrouter = Router();

userrouter.route("/register").post(register);
userrouter.route("/:userId").get(verifyAuth, verifyRole(["user"]), getuserbyid);
userrouter.route('/').put(verifyAuth,updateUser)

export default userrouter;
