import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import { useBeforeUnload } from "../hooks/useBeforeUnload";
import axios from "axios";
import toast,{ Toaster } from "react-hot-toast";

const BookingCancellation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState({});
  const [passengers,setPassengers] = useState([])

 useEffect(()=>{
    fetchTIcket()
  },[])
 
  const fetchTIcket = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/ticket/user/${location.state?.booking}`,
        { withCredentials: true }
      );
      console.log(response.data);
      
      setBooking(response.data.ticket);
      setPassengers(response.data.ticket.passengersInfo)
    } catch (error) {
      console.error(error);
    }
  };

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  useBeforeUnload(true);

  const handleSeatSelection = (seatno) => {
    if (selectedSeats.includes(seatno)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatno));
    } else {
      setSelectedSeats([...selectedSeats, seatno]);
    }
    setError("");
  };

  const handleCancelClick = () => {
    if (selectedSeats.length === 0) {
      setError("Please select at least one seat to cancel");
      return;
    }
    setShowModal(true);
  };

  const handleConfirmCancellation = async () => {
  const bookingId =
    location.state?.booking 
  if (!bookingId) {
    toast.error("Invalid booking. Please try again.");
    return;
  }

  setIsProcessing(true);

  try {
    const response = await axios.put(
      `${import.meta.env.VITE_BASE_URI}/api/ticket/${bookingId}`,
      {},
      { withCredentials: true }
    );

    if (response.data.success === true) {
      toast.success("Booking cancelled successfully");

      navigate("/booking-confirmation", {
        state: { booking: bookingId },
        replace: true,
      });
    } else {
      toast.error(response.data?.message || "Cancellation failed");
    }
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Server error. Try again later."
    );
  } finally {
    setIsProcessing(false);
    setShowModal(false);
  }
};

  
  const refundAmount = selectedSeats.length * (booking.totalamount || 450);

  function capitalizeFirstLetter(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}


  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <Toaster/>
      <div className="max-w-2xl mx-auto">
        {/* Warning Header */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-8 w-8 text-amber-500 flex-shrink-0" />
            <div>
              <h1 className="text-xl font-bold text-amber-700 mb-1">
                Cancel Booking
              </h1>
              <p className="text-amber-600 text-sm">
                Please review the booking details carefully before cancelling.
                This action cannot be undone.
              </p>
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="bg-card rounded-xl shadow-card p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 pb-2 border-b border-border">
            Booking Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">PNR Number</p>
              <p className="font-semibold text-primary">{booking.pnr}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Booking Status</p>
              <p className="font-medium text-green-600">{capitalizeFirstLetter(booking.status)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Bus Number</p>
              <p className="font-medium text-foreground">
                {booking.busnumber}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Route</p>
              <p className="font-medium text-foreground">
                {booking.from} → {booking.to}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Travel Date</p>
              <p className="font-medium text-foreground">{booking.traveldate}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Timing</p>
              <p className="font-medium text-foreground">
                {booking.departuretime} - {booking.arrivaltime}
              </p>
            </div>
          </div>
        </div>

        {/* Passenger Selection */}
        <div className="bg-card rounded-xl shadow-card p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Select Seats to Cancel
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Click on passengers to select them for cancellation
          </p>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="space-y-3">
            {passengers.map((passenger, index) => (
              <div
                key={index}
                onClick={() => handleSeatSelection(passenger.seatno)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedSeats.includes(passenger.seatno)
                    ? "border-destructive bg-destructive/5"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
                    <div>
                      <p className="text-xs text-muted-foreground">Name</p>
                      <p className="font-medium text-foreground">
                        {passenger.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Age</p>
                      <p className="font-medium text-foreground">
                        {passenger.age}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Gender</p>
                      <p className="font-medium text-foreground">
                        {passenger.gender}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Seat No.</p>
                      <p className="font-medium text-primary">
                        {passenger.seatno}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ml-4 ${
                      selectedSeats.includes(passenger.seatno)
                        ? "border-destructive bg-destructive"
                        : "border-border"
                    }`}
                  >
                    {selectedSeats.includes(passenger.seatno) && (
                      <X className="h-4 w-4 text-white" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Refund Summary */}
        {selectedSeats.length > 0 && (
          <div className="bg-card rounded-xl shadow-card p-6 mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Refund Summary
            </h2>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedSeats.length} seat(s) selected for cancellation
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Refund will be processed within 5-7 business days
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Refund Amount</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{refundAmount}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/my-bookings")}
            className="bg-card hover:bg-muted border border-border text-foreground py-3 rounded-xl font-medium transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={handleCancelClick}
            disabled={selectedSeats.length === 0}
            className="bg-destructive hover:bg-destructive/90 disabled:bg-muted disabled:cursor-not-allowed text-destructive-foreground py-3 rounded-xl font-medium transition-colors"
          >
            Cancel Selected Seats
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-xl shadow-lg max-w-md w-full p-6">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-foreground text-center mb-2">
              Confirm Cancellation
            </h3>
            <p className="text-muted-foreground text-center mb-6">
              Are you sure you want to cancel {selectedSeats.length} seat(s)?
              This action cannot be undone. A refund of ₹{refundAmount} will be
              initiated.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowModal(false)}
                disabled={isProcessing}
                className="bg-muted hover:bg-muted/80 text-foreground py-3 rounded-xl font-medium transition-colors"
              >
                No, Keep Booking
              </button>
              <button
                onClick={handleConfirmCancellation}
                disabled={isProcessing}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-destructive-foreground/30 border-t-destructive-foreground rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  "Yes, Cancel"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingCancellation;
