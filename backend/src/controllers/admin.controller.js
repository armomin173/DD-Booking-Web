import { User } from "../models/user.model.js";
import { asynchandller } from "../util/asynchandller.js";
import bcrypt from "bcrypt";
import { Route } from "../models/route.model.js";
import { Bus } from "../models/bus.model.js";
import { Seat } from "../models/seat.model.js";
import { Ticket } from "../models/ticket.model.js";
import { ContactUs } from "../models/contactus.model.js";

export const register = asynchandller(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if ([name, email, phone, password].some((field) => field == ""))
    return res
      .status(400)
      .json({ success: false, message: "Plz fill all fields" });

  const existeduser = await User.findOne({
    $or: [{ email: email }, { phone: phone }],
  });
  if (existeduser)
    return res
      .status(400)
      .json({ success: false, message: "Admin already exist" });

  const user = await User.create({
    name: name,
    email: email.toLowerCase(),
    phone: phone,
    password: await bcrypt.hash(password, 10),
    role: "admin",
  });

  return res.status(200).json({
    success: true,
    message: "Admin Created succesfully",
    user,
  });
});

export const getadminbyid = asynchandller(async (req, res) => {
  const { adminId } = req.params;
  if (!adminId) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  const admin = await User.findOne({
    $and: [{ _id: adminId }, { role: "admin" }],
  }).select("-password");
  if (!admin) {
    return res.status(400).json({
      success: false,
      message: "Admin not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    admin,
  });
});

// route part

export const createRoute = asynchandller(async (req, res) => {
  const { stops } = req.body;

  if (stops.length == 0) {
    return res.status(400).json({
      success: false,
      message: "Plz enter stops",
    });
  }
  const emptyfield = stops.find(
    (stop, index) =>
      !stop.name ||
      (index !== 0 && stop.predistance == 0) ||
      (index !== 0 && stop.pretime == 0)
  );
  if (emptyfield) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  const newroute = await Route.create({
    stops: stops,
  });

  const changestops = newroute.stops.map((stop, index) => {
    if (index == stops.length - 1) {
      stop.predistance = 0;
      stop.pretime = 0;
    } else {
      stop.predistance = stops[index + 1].predistance;
      stop.pretime = stops[index + 1].pretime;
    }
    return stop;
  });

  const reverseroute = changestops.reverse();
  await Route.create({
    ogroute: newroute.id,
    stops: reverseroute,
  });

  return res.status(200).json({
    success: true,
    message: "Route and reverse route create successfully",
  });
});

export const getallRoutes = asynchandller(async (req, res) => {
  const routes = await Route.find({});
  const routeInfo = await Promise.all(
    routes.map((eachRoute) => {
      const stops = [];
      let distance = 0;
      let totaltime = 0;
      eachRoute.stops.forEach((stop) => {
        stops.push(stop.name);
        distance = distance + stop.predistance;
        totaltime += stop.pretime;
      });

      return {
        id: eachRoute.id,
        ogroute: eachRoute.ogroute,
        stops: stops,
        numberofstops: stops.length,
        route: `${stops[0]} -> ${stops[stops.length - 1]}`,
        distance: distance,
        time: totaltime,
      };
    })
  );

  return res.status(200).json({
    success: true,
    message: "Fetch all routes successfully",
    routeInfo,
  });
});

export const getallStops = asynchandller(async (req, res) => {
  const routes = await Route.find({});
  let allstops = [];
  routes.forEach((eachRoute) => {
    eachRoute.stops.forEach((stop) => {
      allstops.push(stop.name);
    });
  });

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    allstops: [...new Set(allstops)],
  });
});

export const getRouteByid = asynchandller(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  const route = await Route.findById(id);
  if (!route) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    route,
  });
});

export const deleteRoute = asynchandller(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }
  const route = await Route.findById(id);
  if (!route) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  const bus = await Bus.findOne({ routeId: route.id });
  if (bus) {
    return res.status(400).json({
      success: false,
      message: "First update or delete bus route",
    });
  }

  await Route.findByIdAndDelete(id, { new: true });
  await Route.deleteOne({ ogroute: route.id });
  return res.status(200).json({
    success: true,
    message: "Route Deleted successfully",
  });
});

export const updateRoute = asynchandller(async (req, res) => {
  const { id, stops } = req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }
  if (stops.length == 0) {
    return res.status(400).json({
      success: false,
      message: "Plz enter stops",
    });
  }
  const emptyfield = stops.find(
    (stop, index) =>
      !stop.name ||
      (index !== 0 && stop.predistance == 0) ||
      (index !== 0 && stop.pretime == 0)
  );
  if (emptyfield) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  const updatedRoute = await Route.findByIdAndUpdate(
    id,
    {
      stops: stops,
    },
    { new: true }
  );

  if (!updatedRoute) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  const changestops = updatedRoute.stops.map((stop, index) => {
    if (index == stops.length - 1) {
      stop.predistance = 0;
      stop.pretime = 0;
    } else {
      stop.predistance = stops[index + 1].predistance;
      stop.pretime = stops[index + 1].pretime;
    }
    return stop;
  });

  const reverseroute = changestops.reverse();
  await Route.updateOne(
    { ogroute: updatedRoute.id },
    { $set: { stops: reverseroute } }
  );

  return res.status(200).json({
    success: true,
    message: "Route updated successfully",
    updatedRoute,
  });
});

export const reverseRoute = asynchandller(async (req, res) => {
  const { busId, routeId, departuretime } = req.body;
  if ([busId, routeId, departuretime].some((field) => field == "")) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all field",
    });
  }

  const bus = await Bus.findById(busId);
  if (!bus) {
    return res.status(400).json({
      success: false,
      message: "Bus not found",
    });
  }

  const route = await Route.findById(routeId);
  if (!route) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  const getArrivalTime = () => {
    const totalhours = route.stops.reduce((sum, stop) => sum + stop.pretime, 0);

    const [timePart, period] = departuretime.split(" ");
    let [hours, minutes] = timePart.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    let departureMinutes = hours * 60 + minutes;
    let arrivalMinutes = departureMinutes + totalhours * 60;
    arrivalMinutes %= 1440;
    let arrivalHours = Math.floor(arrivalMinutes / 60);
    let arrivalMins = arrivalMinutes % 60;

    const arrivalPeriod = arrivalHours >= 12 ? "PM" : "AM";
    arrivalHours = arrivalHours % 12 || 12;

    return `${arrivalHours}:${arrivalMins
      .toString()
      .padStart(2, "0")} ${arrivalPeriod}`;
  };

  await Bus.updateOne(bus.id, {
    routeId: route.id,
    departureTime: departuretime,
    arrivalTime: getArrivalTime(),
  });

  return res.status(200).json({
    success: true,
    message: "Bus reverse successfully",
  });
});

// bus part
export const createBus = asynchandller(async (req, res) => {
  const {
    name,
    busnumber,
    totalseats,
    type,
    ogDeparturetime,
    baseprice,
    routeId,
    revRouteId,
    revDeparturetime,
    days,
  } = req.body;

  if (
    [
      name,
      busnumber,
      totalseats,
      type,
      ogDeparturetime,
      baseprice,
      routeId,
      revRouteId,
      revDeparturetime,
    ].some((field) => field == "")
  ) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  if (days.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Plz select days",
    });
  }

  const route = await Route.findById(routeId);
  const revRoute = await Route.findById(revRouteId);
  if (!route || !revRoute) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  if (type === "seating" && totalseats >= 60) {
    return res.status(400).json({
      success: false,
      message: "Seating buses can have a maximum of 60 seats.",
    });
  }

  if (type === "sleeper" && totalseats >= 48) {
    return res.status(400).json({
      success: false,
      message: "Sleeper buses can have a maximum of 48 seats.",
    });
  }

  if (busnumber.length !== 10) {
    return res.status(400).json({
      success: false,
      message: "Bus number must be exactly 10 characters long.",
    });
  }

  if (type === "sleeper" && (baseprice < 0 || baseprice > 3)) {
    return res.status(400).json({
      success: false,
      message: "For sleeper buses, base price must be between 0 and 3.",
    });
  }

  if (type === "seating" && (baseprice < 0 || baseprice > 1.5)) {
    return res.status(400).json({
      success: false,
      message: "For seating buses, base price must be between 0 and 1.5.",
    });
  }

  const existedbus = await Bus.findOne({ busNumber: busnumber });
  if (existedbus)
    return res.status(400).json({
      success: false,
      message: "Bus already existed",
    });

  const getArrivalTime = (departuretime) => {
    const totalhours = route.stops.reduce((sum, stop) => sum + stop.pretime, 0);

    const [timePart, period] = departuretime.split(" ");
    let [hours, minutes] = timePart.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    let departureMinutes = hours * 60 + minutes;
    let arrivalMinutes = departureMinutes + totalhours * 60;
    arrivalMinutes %= 1440;
    let arrivalHours = Math.floor(arrivalMinutes / 60);
    let arrivalMins = arrivalMinutes % 60;

    const arrivalPeriod = arrivalHours >= 12 ? "PM" : "AM";
    arrivalHours = arrivalHours % 12 || 12;

    return `${arrivalHours}:${arrivalMins
      .toString()
      .padStart(2, "0")} ${arrivalPeriod}`;
  };

  const bus = await Bus.create({
    name,
    busNumber: busnumber,
    type,
    totalSeats: totalseats,
    departureTime: ogDeparturetime,
    arrivalTime: getArrivalTime(ogDeparturetime),
    basePricePerKm: baseprice,
    routeId,
    days,
  });

  await Bus.create({
    name,
    ogbus: bus.id,
    busNumber: busnumber,
    type,
    totalSeats: totalseats,
    departureTime: revDeparturetime,
    arrivalTime: getArrivalTime(revDeparturetime),
    basePricePerKm: baseprice,
    routeId: revRouteId,
    days,
  });

  return res.status(200).json({
    success: true,
    message: "Bus created successfully",
  });
});

export const getBusByid = asynchandller(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  const bus = await Bus.findById(id).populate("routeId");
  if (!bus) {
    return res.status(400).json({
      success: false,
      message: "Bus not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    bus,
  });
});

export const updateBus = asynchandller(async (req, res) => {
  const {
    id,
    name,
    baseprice,
    routeId,
    revRouteId,
    ogDeparturetime,
    revDeparturetime,
    days,
    type,
  } = req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  if (
    [
      name,
      baseprice,
      routeId,
      revRouteId,
      ogDeparturetime,
      revDeparturetime,
      type,
    ].some((field) => field == "")
  ) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  if (days.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Plz select days",
    });
  }

  const route = await Route.findById(routeId);
  const revRoute = await Route.findById(revRouteId);
  if (!route || !revRoute) {
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });
  }

  if (type === "sleeper" && (baseprice < 0 || baseprice > 3))
    return res.status(400).json({
      success: false,
      message: "For sleeper buses, base price must be between 0 and 3.",
    });

  if (type === "seating" && (baseprice < 0 || baseprice > 1.5))
    return res.status(400).json({
      success: false,
      message: "For seating buses, base price must be between 0 and 1.5.",
    });

  const getArrivalTime = (departureTime) => {
    const totalhours = route.stops.reduce((sum, stop) => sum + stop.pretime, 0);

    const [timePart, period] = departureTime.split(" ");
    let [hours, minutes] = timePart.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    let departureMinutes = hours * 60 + minutes;
    let arrivalMinutes = departureMinutes + totalhours * 60;
    arrivalMinutes %= 1440;
    let arrivalHours = Math.floor(arrivalMinutes / 60);
    let arrivalMins = arrivalMinutes % 60;

    const arrivalPeriod = arrivalHours >= 12 ? "PM" : "AM";
    arrivalHours = arrivalHours % 12 || 12;

    return `${arrivalHours}:${arrivalMins
      .toString()
      .padStart(2, "0")} ${arrivalPeriod}`;
  };

  // const arrivalTime = getArrivalTime();

  const bus = await Bus.findByIdAndUpdate(
    id,
    {
      routeId: routeId,
      basePricePerKm: baseprice,
      name: name,
      departureTime: ogDeparturetime,
      arrivalTime: getArrivalTime(ogDeparturetime),
      days: days,
    },
    { new: true }
  );

  await Bus.findOneAndUpdate(
    { ogbus: bus.id },
    {
      routeId: revRouteId,
      basePricePerKm: baseprice,
      name: name,
      departureTime: revDeparturetime,
      arrivalTime: getArrivalTime(revDeparturetime),
      days: days,
    },
    { new: true }
  );
  return res.status(200).json({
    success: true,
    message: "Bus updated successfully",
    bus,
  });
});

export const getallBus = asynchandller(async (req, res) => {
  const buses = await Bus.find({});
  const busInfos = await Promise.all(
    buses.map(async (eachBus) => {
      const route = await Route.findById(eachBus.routeId);

      if(!eachBus.ogbus){
        const revbus = await Bus.findOne({ogbus:eachBus.id})
        
        return {
          id: eachBus.id,
          name: eachBus.name,
          routeId:eachBus.routeId,
          revrouteId:revbus.routeId,
          busnumber: eachBus.busNumber,
          departuretime: eachBus.departureTime,
          revdeparturetime:revbus.departureTime,
          type: eachBus.type,
          route:
            route && route.stops?.length
              ? `${route.stops[0].name} -> ${
                  route.stops[route.stops.length - 1].name
                }`
              : "Route not assigned",
          revroute:
            route && route.stops?.length
              ? `${route.stops[route.stops.length - 1].name} -> ${
                  route.stops[0].name
                }`
              : "Route not assigned",
          totalseats: eachBus.totalSeats,
          baseprice: eachBus.basePricePerKm,
          days: eachBus.days,
        };
      }
    })
  );

  const busInfo = busInfos.filter((bus)=>bus)

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    busInfo,
  });
});

export const deleteBus = asynchandller(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Bus Id not found",
    });
  }

  const bus = await Bus.findById(id);
  if (!bus) {
    return res.status(400).json({
      success: false,
      message: "Bus not found",
    });
  }

  await Bus.findByIdAndDelete(id, { new: true });
  const revbus = await Bus.findOneAndDelete({ ogbus: bus.id });
  await Seat.deleteMany({ bus: bus.id });
  await Seat.deleteMany({ bus: revbus.id });
  return res.status(200).json({
    success: true,
    message: "Bus Deleted successfully",
  });
});

export const adminDashboard = asynchandller(async (req, res) => {
  const totalBus = await Bus.countDocuments({});
  const totalRoutes = await Route.countDocuments({});
  const totalBookiings = await Ticket.countDocuments({});
  const activeBooking = await Ticket.countDocuments({ status: "current" });
  const cancelledBooking = await Ticket.countDocuments({ status: "cancelled" });

  const completedTickets = await Ticket.find({ paymentstatus: "completed" });
  let totalrevenue = 0;

  completedTickets.forEach((ticket) => {
    totalrevenue += ticket.totalamount;
  });

  const tickets = await Ticket.find({}).sort({ createdAt: -1 });
  const recentTickets = tickets.map((ticket) => {
    return {
      pnr: ticket.pnr,
      route: `${ticket.from} -> ${ticket.to}`,
      status: ticket.status,
      date: ticket.ticketdate,
    };
  });

  return res.status(200).json({
    success: true,
    message: "detail fetched",
    totalBookiings,
    totalBus,
    totalRoutes,
    activeBooking,
    cancelledBooking,
    totalrevenue,
    recentTickets,
  });
});

//contactUs page
export const getAllContactRequests = asynchandller(async (req, res) => {
  const contacts = await ContactUs.find({}).sort({ createdAt: -1 }); // newest first

  return res.status(200).json({
    success: true,
    message: "Contact requests fetched successfully",
    contacts,
  });
});

// MARK contact request as read
export const markContactAsRead = asynchandller(async (req, res) => {
  const { id } = req.params;

  // safety check for ObjectId
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid contact request id",
    });
  }

  const contact = await ContactUs.findById(id);

  if (!contact) {
    return res.status(404).json({
      success: false,
      message: "Contact request not found",
    });
  }

  // already read → no unnecessary update
  if (contact.isRead) {
    return res.status(200).json({
      success: true,
      message: "Contact request already marked as read",
    });
  }

  contact.isRead = true;
  await contact.save();

  return res.status(200).json({
    success: true,
    message: "Contact request marked as read",
  });
});
