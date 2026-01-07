import { User } from "../models/user.model.js";
import { asynchandller } from "../util/asynchandller.js";
import bcrypt from "bcrypt";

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
