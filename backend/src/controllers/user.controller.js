import { User } from "../models/user.model.js";
import { asynchandller } from "../util/asynchandller.js";
import bcrypt from 'bcrypt'



export const register = asynchandller(async(req,res)=>{
    const {name,email,phone,password} = req.body
    console.log(name,'name')    

    if([name,email,phone,password].some((field)=>field=='')) return res.status(400).json({success:false,message:'Plz fill all fields'})

    const existeduser = await User.findOne({$or:[{email:email},{phone:phone}]})
    console.log(existeduser,'user')

    if(existeduser) return res.status(400).json({success:false,message:'User already exist'})

    const user = await User.create({
        name:name,
        email:email.toLowerCase(),
        phone:phone,
        password:await bcrypt.hash(password,10),
        role:'user'
    })
    console.log(user,'user')

    return res.status(200).json({
        success:true,
        message:'User Create succesfully',
        user
    })
})  