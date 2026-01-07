import { Router } from "express";
import userrouter from "./user.route.js";
import adminrouter from "./admin.route.js";

const indexrouter = Router();

indexrouter.use("/user", userrouter);
indexrouter.use("/admin", adminrouter);

export default indexrouter;
