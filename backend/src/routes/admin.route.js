import { Router } from "express";
import {
  createRoute,
  deleteRoute,
  getadminbyid,
  getallRoutes,
  getRouteByid,
  register,
} from "../controllers/admin.controller.js";
import { verifyAuth } from "../middlewares/verifyAuth.js";
import { verifyRole } from "../middlewares/verifyRole.js";

const adminrouter = Router();

adminrouter.route("/register").post(register);
adminrouter
  .route("/:adminId")
  .get(verifyAuth, verifyRole(["admin"]), getadminbyid);

// route part
adminrouter
  .route("/route/")
  .post(verifyAuth, verifyRole(["admin"]), createRoute);
adminrouter
  .route("/route/get")
  .get(verifyAuth, verifyRole(["admin"]), getallRoutes);
adminrouter
  .route("/route/:id")
  .get(verifyAuth, verifyRole(["admin"]), getRouteByid);
adminrouter
  .route("/route/:id")
  .delete(verifyAuth, verifyRole(["admin"]), deleteRoute);

export default adminrouter;
