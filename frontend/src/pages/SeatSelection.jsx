import { useContext, useEffect, useState, useRef } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { User, AlertCircle, Armchair, BedDouble } from "lucide-react";
import { useBeforeUnload } from "../hooks/useBeforeUnload";
import axios from "axios";
import { AllSeatContext } from "../context/AllSeatContext";

const SeatSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = sessionStorage.getItem("role");
  const { state } = useLocation();

  const { seatData, loadingSeats, setid } = useContext(AllSeatContext);
  const [heldSeats, setHeldSeats] = useState([]);
   const [searchParams] = useSearchParams();
  const seatTimersRef = useRef({});

  useEffect(() => {
    setid(state.busId);
  }, [state.busId]);

  console.log(state);
  const date = searchParams.get("date");
  //   const fetchSeats = async () => {
  //     try {
  //       const busId =  state.busId;

  //       const res = await axios.get(
  //         `${import.meta.env.VITE_BASE_URI}/api/ticket/${busId}`
  //       );
  //       // const result = await res.json();

  //       /**
  //        * Expected API response:
  //        * result.data.totalSeats
  //        * result.data.bookedSeats -> array
  //        */

  //       //     const totalSeats =
  //       //       res.data.totalSeats || state.availableseat;

  //       //     const bookedSeats =
  //       //       res.data.bookedSeats || [];

  //       //     const seats = Array.from(
  //       //       { length: totalSeats },
  //       //       (_, index) => {
  //       //         const seatNo = index + 1;
  //       //         return {
  //       //           seatNo,
  //       //           status: bookedSeats.includes(seatNo)
  //       //             ? "Booked"
  //       //             : "Available",
  //       //         };
  //       //       }
  //       //     );

  //       //     setSeatData(
  //       // res.data.seats.map(seat => ({
  //       //   seatNo: seat.seatNo,
  //       //   status: seat.isBooked ? "Booked" : "Available"
  //       // }))
  //       // );
  //     } catch (error) {
  //       console.error("Failed to fetch seats:", error);
  //     } finally {
  //       setLoadingSeats(false);
  //     }
  //   };

  //   fetchSeats();
  // }, [busData.id, state.busId, state.availableseat]);

  useBeforeUnload(true);
  const getSeatByNo = (seatNo) => {
    return seatData.find((seat) => seat.seatNo === seatNo);
  };

  const startReleaseTimer = (seatNo) => {
    seatTimersRef.current[seatNo] = setTimeout(async () => {
      await releaseSeatApi(seatNo);

      setHeldSeats((prev) => prev.filter((s) => s !== seatNo));
      setSelectedSeats((prev) => prev.filter((s) => s !== seatNo));

      delete seatTimersRef.current[seatNo];
    }, 60 * 2000);
  };

  const stopReleaseTimer = (seatNo) => {
    if (seatTimersRef.current[seatNo]) {
      clearTimeout(seatTimersRef.current[seatNo]);
      delete seatTimersRef.current[seatNo];
    }
  };

  const addFiveMinutes = (time) => {
    const [timePart, meridian] = time.split(" "); // "11:15", "PM"
    let [hours, minutes] = timePart.split(":").map(Number);

    if (meridian === "PM" && hours !== 12) hours += 12;
    if (meridian === "AM" && hours === 12) hours = 0;

    const date = new Date();
    date.setHours(hours);
    date.setMinutes(minutes + 5);

    let newHours = date.getHours();
    const newMinutes = date.getMinutes().toString().padStart(2, "0");
    const newMeridian = newHours >= 12 ? "PM" : "AM";

    newHours = newHours % 12 || 12;

    return `${newHours}:${newMinutes} ${newMeridian}`;
  };

  const busData = location.state?.bus || {
    id: state.busId,
    operator: state.busname,
    busNumber: "QB-1234",
    type: state.type, // 'Seating' or 'Sleeper'
    from: state.from,
    to: state.to,
    departure: addFiveMinutes(state.fromtime),
    arrival: addFiveMinutes(state.totime),
    date: new Date().toLocaleDateString(),
    price: Math.floor(state.price),
  };

  // Mock seat data - dynamic based on bus type
  // const generateMockSeats = (busType) => {
  //   if (busType === 'Sleeper') {
  //     // Sleeper: 2 left + 4 right (upper/lower) = 6 per row, ~5 rows = 30 seats
  //     const seats = [];
  //     for (let i = 1; i <= 30; i++) {
  //       const bookedSeats = [2, 5, 8, 14, 19, 23, 27];
  //       seats.push({
  //         seatNo: i,
  //         status: bookedSeats.includes(i) ? 'Booked' : 'Available'
  //       });
  //     }
  //     return seats;
  //   } else {
  //     // Seating: 2 left + 3 right = 5 per row, ~8 rows = 40 seats
  //     const seats = [];
  //     for (let i = 1; i <= 40; i++) {
  //       const bookedSeats = [3, 7, 12, 18, 23, 28, 33, 38];
        // seats.push({
        //   seatNo: i,
        //   status: bookedSeats.includes(i) ? 'Booked' : 'Available'
  //       });
  //     }
  //     return seats;
  //   }
  // };

  // const [seatData] = useState(generateMockSeats(busData.type));
console.log(state);

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([
    {
      name: "",
      age: 0,
      gender: "",
    },
  ]);
  const [errors, setErrors] = useState({});
  const [seatLoading, setSeatLoading] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);

  console.log(selectedSeatIds);

  const startSeatLoading = (seatNo) => {
    setSeatLoading((prev) => [...new Set([...prev, seatNo])]);
  };

  const stopSeatLoading = (seatNo) => {
    setSeatLoading((prev) => prev.filter((s) => s !== seatNo));
  };

  const isSeatLoading = (seatNo) => seatLoading.includes(seatNo);

  const handleSeatClick = async (seatNo) => {
    const status = getSeatStatus(seatNo);
    const seatId = getSeatIdBySeatNo(seatNo);

    if (!seatId) return;
    if (status === "booked" || isSeatLoading(seatNo)) return;

    // 🔁 UNSELECT
    if (status === "selected") {
      startSeatLoading(seatNo);

      stopReleaseTimer(seatNo);
      await releaseSeatApi(seatNo);

      setHeldSeats((prev) => prev.filter((s) => s !== seatNo));
      setSelectedSeats((prev) => prev.filter((s) => s !== seatNo));

      // ✅ REMOVE seatId
      setSelectedSeatIds((prev) => prev.filter((id) => id !== seatId));

      stopSeatLoading(seatNo);
      return;
    }

    // ✅ AVAILABLE → HOLD
    startSeatLoading(seatNo);

    const result = await holdSeatApi(seatNo);
    if (!result) {
      stopSeatLoading(seatNo);
      alert("Seat already taken");
      return;
    }

    setHeldSeats((prev) => [...prev, seatNo]);
    setSelectedSeats((prev) => [...prev, seatNo]);

    // ✅ ADD seatId
    setSelectedSeatIds((prev) => [...prev, seatId]);

    startReleaseTimer(seatNo);
    stopSeatLoading(seatNo);
  };

  const handlePassengerChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const getSeatIdBySeatNo = (seatNo) => {
    return seatData.find((s) => s.seatNo === seatNo)?.seatId;
  };

  // const validatePassengers = () => {
  //   const newErrors = {};

  //   if (selectedSeats.length === 0) {
  //     newErrors.general = "Please select at least one seat";
  //     setErrors(newErrors);
  //     return false;
  //   }

  //   selectedSeats.forEach((seat) => {
  //     const passenger = passengers[seat];
  //     if (!passenger.name.trim()) {
  //       newErrors[`${seat}-name`] = "Name is required";
  //     }
  //     if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
  //       newErrors[`${seat}-age`] = "Valid age is required";
  //     }
  //     if (!passenger.gender) {
  //       newErrors[`${seat}-gender`] = "Gender is required";
  //     }
  //   });

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  const handleProceedToPayment = () => {
    if (!role) {
      navigate("/login");
      return;
    }

    // if (!validatePassengers()) return;
    const payload = {
      busId: state.busId,
      from: state.from,
      to: state.to,
      price: state.price,
      seats: selectedSeatIds,
      passengers,
      ticketdate:date
    };
    const res = axios.post(
      `${import.meta.env.VITE_BASE_URI}/api/ticket/`,
      payload,
      { withCredentials: true }
    )
    console.log(res);

     const bookingData = {
       bus: busData,
       selectedSeats: selectedSeats.sort((a, b) => a - b),
       passengers: selectedSeats.map((seat) => ({
         ...passengers[seat],
         seatNumber: seat,
       })),
       totalAmount: selectedSeats.length * busData.price,
     };
     setPassengers({
       name: "",
       age: 0,
       gender: "",
     });
     navigate("/payment", { state: { bookingData } });
   
  };
  const getSeatStatus = (seatNo) => {
    const seat = seatData.find((s) => s.seatNo === seatNo);

    if (seat?.status === "booked") return "booked";

    if (seat?.status === "hold") return "hold"; // ✅ SERVER HOLD

    if (heldSeats.includes(seatNo)) return "selected"; // ✅ USER HOLD

    return "available";
  };

  const totalAmount = selectedSeats.length * busData.price;

  const renderSeatIcon = (seatNo, type) => {
    const status = getSeatStatus(seatNo);
    const isDisabled = status === "booked";
    const isSelected = status === "selected";

    const base =
      "relative flex flex-col items-center justify-center rounded-lg transition-all";

    const size =
      type === "sleeper"
        ? "w-14 h-8 sm:w-16 sm:h-10"
        : "w-10 h-10 sm:w-12 sm:h-12";

    const color =
      status === "booked"
        ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
        : status === "hold"
          ? "bg-primary text-white cursor-not-allowed"
          : isSelected
            ? "bg-primary text-primary-foreground shadow-button"
            : "bg-card border-2 border-border hover:border-primary cursor-pointer";

    const Icon = type === "sleeper" ? BedDouble : Armchair;
    return (
      <button
        key={seatNo}
        disabled={isDisabled}
        onClick={() => handleSeatClick(seatNo)}
        className={`${base} ${size} ${color}`}
        title={`Seat ${seatNo} - ${status}`}
      >
        {isSeatLoading(seatNo) ? (
          <span className="text-xs animate-spin">⏳</span>
        ) : (
          <>
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{seatNo}</span>
          </>
        )}
      </button>
    );
  };

  // Seating Bus Layout: 2 left | aisle | 3 right
  const renderSeatingLayout = () => {
    const seatsPerRow = 5;
    const totalRows = Math.ceil(seatData.length / seatsPerRow);

    return (
      <div className="space-y-2">
        {Array.from({ length: totalRows }, (_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex gap-2 items-center justify-center"
          >
            {/* Left side - 2 seats */}
            {[0, 1].map((col) => {
              const seatNo = rowIndex * seatsPerRow + col + 1;
              if (seatNo > seatData.length)
                return <div key={col} className="w-10 h-10 sm:w-12 sm:h-12" />;
              return renderSeatIcon(seatNo, "seating");
            })}

            {/* Aisle */}
            <div className="w-6 sm:w-10 flex items-center justify-center">
              <div className="w-px h-8 bg-border"></div>
            </div>

            {/* Right side - 3 seats */}
            {[2, 3, 4].map((col) => {
              const seatNo = rowIndex * seatsPerRow + col + 1;
              if (seatNo > seatData.length)
                return <div key={col} className="w-10 h-10 sm:w-12 sm:h-12" />;
              return renderSeatIcon(seatNo, "seating");
            })}
          </div>
        ))}
      </div>
    );
  };

  // Sleeper Bus Layout: 2 left (upper/lower) | aisle | 4 right (upper/lower)
  const renderSleeperLayout = () => {
    const seatsPerRow = 6;
    const totalRows = Math.ceil(seatData.length / seatsPerRow);

    return (
      <div className="space-y-6">
        {/* Upper Deck */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2 text-center">
            Upper Deck
          </p>
          <div className="space-y-2">
            {Array.from({ length: totalRows }, (_, rowIndex) => {
              const upperLeftStart = rowIndex * seatsPerRow;
              const upperSeats = [
                upperLeftStart + 1,
                upperLeftStart + 4,
                upperLeftStart + 5,
              ];

              return (
                <div
                  key={`upper-${rowIndex}`}
                  className="flex gap-2 items-center justify-center"
                >
                  {/* Left upper - 1 seat */}
                  {upperSeats[0] <= seatData.length ? (
                    renderSeatIcon(upperSeats[0], "sleeper")
                  ) : (
                    <div className="w-14 h-8 sm:w-16 sm:h-10" />
                  )}

                  {/* Aisle */}
                  <div className="w-6 sm:w-10 flex items-center justify-center">
                    <div className="w-px h-6 bg-border"></div>
                  </div>

                  {/* Right upper - 2 seats */}
                  {upperSeats
                    .slice(1)
                    .map((seatNo, idx) =>
                      seatNo <= seatData.length ? (
                        renderSeatIcon(seatNo, "sleeper")
                      ) : (
                        <div key={idx} className="w-14 h-8 sm:w-16 sm:h-10" />
                      )
                    )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Deck Separator */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-border"></div>
          <span className="text-xs text-muted-foreground">Deck Separator</span>
          <div className="flex-1 h-px bg-border"></div>
        </div>

        {/* Lower Deck */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2 text-center">
            Lower Deck
          </p>
          <div className="space-y-2">
            {Array.from({ length: totalRows }, (_, rowIndex) => {
              const lowerLeftStart = rowIndex * seatsPerRow;
              const lowerSeats = [
                lowerLeftStart + 2,
                lowerLeftStart + 3,
                lowerLeftStart + 6,
              ];

              return (
                <div
                  key={`lower-${rowIndex}`}
                  className="flex gap-2 items-center justify-center"
                >
                  {/* Left lower - 1 seat */}
                  {lowerSeats[0] <= seatData.length ? (
                    renderSeatIcon(lowerSeats[0], "sleeper")
                  ) : (
                    <div className="w-14 h-8 sm:w-16 sm:h-10" />
                  )}

                  {/* Aisle */}
                  <div className="w-6 sm:w-10 flex items-center justify-center">
                    <div className="w-px h-6 bg-border"></div>
                  </div>

                  {/* Right lower - 2 seats */}
                  {lowerSeats
                    .slice(1)
                    .map((seatNo, idx) =>
                      seatNo <= seatData.length ? (
                        renderSeatIcon(seatNo, "sleeper")
                      ) : (
                        <div key={idx} className="w-14 h-8 sm:w-16 sm:h-10" />
                      )
                    )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (loadingSeats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground text-sm">Loading seats...</p>
      </div>
    );
  }

  const holdSeatApi = async (seatNo) => {
    try {
      const busId = state?.busId;
      const seat = getSeatByNo(seatNo);
      console.log(seatNo);
      console.log(busId);

      const res = await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/ticket/${busId}/${seat.seatId}`,
        {},
        { withCredentials: true }
      );
      console.log(res);

      return res.data; // success response
    } catch (error) {
      console.error("Seat hold failed:", error);
      return null;
    }
  };

  const releaseSeatApi = async (seatNo) => {
    try {
      const busId = state?.busId;
      const seat = getSeatByNo(seatNo);

      await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/ticket/${busId}/${seat.seatId}`,
        {},
        { withCredentials: true }
      );

      return true;
    } catch (error) {
      console.error("Seat release failed:", error);
      return false;
    }
  };

  // useEffect(() => {
  //   const handleUnload = () => {
  //     selectedSeats.forEach((seatNo) => {
  //       releaseSeatApi(seatNo);
  //     });
  //   };

  //   window.addEventListener("beforeunload", handleUnload);

  //   return () => {
  //     window.removeEventListener("beforeunload", handleUnload);
  //   };
  // }, [selectedSeats]);

  // useEffect(() => {
  //   const handleVisibilityChange = () => {
  //     if (document.visibilityState === "hidden") {
  //       selectedSeats.forEach((seatNo) => {
  //         releaseSeatApi(seatNo);
  //       });
  //     }
  //   };

  //   document.addEventListener("visibilitychange", handleVisibilityChange);

  //   return () => {
  //     document.removeEventListener("visibilitychange", handleVisibilityChange);
  //   };
  // }, [selectedSeats]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-2">Select Seats</h1>
      <p className="text-muted-foreground mb-6">
        {busData.operator} • {busData.from} → {busData.to} • {busData.date}
      </p>

      {errors.general && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-destructive">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">{errors.general}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Seat Layout Section */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-xl shadow-card p-6">
            {/* Bus Type Badge */}
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                {busData.type === "Sleeper" ? (
                  <BedDouble className="h-4 w-4" />
                ) : (
                  <Armchair className="h-4 w-4" />
                )}
                {busData.type} Bus
              </span>
              <span className="text-sm text-muted-foreground">
                {seatData.length} seats
              </span>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-card border-2 border-border flex items-center justify-center">
                  {busData.type === "Sleeper" ? (
                    <BedDouble className="h-3 w-3" />
                  ) : (
                    <Armchair className="h-3 w-3" />
                  )}
                </div>
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center">
                  {busData.type === "Sleeper" ? (
                    <BedDouble className="h-3 w-3" />
                  ) : (
                    <Armchair className="h-3 w-3" />
                  )}
                </div>
                <span className="text-sm text-muted-foreground">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-muted opacity-50 flex items-center justify-center">
                  {busData.type === "Sleeper" ? (
                    <BedDouble className="h-3 w-3" />
                  ) : (
                    <Armchair className="h-3 w-3" />
                  )}
                </div>
                <span className="text-sm text-muted-foreground">Booked</span>
              </div>
            </div>

            {/* Driver Section */}
            <div className="flex justify-end mb-4 pr-2">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <span className="text-xs text-muted-foreground">🚌</span>
              </div>
            </div>

            {/* Seat Layout */}
            <div className="flex justify-center overflow-x-auto pb-4">
              <div className="inline-block min-w-max">
                {busData.type === "Sleeper"
                  ? renderSleeperLayout()
                  : renderSeatingLayout()}
              </div>
            </div>
          </div>

          {/* Passenger Details */}
          {selectedSeats.length > 0 && (
            <div className="bg-card rounded-xl shadow-card p-6 mt-6">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Passenger Details
              </h2>

              <div className="space-y-6">
                {selectedSeats
                  .sort((a, b) => a - b)
                  .map((seat, index) => (
                    <div key={seat} className="p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm font-medium text-primary mb-3">
                        Seat {seat}
                      </p>
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm text-muted-foreground mb-1">
                            Name
                          </label>
                          <input
                            type="text"
                            value={passengers[index]?.name || ""}
                            onChange={(e) =>
                              handlePassengerChange(
                                index,
                                "name",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${errors[`${seat}-name`]
                                ? "border-destructive"
                                : "border-border"
                              }`}
                            placeholder="Full Name"
                          />
                          {errors[`${seat}-name`] && (
                            <p className="text-xs text-destructive mt-1">
                              {errors[`${seat}-name`]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-muted-foreground mb-1">
                            Age
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="120"
                            value={passengers[index]?.age || ""}
                            onChange={(e) =>
                              handlePassengerChange(
                                index,
                                "age",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${errors[`${seat}-age`]
                                ? "border-destructive"
                                : "border-border"
                              }`}
                            placeholder="Age"
                          />
                          {errors[`${seat}-age`] && (
                            <p className="text-xs text-destructive mt-1">
                              {errors[`${seat}-age`]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-muted-foreground mb-1">
                            Gender
                          </label>
                          <select
                            value={passengers[index]?.gender || ""}
                            onChange={(e) =>
                              handlePassengerChange(
                                index,
                                "gender",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${errors[`${seat}-gender`]
                                ? "border-destructive"
                                : "border-border"
                              }`}
                          >
                            <option value="">Select</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                          </select>
                          {errors[`${seat}-gender`] && (
                            <p className="text-xs text-destructive mt-1">
                              {errors[`${seat}-gender`]}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-xl shadow-card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Booking Summary
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Bus</span>
                <span className="text-foreground font-medium">
                  {busData.busNumber}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type</span>
                <span className="text-foreground">{busData.type}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Route</span>
                <span className="text-foreground">
                  {busData.from} → {busData.to}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date</span>
                <span className="text-foreground">{busData.date}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Time</span>
                <span className="text-foreground">
                  {busData.departure} - {busData.arrival}
                </span>
              </div>
            </div>

            <div className="border-t border-border pt-4 mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Selected Seats</span>
                <span className="text-foreground font-medium">
                  {selectedSeats.length > 0
                    ? selectedSeats.sort((a, b) => a - b).join(", ")
                    : "None"}
                </span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Price per seat</span>
                <span className="text-foreground">₹{busData.price}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Seats</span>
                <span className="text-foreground">{selectedSeats.length}</span>
              </div>
            </div>

            <div className="border-t border-border pt-4 mb-6">
              <div className="flex justify-between">
                <span className="text-foreground font-semibold">
                  Total Amount
                </span>
                <span className="text-xl font-bold text-primary">
                  ₹{totalAmount}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedToPayment}
              disabled={selectedSeats.length === 0}
              className="w-full bg-primary hover:bg-primary/90 disabled:bg-muted disabled:cursor-not-allowed text-primary-foreground py-3 rounded-xl font-semibold transition-colors shadow-button flex items-center justify-center gap-2"
            >
              Proceed to Payment
            </button>

            {!role && (
              <p className="text-xs text-muted-foreground text-center mt-3">
                You'll need to login to complete the booking
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
