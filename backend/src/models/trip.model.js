import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
    },
    busId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bus",
    },
    departureTime: {
      type: String,
    },
    arrivalTime: {
      type: String,
    },
    minimumRevenue: {
      type: Number,
    },
    date: {
      type: String,
    },
    days: [Number],
  },
  {
    timestamps: true,
  },
);

export const Trip = mongoose.model("Trip", tripSchema);
