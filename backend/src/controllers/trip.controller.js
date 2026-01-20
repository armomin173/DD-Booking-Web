import { Bus } from "../models/bus.model.js";
import { Route } from "../models/route.model.js";
import { Trip } from "../models/trip.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { getArrivalTime } from "./admin.controller.js";

export const createTrip = asynchandller(async (req, res) => {
  const { routeId, busId, departureTime, minimumRevenue, days } =
    req.body;

  if (
    [routeId, busId, departureTime, minimumRevenue, days].some(
      (field) => !field,
    )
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
  const arrivalTime = Math.floor(getArrivalTime(route, departureTime));

  const trip = await Trip.create({
    routeId,
    busId,
    departureTime,
    arrivalTime,
    minimumRevenue,
    days,
  });
  return res.status(200).json({
    success: true,
    message: "Trip created successfully",
    trip,
  });
});

export const getAllTrip = asynchandller(async (req, res) => {
  const trips = await Trip.find({});

  const trip = await Promise.all(
    trips.map(async (trip) => {
      const route = await Route.findById(trip.routeId);
      const bus = await Bus.findById(trip.busId);
      return {
        tripname: `${route.stops[0].name} -> ${route.stops[route.stops.length-1].name}`,
        busname: bus.name,
        departureTime: trip.departureTime,
        arrivalTime: trip.arrivalTime,
        minimumRevenue: trip.minimumRevenue,
        days: trip.days,
      };
    })
  )

  return res.status(200).json({
    success:true,
    message:'Fetch trips successfully',
    trip
  })
});
