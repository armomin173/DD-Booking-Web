import { Route } from "../models/route.model.js";
import { User } from "../models/user.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { Bus } from "../models/bus.model.js";
import bcrypt from "bcrypt";
import { Seat } from "../models/seat.model.js";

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
      .json({ success: false, message: "User already exist" });

  const user = await User.create({
    name: name,
    email: email.toLowerCase(),
    phone: phone,
    password: await bcrypt.hash(password, 10),
    role: "user",
  });

  return res.status(200).json({
    success: true,
    message: "User Created succesfully",
    user,
  });
});

export const getuserbyid = asynchandller(async (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  const user = await User.findOne({
    $and: [{ _id: userId }, { role: "user" }],
  }).select("-password");
  if (!user) {
    return res.status(400).json({
      success: false,
      message: "user not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Detail fetch successfully",
    user,
  });
});

export const updateUser = asynchandller(async (req, res) => {
  const { name, email, phone } = req.body;
  const userId = req.user.id;

  if ([name, email, phone].some((field) => field == "")) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  const existeduser = await User.findOne({
    $or: [{ email: email }, { phone: phone }],
  }).select("-password");

  if (existeduser) {
    if (email == existeduser.email && userId !== existeduser.id) {
      return res.status(400).json({
        success: false,
        message: "Email already exist",
      });
    }
    if (phone == existeduser.phone && userId !== existeduser.id) {
      return res.status(400).json({
        success: false,
        message: "Phone already exist",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { name: name, email: email, phone: phone },
      { new: true }
    ).select("-password");
    return res.status(200).json({
      success: true,
      message: "User update successfully",
      user,
    });
  }
});

//search bus
export const searchBus = asynchandller(async (req, res) => {
  const { from, to } = req.body;
  if ([from, to].some((field) => field == "")) {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }

  let indexes = [];
  const routes = await Route.find({});
  const route = routes.map((root) => {
    for (let i = 0; i < root.stops.length; i++) {
      const stop1 = root.stops[i].name;
      for (let j = 0; j < root.stops.length; j++) {
        const stop2 = root.stops[j].name;
        if (stop1 == from && stop2 == to) {
          indexes.push(i, j);
          return root;
        }
      }
    }
  });
  if (!route[0])
    return res.status(400).json({
      success: false,
      message: "Route not found",
    });

  let fromtime = 0;
  let totime = 0;
  let todistance = 0;

  indexes = indexes.sort((a, b) => a - b);
  route[0].stops.forEach((s, index) => {
    if (index <= indexes[0]) {
      fromtime = fromtime + s.pretime;
    }
    if (index > indexes[0] && index <= indexes[1]) {
      totime = totime + s.pretime;
      todistance = todistance + s.predistance;
    }
  });
  const getindividualtime = (departuretime, time) => {
    const [timePart, period] = departuretime.split(" ");
    let [hours, minutes] = timePart.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    let Minutes = hours * 60 + minutes + time * 60;
    Minutes %= 1440;
    let Hours = Math.floor(Minutes / 60);
    let Mins = Minutes % 60;

    const Period = Hours >= 12 ? "PM" : "AM";
    Hours = Hours % 12 || 12;

    return `${Hours}:${Mins.toString().padStart(2, "0")} ${Period}`;
  };

  const getArrivalTime = (departuretime) => {
    const userdeparturetime = getindividualtime(departuretime, fromtime);
    const userarrivaltime = getindividualtime(userdeparturetime, totime);
    return { userdeparturetime, userarrivaltime };
  };

  const routeId = route[0]?.id;

  const buses = await Bus.find({ routeId: routeId });
  if (buses.length == 0)
    return res.status(400).json({
      success: false,
      message: "No single bus available for this route",
    });

  const finalresponse = await Promise.all(
    buses.map(async (bus) => {
      const usertime = getArrivalTime(bus.departureTime);

      const availableseat = await Seat.countDocuments({
        bus: bus.id,
        status: "available",
      });

      return {
        busId: bus.id,
        busname: bus.name,
        type: bus.type,
        from: from,
        to: to,
        totaltime: `${totime}h`,
        price: todistance * bus.basePricePerKm,
        fromtime: usertime.userdeparturetime,
        totime: usertime.userarrivaltime,
        availableseat: availableseat,
      };
    })
  );
  return res.status(200).json({
    success: true,
    message: "Fetch buses successfully",
    finalresponse,
  });
});
