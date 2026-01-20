import { User } from "../models/user.model.js";
import { Seat } from "../models/seat.model.js";
import { asynchandller } from "../util/asynchandller.js";
import { Bus } from "../models/bus.model.js";
import { Ticket } from "../models/ticket.model.js";
import { Route } from "../models/route.model.js";
import { Trip } from "../models/trip.model.js";

const generateUniqueNumber = () => {
  const time = Date.now().toString().slice("-8");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");

  return time + random;
};

const getindividualtime = (departuretime, time) => {
  const [timePart, period] = departuretime.split(" ");
  let [hours, minutes] = timePart.split(":").map(Number);

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  let Minutes = hours * 60 + minutes + time * 60;
  Minutes %= 1440;
  let Hours = Math.floor(Minutes / 60);
  let Mins = Math.floor(Minutes % 60);

  const Period = Hours >= 12 ? "PM" : "AM";
  Hours = Hours % 12 || 12;

  return `${Hours}:${Mins.toString().padStart(2, "0")} ${Period}`;
};

// seat selection part
// export const getallSeat = asynchandller(async (req, res) => {
//   const { busid, traveldate } = req.body;

//   if ([busid, traveldate].some((field) => field == "")) {
//     return res.status(400).json({
//       success: false,
//       message: "Plz fill all fields",
//     });
//   }
//   const bus = await Bus.findById(busid);
//   if (!bus) {
//     return res.status(400).json({
//       success: false,
//       message: "Bus not found",
//     });
//   }

//   let seats;

//   const allseats = await Seat.find({ bus: busid, isCreated: true, traveldate });
//   if (allseats.length > 0) {
//     seats = await Promise.all(
//       allseats.map(async (seat) => {
//         if (seat.status == "hold" && new Date() > seat.selectedtime) {
//           const updatedseat = await Seat.findByIdAndUpdate(
//             seat.id,
//             { $set: { status: "available" } },
//             { new: true }
//           );
//           return updatedseat;
//         } else return seat;
//       })
//     );
//   } else if (allseats.length == 0) {
//     seats = [];
//     for (let i = 1; i <= bus.totalSeats; i++) {
//       const newseat = await Seat.create({
//         bus: bus.id,
//         seatNo: i,
//         traveldate,
//         status: "available",
//         isCreated: true,
//       });
//       seats.push(newseat);
//     }
//   }

//   return res.status(200).json({
//     success: true,
//     message: "Fetch all seats successfully",
//     seats,
//   });
// });

// export const seatUpdate = asynchandller(async (req, res) => {
//   const { busid, seatid } = req.params;

//   if ([busid, seatid].some((field) => field == "")) {
//     return res.status(200).json({
//       success: false,
//       message: "Busid and Seatid must be required",
//     });
//   }

//   const bus = await Bus.findById(busid);
//   if (!bus) {
//     return res.status(400).json({
//       success: false,
//       message: "Bus not found",
//     });
//   }

//   const seat = await Seat.findOne({ $and: [{ _id: seatid }, { bus: bus.id }] });
//   if (!seat) {
//     return res.status(400).json({
//       success: false,
//       message: "Seat not found",
//     });
//   }

//   if (seat.status == "available") {
//     seat.status = "hold";
//     seat.selectedtime = new Date()
//     await seat.save();
//   } else if (seat.status == "hold") {
//     seat.status = "available";
//     await seat.save();
//   }

//   return res.status(200).json({
//     success: true,
//     message: "Seat status update successfully",
//     seat,
//   });
// });


export const getallSeat = asynchandller(async(req,res)=>{
  const {id} = req.params
  if(!id){
    return res.status(400).json({
      success:false,
      message:'Id not found'
    })
  }

  const trip = await Trip.findById(id)
  if(!trip){
    return res.status(400).json({
      success:false,
      message:"Trip not found "
    })
  }

  const tickets = await Ticket.find({trip:trip.id,status:'booked',paymentstatus:'completed'})
  const bookedseat = []

  tickets.forEach((ticket)=>ticket.seats.forEach((seat)=>bookedseat.push(seat)))

  return res.status(200).json({
    success:true,
    message:'Booked seat fetch successfully',
    bookedseat
  })
})

// ticket part
export const createTicket = asynchandller(async (req, res) => {
  const { from, to, tripId, price, seats, passengers, ticketdate } = req.body;
  const userid = req.user.id;

  if ([from, to, tripId, price, ticketdate].some((field) => field) == "") {
    return res.status(400).json({
      success: false,
      message: "Plz fill all fields",
    });
  }
  if (seats.length == 0) {
    return res.status(400).json({
      success: false,
      message: "Plz fill seats field",
    });
  }
  if (passengers.length == 0) {
    return res.status(400).json({
      success: false,
      message: "Plz fill passengers field",
    });
  }

  const emptyfileds = passengers.filter(
    (passenger) => !passenger.name || !passenger.age || !passenger.gender,
  );
  if (emptyfileds.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Some passengers details are empty",
    });
  }

  const trip = await Trip.findById(tripId)
  if(!trip){
    return res.status(400).json({
      success:false,
      message:'Trip not found'
    })
  }

  const ticket = await Ticket.create({
    user: userid,
    trip:tripId,
    from: from,
    to: to,
    totalamount: price,
    seats,
    passengers,
    ticketdate,
    pnr: generateUniqueNumber(),
    status:"booked",
    paymentstatus: "pending",
  });

  return res.status(200).json({
    success: true,
    message: " Ticketcreate successfully",
    ticket,
  });
});

// for admin
export const getallticket = asynchandller(async (req, res) => {
  const tickets = await Ticket.find({}).sort({ createdAt: -1 });

  const allticket = await Promise.all(
    tickets.map(async (ticket) => {
      const [user,trip,bus]=await Promise.all([
        User.findById(ticket.user).select("name email"),
        Trip.findById(ticket.trip),
        Bus.findById(trip.busId).select("busNumber")
      ])

      const createdAt = new Date(ticket.createdAt);
      const time = createdAt.toLocaleDateString("en-CA");

      return {
        ticketid: ticket.id,
        tripId:trip.id,
        pnr: ticket.pnr,
        status: ticket.status,
        user: user.name,
        email: user.email,
        amount: ticket.totalamount,
        route: `${ticket.from} -> ${ticket.to}`,
        traveldate: ticket.ticketdate,
        seats: ticket.seats.length,
        busnumber: bus.busNumber,
        bookedon: time,
      };
    }),
  );

  return res.status(200).json({
    success: true,
    message: "Fetch all tickets",
    allticket,
  });
});

// for user
export const getTickets = asynchandller(async (req, res) => {
  const { id } = req.user;

  const tickets = await Ticket.find({ user: id }).sort({ createdAt: -1 });

  const allticket = await Promise.all(
    tickets.map(async (ticket) => {
      const [trip,bus] = await Promise.all([
        Trip.findById(ticket.trip),
        Bus.findById(trip.busId)
      ])

      return {
        ticketid: ticket.id,
        tripId:trip.id,
        pnr: ticket.pnr,
        status: ticket.status,
        amount: ticket.totalamount,
        from: ticket.from,
        to: ticket.to,
        traveldate: ticket.ticketdate,
        seat: ticket.seats.length,
        busnumber: bus.busNumber,
        bustype: bus.type,
        passengers: ticket.passengers.length,
      };
    }),
  );

  return res.status(200).json({
    success: true,
    message: "Fetch tickets successfully",
    allticket,
  });
});

export const ticketgetByid = asynchandller(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id must be required",
    });
  }

  const ticketdetail = await Ticket.findById(id);
  if (!ticketdetail) {
    return res.status(400).json({
      success: false,
      message: "Ticket not found",
    });
  }

  const [trip,bus,route] = await Promise.all([
    Trip.findById(ticketdetail.trip),
    Bus.findById(trip.busId),
    Route.findById(trip.routeId)
  ])

  let fromtime = 0;
  let totime = 0;
  const fromIndex = route.stops.findIndex(
    (stop) => stop.name === ticketdetail.from,
  );
  const toIndex = route.stops.findIndex(
    (stop) => stop.name === ticketdetail.to,
  );

  route.stops.forEach((s, index) => {
    if (index <= fromIndex) fromtime += s.pretime;
    if (index > fromIndex && index <= toIndex) {
      totime += s.pretime;
    }
  });

  const getArrivalTime = (departuretime) => {
    const userdeparturetime = getindividualtime(departuretime, fromtime);
    const userarrivaltime = getindividualtime(userdeparturetime, totime);
    return { userdeparturetime, userarrivaltime };
  };

  const usertime = getArrivalTime(trip.departureTime);
  const createdAt = new Date(ticketdetail.createdAt);
  const date = createdAt.toLocaleDateString("en-CA");
  const time = createdAt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const passengersInfo = await Promise.all(
    ticketdetail.seats.map(async (seat, index) => {
      return {
        name: ticketdetail.passengers[index].name,
        age: ticketdetail.passengers[index].age,
        gender: ticketdetail.passengers[index].gender,
        seatno: seat,
      };
    }),
  );

  const ticket = {
    id: ticketdetail.id,
    tripId:trip.id,
    pnr: ticketdetail.pnr,
    status: ticketdetail.status,
    busnumber: bus.busNumber,
    bustype: bus.type,
    from: ticketdetail.from,
    to: ticketdetail.to,
    departuretime: usertime.userdeparturetime,
    arrivaltime: usertime.userarrivaltime,
    passengersInfo,
    totalamount: ticketdetail.totalamount,
    paymentstatus: ticketdetail.paymentstatus,
    traveldate: ticketdetail.ticketdate,
    bookedtime: `${date} ${time}`,
  };

  return res.status(200).json({
    success: true,
    message: "Fetch ticket detail successfully",
    ticket,
  });
});

export const ticketCancel = asynchandller(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id must be required",
    });
  }

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return res.status(400).json({
      success: false,
      message: "Ticket not found",
    });
  }

  function normalizeDate(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  }

  const now = new Date();
  const today = normalizeDate(now);
  const ticketDate = normalizeDate(new Date(ticket.ticketdate));
  const diffMinutes = (ticketDate - today) / (1000 * 60);
  if (diffMinutes >= 120) {
    ticket.status = "cancelled";
    await ticket.save();
    const seats = ticket.seats;
    await Seat.updateMany(
      { _id: { $in: seats } },
      { $set: { status: "available" } },
    );
    return res.status(200).json({
      success: true,
      message: "Ticket cancelled successfully",
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "You can't cancel ticket",
    });
  }
});

export const ticketUpdate = asynchandller(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }

  const updatedTicket = await Ticket.findByIdAndUpdate(
    id,
    {
      paymentstatus: "completed",
    },
    { new: true },
  );
  if (!updatedTicket) {
    return res.status(400).json({
      success: false,
      message: "Ticket not found",
    });
  }

  await Seat.updateMany(
    { _id: { $in: updatedTicket.seats } },
    { $set: { status: "booked" } },
  );

  return res.status(200).json({
    success: true,
    message: "payment completed",
    updatedTicket,
  });
});

export const ticketDelete = asynchandller(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Id not found",
    });
  }
  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return res.status(400).json({
      success: false,
      message: "Ticket not found",
    });
  }
  await Seat.updateMany(
    { _id: { $in: ticket.seats } },
    { $set: { status: "available" } },
  );

  await Ticket.findByIdAndDelete(id);
  return res.status(200).json({
    success: true,
    message: "Ticket Deleted",
  });
});
