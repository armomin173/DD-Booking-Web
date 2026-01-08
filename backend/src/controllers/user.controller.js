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

export const updateUser = asynchandller(async(req,res)=>{
  const {name,email,phone} = req.body
  const userId = req.user.id

  if([name,email,phone].some((field)=>field=='')) {
    return res.status(400).json({
      success:false,
      message:'Plz fill all fields'
    })
  }

  const existeduser = await User.findOne({$or:[{email:email},{phone:phone}]}).select('-password')

  if(existeduser){
    if(email==existeduser.email && userId!==existeduser.id){
      return res.status(400).json({
        success:false,
        message:'Email already exist'
      })
    }
     if(phone==existeduser.phone && userId!==existeduser.id){
      return res.status(400).json({
        success:false,
        message:'Phone already exist'
      })
    }

    const user = await User.findByIdAndUpdate(userId,{name:name,email:email,phone:phone},{new:true}).select('-password')
    return res.status(200).json({
      success:true,
      message:'User update successfully',
      user
    })
  }
})

