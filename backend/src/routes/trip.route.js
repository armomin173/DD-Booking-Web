import { Router } from "express";
import { verifyAuth } from "../middlewares/verifyAuth.js";
import { verifyRole } from "../middlewares/verifyRole.js";
import { createTrip, getAllTrip } from "../controllers/trip.controller.js";

const triprouter = Router();

triprouter.route("/").post(verifyAuth, verifyRole(["admin"]), createTrip);
triprouter.route('/get').get(verifyAuth,verifyRole(['admin']),getAllTrip)


export default triprouter