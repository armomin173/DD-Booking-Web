import { Router } from "express";
import {
  createBus,
  createRoute,
  deleteBus,
  deleteRoute,
  getadminbyid,
  getallRoutes,
  getallStops,
  getBusByid,
  getRouteByid,
  register,
  updateBus,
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
adminrouter.route("/route/stops").get(getallStops);
adminrouter
  .route("/route/:id")
  .get(verifyAuth, verifyRole(["admin"]), getRouteByid);
adminrouter
  .route("/route/:id")
  .delete(verifyAuth, verifyRole(["admin"]), deleteRoute);

//bus part
adminrouter.route("/bus/").post(verifyAuth, verifyRole(["admin"]), createBus);
adminrouter
  .route("/bus/:id")
  .get(verifyAuth, verifyRole(["admin"]), getBusByid);
adminrouter.route("/bus/").put(verifyAuth, verifyRole(["admin"]), updateBus);
adminrouter
  .route("/bus/:id")
  .delete(verifyAuth, verifyRole(["admin"]), deleteBus);

export default adminrouter;
