import { User } from "../models/user.model.js";
import { asynchandller } from "../util/asynchandller.js";
import bcrypt from "bcrypt";
import { Route } from "../models/route.model.js";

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

  await Route.create({
    stops: stops,
  });

  return res.status(200).json({
    success: true,
    message: "Route create successfully",
  });
});

export const getallRoutes = asynchandller(async (req, res) => {
  console.log("root");
  const routes = await Route.find({});
  return res.status(200).json({
    success: true,
    message: "Fetch all routes successfully",
    routes,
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

  await Route.findByIdAndDelete(id, { new: true });
  return res.status(200).json({
    success: true,
    message: "Route Deleted successfully",
  });
});


export const updateRoute = asynchandller(async(req, res)=>{
  
})