import mongoose from "mongoose";

const busSchema = new mongoose.Schema(
  {
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
      required: true,
    },

    name:{
      type:String
    },

    busNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },

    type: {
      type: String,
      enum: ["Sitting", "Sleeper"],
      required: true,
    },

    departureTime: {
      type: Date,
      required: true,
    },

    arrivalTime: {
      type: Date,
      required: true,
    },

    basePricePerKm: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Bus = mongoose.model("Bus", busSchema);
