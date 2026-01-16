import mongoose from "mongoose";

const seatSchema = new mongoose.Schema(
  {
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bus",
    },
    seatNo: {
      type: Number,
    },
    traveldate:{
      type:String
    },
    isCreated:{
      type:Boolean,
      default:false
    },
    selectedtime:{
      type:Date
    },
    status: {
      type: String,
      enum: ["booked", "hold", "available"],
    },
  },
  { timestamps: true }
);

export const Seat = mongoose.model("Seat", seatSchema);
