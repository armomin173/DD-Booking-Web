import { User } from "../models/user.model.js";
import { Seat } from "../models/seat.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { Bus } from "../models/bus.model.js";
import { Ticket } from "../models/ticket.model.js";




const generateUniqueNumber = ()=>{
    const time = Date.now().toString().slice('-8');
    const random = Math.floor(Math.random()*10000).toString().padStart(4,'0')

    return time + random
}

// seat selection part
export const seatUpdate = asynchandller(async(req,res)=>{
    const {busid,seatid} = req.params

    if([busid,seatid].some((field)=>field=='')) {
        return res.status(200).json({
            success:false,
            message:'Busid and Seatid must be required'
        })
    }

    const bus = await Bus.findById(busid)
    if(!bus) {
        return res.status(400).json({
            success:false,
            message:'Bus not found'
        })
    }

    const seat = await Seat.findOneAndUpdate({$and:[{_id:seatid},{bus:bus.id}]},{$set:{status:'hold'}})
    if(!seat) {
        return res.status(400).json({
            success:false,
            message:'Seat not found'
        })
    }

    return res.status(200).json({
        success:true,
        message:'Seat status update successfully',
        seat
    })
})

// ticket part 

export const createTicket = asynchandller(async(req,res)=>{
    const {busid,from,to,price,seats,passengers,ticketdate} = req.body
    const userid = req.user.id

    if([busid,from,to,price,ticketdate].some((field)=>field)==''){
        return res.status(400).json({
            success:false,
            message:'Plz fill all fields'
        })
    }
    if(seats.length==0 || passengers.length==0) {
        return res.status(400).json({
            success:false,
            message:'Plz fill seats and passengers fields'
        })
    }

    const emptyfileds = passengers.filter((passenger)=>!passenger.name || !passenger.age || !passenger.gender)
    if(emptyfileds.length>0){
        return res.status(400).json({
            success:false,
            message:'Some passengers details are empty'
        })
    }

    const bus = await Bus.findById(busid)
    if(!bus) {
        return res.status(400).json({
            success:false,
            message:'Bus not found'
        })
    }

    const ticket = await Ticket.create({
        bus:bus.id,
        user:userid,
        from:from,
        to:to,
        totalamount:price,
        seats,
        passengers,
        ticketdate,
        pnr:generateUniqueNumber(),
        status:'current',
        paymentstatus:'pending'
    })

    return res.status(200).json({
        success:true,
        message:' Ticketcreate successfully',
        ticket
    })
    
})