import mongoose from "mongoose";



const routeSchema = new mongoose.Schema({
    stops:[
        {
            name:{
                type:String
            },
            predistance:{
                type:Number
            },
            pretime:{
                type:Date
            }
        }
    ]
},{timestamps:true})


export const Route = mongoose.model('Route',routeSchema)