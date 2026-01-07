import { Router } from "express";
import { getadminbyid, register } from "../controllers/admin.controller.js";
import { verifyAuth } from "../middlewares/verifyAuth.js";
import { verifyRole } from "../middlewares/verifyRole.js";

const adminrouter = Router();

adminrouter.route("/register").post(register);
adminrouter
  .route("/:adminId")
  .get(verifyAuth, verifyRole(["admin"]), getadminbyid);

export default adminrouter;
