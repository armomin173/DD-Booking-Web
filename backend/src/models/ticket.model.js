import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bus",
    },
    pnr: {
      type: String,
    },
    from: {
      type: String,
    },
    to: {
      type: String,
    },
    seats: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Seat",
      },
    ],
    passengers: [
      {
        name: {
          type: String,
        },
        age: {
          type: Number,
        },
        gender: {
          type: String,
          enum: ["male", "female"],
        },
      },
    ],
    ticketdate: {
      type: String,
    },
    status: {
      type: String,
      enum: ["current", "cancelled", "expired"],
    },
    totalamount: {
      type: Number,
    },
    paymentstatus: {
      type: String,
      enum: ["completed", "pending"],
    },
  },
  { timestamps: true }
);

export const Ticket = mongoose.model("Ticket", ticketSchema);
