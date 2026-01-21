import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Calendar, MapPin, Ticket, ArrowRight, Eye, XCircle, Loader2 } from 'lucide-react';
import axios from 'axios'

const MyBookings = () => {
  const navigate = useNavigate();
  const [processingId, setProcessingId] = useState(null);

  const [bookings,setBookings] = useState([])

  useEffect(()=>{
    fetchTickets()
  },[])

  const fetchTickets = async()=>{
    try {
      const response = await axios.get(`${import.meta.env.VITE_BASE_URI}/api/ticket/user/get`,{withCredentials:true})
      setBookings(response.data.allticket)
    } catch (error) {
      console.error(error)
    }
  }

  // const bookings = [
  //   {  
  //     id: 1,
  //     pnr: 'PNR87654321',
  //     status: 'Booked',
  //     bookingDate: '2026-01-05 10:30 AM',
  //     bus: {
  //       busNumber: 'QB-1234',
  //       type: 'AC Sleeper',
  //       from: 'Mumbai',
  //       to: 'Pune',
  //       departure: '06:00 AM',
  //       arrival: '10:00 AM',
  //       date: '2026-01-15'
  //     },
  //     passengers: [
  //       { name: 'John Doe', age: 28, gender: 'Male', seatNumber: 15 },
  //       { name: 'Jane Doe', age: 25, gender: 'Female', seatNumber: 16 }
  //     ],
  //     seatNumbers: [15, 16],
  //     totalAmount: 900,
  //     paymentStatus: 'Paid',
  //     pricePerSeat: 450
  //   },
  //   {
  //     id: 2,
  //     pnr: 'PNR12398745',
  //     status: 'Cancelled',
  //     bookingDate: '2026-01-02 03:15 PM',
  //     bus: {
  //       busNumber: 'QB-5678',
  //       type: 'Non-AC Sitting',
  //       from: 'Delhi',
  //       to: 'Jaipur',
  //       departure: '08:00 PM',
  //       arrival: '01:00 AM',
  //       date: '2026-01-10'
  //     },
  //     passengers: [
  //       { name: 'Alice Smith', age: 32, gender: 'Female', seatNumber: 8 }
  //     ],
  //     seatNumbers: [8],
  //     totalAmount: 350,
  //     paymentStatus: 'Refunded',
  //     pricePerSeat: 350
  //   },
  //   {
  //     id: 3,
  //     pnr: 'PNR55667788',
  //     status: 'Booked',
  //     bookingDate: '2026-01-07 09:00 AM',
  //     bus: {
  //       busNumber: 'QB-9012',
  //       type: 'AC Sleeper',
  //       from: 'Bangalore',
  //       to: 'Chennai',
  //       departure: '10:00 PM',
  //       arrival: '05:00 AM',
  //       date: '2026-01-20'
  //     },
  //     passengers: [
  //       { name: 'Bob Wilson', age: 45, gender: 'Male', seatNumber: 22 },
  //       { name: 'Carol Wilson', age: 42, gender: 'Female', seatNumber: 23 },
  //       { name: 'David Wilson', age: 18, gender: 'Male', seatNumber: 24 }
  //     ],
  //     seatNumbers: [22, 23, 24],
  //     totalAmount: 1800,
  //     paymentStatus: 'Paid',
  //     pricePerSeat: 600
  //   }
  // ];

  const handleViewDetails = (booking) => {
    navigate('/booking-confirmation', { state: { booking } });
  };

  const handleCancelTicket = (booking) => {
      navigate('/booking-cancellation', { state: { booking } });
  };

  // if (bookings.length === 0) {
  //   return (
  //     <div className="container mx-auto px-4 py-16 bg">
  //       <div className="max-w-md mx-auto text-center">
  //         <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
  //           <Ticket className="h-10 w-10 text-primary" />
  //         </div>
  //         <h2 className="text-2xl font-bold text-foreground mb-3">No Bookings Yet</h2>
  //         <p className="text-muted-foreground mb-8">
  //           You haven't made any bus bookings yet. Search for buses and book your first trip!
  //         </p>
  //         <button
  //           onClick={() => navigate('/')}
  //           className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-semibold transition-colors shadow-button"
  //         >
  //           Book Your First Trip
  //         </button>
  //       </div>
  //     </div>
  //   );
  // }

  
  if (bookings.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-muted-foreground text-sm">Loading routes...</p>
    </div>
  );
}

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">My Bookings</h1>
      
      <div className="space-y-4">
        {bookings.map((booking) => {
          const isBooked = booking.status === 'booked';
          const isProcessing = processingId === booking.ticketid;
          
          return (
            <div
              key={booking.ticketid}
              className={`bg-card rounded-xl shadow-card overflow-hidden border-l-4 ${
                isBooked ? 'border-l-green-500' : 'border-l-red-400'
              }`}
            >
              {/* Header */}
              <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">PNR Number</p>
                    <p className="text-lg font-bold text-primary">{booking.pnr}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      isBooked
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>

                {/* Bus Info */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Bus className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{booking.busnumber}</p>
                    <p className="text-sm text-muted-foreground">{booking.bustype}</p>
                  </div>
                </div>

                {/* Route */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{booking.from}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">{booking.to}</span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 p-4 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-xs text-muted-foreground">Travel Date</p>
                    <p className="font-medium text-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {booking.traveldate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Seats</p>
                    <p className="font-medium text-foreground">
                      {booking.seat}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Passengers</p>
                    <p className="font-medium text-foreground">{booking.passengers}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Amount</p>
                    <p className="font-bold text-primary">₹{booking.amount}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleViewDetails(booking.ticketid)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg font-medium transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </button>
                  {isBooked && (
                    <button
                      onClick={() => handleCancelTicket(booking.ticketid)}
                      disabled={isProcessing}
                      className="flex items-center gap-2 px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-destructive/30 border-t-destructive rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" />
                          Cancel Ticket
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {bookings.length === 0 && ( <div className="container mx-auto px-4 py-16 bg">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Ticket className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">No Bookings Yet</h2>
          <p className="text-muted-foreground mb-8">
            You haven't made any bus bookings yet. Search for buses and book your first trip!
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl font-semibold transition-colors shadow-button"
          >
            Book Your First Trip
          </button>
        </div>
      </div>)}
    </div>
  );
};

export default MyBookings;
