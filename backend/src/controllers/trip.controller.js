import { Bus } from "../models/bus.model.js";
import { Route } from "../models/route.model.js";
import { Ticket } from "../models/ticket.model.js";
import { Trip } from "../models/trip.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { getArrivalTime } from "./admin.controller.js";

const minutesConverter = (time) => {
  const [timePart, period] = time.split(" ");
  let [hours, minutes] = timePart.split(":").map(Number);

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

// export const filterRoutes = asynchandller(async (req, res) => {
//   const { busId, departureTime, days } = req.body;
//   if ([busId, departureTime].some((field) => field == "")) {
//     return res.status(401).json({
//       success: false,
//       message: "Missing fields",
//     });
//   }

//   if (days.length == 0) {
//     return res.status(401).json({
//       success: false,
//       message: "Operating days are required",
//     });
//   }

//   const bus = await Bus.findById(busId);
//   if (!bus) {
//     return res.status(400).json({
//       success: false,
//       message: "Bus not found",
//     });
//   }

//   const alreadyAssinged = await Trip.find({
//     busId: bus.id,
//     days: { $in: days },
//   }).lean();

//   const Routes = [];
//   if (alreadyAssinged.length > 0) {
//     let routes = [];

//     for (const trip of alreadyAssinged) {
//       const route = await Route.findById(trip.routeId).lean();
//       const conflictDepTime = minutesConverter(trip.departureTime);
//       const conflictArrTime = minutesConverter(trip.arrivalTime);
//       const nowArrivalTime = minutesConverter(
//         getArrivalTime(route, departureTime),
//       );
//       const nowDepTime = minutesConverter(departureTime);

//       if (!(nowDepTime > conflictArrTime || nowArrivalTime < conflictDepTime)) {
//         return res.status(400).json({
//           success: false,
//           message:
//             "your departure time is unavailable for this bus please update bus or departure time",
//         });
//       }
//       const Routes = await Route.find({
//         "stops.0.name": route.stops[route.stops.length - 1].name,
//       }).lean();
//       routes.push({
//         ...Routes,
//         days: trip.days.filter((day) => days.includes(day)),
//       });
//     }

//     for (const route of routes) {
//       const keys = Object.keys(route);
//       keys.forEach((key) => {
//         if (key === "days") return;
//         Routes.push({
//           routeId: route[key]._id,
//           route: `${route[key].stops[0].name} -> ${route[key].stops[route[key].stops.length - 1].name}`,
//           days: route["days"],
//         });
//       });
//     }
//   }
//   return res.status(200).json({
//     success: true,
//     message: "Filter route successfully",
//     Routes,
//   });
// });

export const filterBus = asynchandller(async (req, res) => {
  const { tripId, departureTime, days, routeId } = req.body;
  if (!departureTime || days.length == 0) {
    return res.status(401).json({
      success: false,
      message: "Missing fields",
    });
  }

  const route = await Route.findById(routeId).lean()
  const filteredBus = async (tripId) => {
    const buses = await Bus.find({}).lean();
    const assignedTrip = await Trip.find({
      days: { $in: days },
    }).lean();

    const busTripMap = {};

    assignedTrip.forEach((trip) => {
      const busId = trip.busId.toString();
      if (!busTripMap[busId]) {
        busTripMap[busId] = [];
      }
      busTripMap[busId].push(trip);
    });

    const availableBuses = buses.map((bus) => {
      const busTrips = busTripMap[bus._id.toString()];
      if (!busTrips) {
        return {
          busId: bus._id,
          name: bus.name,
          busnumber: bus.busNumber,
          days,
        };
      }

      for (const trip of busTrips) {
        if (tripId && trip._id.toString() === tripId) continue;

        const conflictDepTime = minutesConverter(trip.departureTime)
        const conflictArrTime = minutesConverter(trip.arrivalTime);
        const nowDepTime = minutesConverter(departureTime);
        const nowArrivalTime = minutesConverter(
          getArrivalTime(route, departureTime),
        );

        if (nowDepTime > conflictArrTime || nowArrivalTime < conflictDepTime) {
          const freedays = days.filter((day) => !trip.days.includes(day));
          return {
            busId: bus._id,
            name: bus.name,
            busnumber: bus.busNumber,
            days: [
              ...trip.days.filter((day) => days.includes(day)),
              ...freedays,
            ],
          };
        } else return null;
      }
    });
    return availableBuses;
  };

  const buses = await filteredBus(routeId, tripId);
  return res.status(200).json({
    success: true,
    message: "filtered successfully",
    buses,
  });
});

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

  const arrivalTime = getArrivalTime(route, departureTime);

  await Trip.create({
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
        routeId: trip.routeId,
        busId: trip.busId,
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
