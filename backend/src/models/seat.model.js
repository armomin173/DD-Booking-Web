import mongoose from "mongoose";




const seatSchema = new mongoose.Schema({
    seatNo:{
        type:Number
    },
    status:{
        type:String,
        enum:['booked','hold','available']
    },
},{timestamps:true})


export const Seat = mongoose.model("Seat",seatSchema)