import { Bus } from "../models/bus.model";
import { Route } from "../models/route.model";
import { Trip } from "../models/trip.model";
import { asynchandller } from "../util/asynchandller";

export const createTrip = asynchandller(async (req, res) => {
  const {
    routeId,
    busId,
    departureTime,
    arrivalTime,
    minimumRevenue,
    date,
    days,
  } = req.body;

  if (
    [
      routeId,
      busId,
      departureTime,
      arrivalTime,
      minimumRevenue,
      date,
      days,
    ].some((field) => !field)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill all fields",
    });
  }
  const route = await Route.findById(routeId);
  const bus = await Bus.findById(busId);

  if (!(route || bus)) {
    return res.status(400).json({
      success: false,
      message: "Route or Bus not found",
    });
  }
  if (days.length == 0) {
    return res.status(400).json({
      success: false,
      message: "Please select a day",
    });
  }

  const trip = await Trip.create({
    routeId,
    busId,
    departureTime,
    arrivalTime,
    minimumRevenue,
    date,
    days,
  });
  return res.status(200).json({
    success: true,
    message: "Trip created successfully",
    trip,
  });
});
