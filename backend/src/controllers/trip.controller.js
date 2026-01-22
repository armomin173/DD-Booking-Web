import { Bus } from "../models/bus.model.js";
import { Route } from "../models/route.model.js";
import { Ticket } from "../models/ticket.model.js";
import { Trip } from "../models/trip.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { getArrivalTime } from "./admin.controller.js";

export const createTrip = asynchandller(async (req, res) => {
  const { routeId, busId, departureTime, minimumRevenue, days } = req.body;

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

  const alreadyAssinged = await Trip.findOne({ busId: bus.id });

  if (alreadyAssinged) {
    days.forEach((day) => {
      if (alreadyAssinged.days.includes(day)) {
        return res.status(400).json({
          success: false,
          message: "Bus is already assinged on selected days",
        });
      }
    });
  }

  const arrivalTime = getArrivalTime(route, departureTime);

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
      const now = new Date();
      now.setDate(now.getDate() - 6);
      const route = await Route.findById(trip.routeId);
      const bus = await Bus.findById(trip.busId);
      const tickets = await Ticket.find({
        trip: trip.id,
        createdAt: { $gte: now },
      });
      let generatedRevenue = 0;
      let inLoss = false;
      tickets.forEach((ticket) => {
        generatedRevenue += ticket.totalamount;
      });

      if (generatedRevenue < trip.minimumRevenue) {
        inLoss = true;
      }

      return {
        tripId: trip.id,
        tripname: `${route.stops[0].name} -> ${route.stops[route.stops.length - 1].name}`,
        busname: bus.name,
        departureTime: trip.departureTime,
        arrivalTime: trip.arrivalTime,
        minimumRevenue: trip.minimumRevenue,
        days: trip.days,
        inLoss: inLoss,
      };
    }),
  );

  return res.status(200).json({
    success: true,
    message: "Fetch trips successfully",
    trip,
  });
});

export const updateTrip = asynchandller(async (req, res) => {
  const { routeId, tripId, busId, departureTime, minimumRevenue, days } =
    req.body;

  if (
    [routeId, tripId, busId, departureTime, minimumRevenue, days].some(
      (field) => !field,
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "please fill all fields",
    });
  }
  const trip = await Trip.findById(tripId);
  if (!trip) {
    return res.status(400).json({
      success: false,
      message: "Trip not found",
    });
  }
  const route = await Route.findById(routeId);

  if (!route) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  const bus = await Bus.findById(busId);

  if (!bus) {
    return res.status(400).json({
      success: false,
      message: "Bus not found",
    });
  }

  const alreadyAssinged = await Trip.findOne({ busId: bus.id });

  if (alreadyAssinged.id !== trip.id) {
    days.forEach((day) => {
      if (alreadyAssinged.days.includes(day)) {
        return res.status(400).json({
          success: false,
          message: "Bus is already assinged on selected days",
        });
      }
    });
  }
  const updatedTrip = await Trip.findByIdAndUpdate(
    tripId,
    {
      busId: bus.id,
      departureTime: departureTime,
      arrivalTime: getArrivalTime(route, departureTime),
      days: days,
      minimumRevenue: minimumRevenue,
    },
    { new: true },
  );

  return res.status(200).json({
    success: true,
    message: "Trip updated successfully",
    updatedTrip,
  });
});

export const deleteTrip = asynchandller(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Trip id not found",
    });
  }
  await Trip.findByIdAndDelete(id, { new: true });
  return res.status(200).json({
    success: true,
    message: "Trip deleted successfully",
  });
});
