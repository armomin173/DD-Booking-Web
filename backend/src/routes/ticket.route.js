import { Router } from "express";
import { verifyAuth } from "../middlewares/verifyAuth.js";
import { verifyRole } from "../middlewares/verifyRole.js";
import { createTicket, seatUpdate } from "../controllers/ticket.controller.js";

const ticketrouter = Router();

ticketrouter
  .route("/:busid/:seatid")
  .put(verifyAuth, verifyRole(["user"]), seatUpdate);
ticketrouter.route("/").post(verifyAuth, verifyRole(["user"]), createTicket);

export default ticketrouter;
