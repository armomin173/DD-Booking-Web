import mongoose from "mongoose";

const busSchema = new mongoose.Schema(
  {
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
    },

    name: {
      type: String,
    },

    busNumber: {
      type: String,
      trim: true,
    },

    totalSeats: {
      type: Number,
      min: 1,
    },

    type: {
      type: String,
      enum: ["seating", "sleeper"],
    },

    departureTime: {
      type: String,
    },

    arrivalTime: {
      type: String,
    },

    basePricePerKm: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Bus = mongoose.model("Bus", busSchema);
