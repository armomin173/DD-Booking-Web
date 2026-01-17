import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Bus, Clock, MapPin, Star, Users, Wifi, Wind, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const BusList = () => {
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // hardcoded for now (later replace with backend field)
  const formatOperatingDays = (days) => {
    if (!days || days.length === 0) return "Not specified";
    if (days.length === 7) return "Daily";
    return days
      .sort((a, b) => a - b)
      .map((d) => DAYS_SHORT[d])
      .join(", ");
  };

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const [bus, setbus] = useState([]);

  const source = searchParams.get("source") || "";
  const destination = searchParams.get("destination") || "";
  const date = searchParams.get("date") || "";
  useEffect(() => {
    const getBus = async () => {
      try {
        const from = source;
        const to = destination;

        const res = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/user/search`,
          { from, to }
        );

        // store API response

        setbus(res.data.buses);
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Failed to fetch bus data");
      }
    };
    getBus();
  }, []);

  // Mock bus data
  // const buses = [
  //   {
  //     id: 1,
  //     operator: "Express Travels",
  //     busType: "AC Sleeper",
  //     departure: "06:00 AM",
  //     arrival: "02:00 PM",
  //     duration: "8h 00m",
  //     price: 45,
  //     rating: 4.5,
  //     seatsAvailable: 12,
  //     amenities: ["wifi", "ac", "charging"],
  //   },
  //   {
  //     id: 2,
  //     operator: "Royal Cruiser",
  //     busType: "Volvo Multi-Axle",
  //     departure: "09:30 AM",
  //     arrival: "05:30 PM",
  //     duration: "8h 00m",
  //     price: 55,
  //     rating: 4.8,
  //     seatsAvailable: 8,
  //     amenities: ["wifi", "ac", "charging"],
  //   },
  //   {
  //     id: 3,
  //     operator: "City Link",
  //     busType: "AC Seater",
  //     departure: "11:00 AM",
  //     arrival: "07:00 PM",
  //     duration: "8h 00m",
  //     price: 35,
  //     rating: 4.2,
  //     seatsAvailable: 20,
  //     amenities: ["ac"],
  //   },
  //   {
  //     id: 4,
  //     operator: "Highway King",
  //     busType: "Non-AC Seater",
  //     departure: "02:00 PM",
  //     arrival: "10:00 PM",
  //     duration: "8h 00m",
  //     price: 25,
  //     rating: 3.9,
  //     seatsAvailable: 25,
  //     amenities: [],
  //   },
  //   {
  //     id: 5,
  //     operator: "Premium Lines",
  //     busType: "AC Sleeper 2+1",
  //     departure: "10:00 PM",
  //     arrival: "06:00 AM",
  //     duration: "8h 00m",
  //     price: 65,
  //     rating: 4.7,
  //     seatsAvailable: 5,
  //     amenities: ["wifi", "ac", "charging"],
  //   },
  // ];

  const getAmenityIcon = (amenity) => {
    switch (amenity) {
      case "wifi":
        return <Wifi className="h-4 w-4" />;
      case "ac":
        return <Wind className="h-4 w-4" />;
      case "charging":
        return <Zap className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const handleSeatNavigation = (busId, bus) => {
    if (role) {
      //  navigate(
      //     `/seat-selection/${busId}?source=${source}&destination=${destination}&date=${date}`
      //   );
      navigate(
        `/seat-selection/${busId}?source=${encodeURIComponent(
          source
        )}&destination=${encodeURIComponent(
          destination
        )}&date=${encodeURIComponent(date)}`,
        { state: bus }
      );
    } else {
      navigate("/login");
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

  if (!source || !destination || !date) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <Bus className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">
            No Search Parameters
          </h2>
          <p className="text-muted-foreground mb-6">
            Please search for buses from the home page.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary/30 min-h-screen bg-[#f7f8f9]">
      {/* Search Summary */}
      <div className="bg-[#1b4498] py-6 text-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-primary-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">{source}</span>
            </div>
            <span className="text-primary-foreground/60">→</span>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">{destination}</span>
            </div>
            <span className="text-primary-foreground/60">|</span>
            <span>
              {new Date(date).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-foreground">
            {bus.length} Buses Found
          </h1>
          <button
            onClick={() => navigate("/")}
            className="text-primary hover:text-primary/80 font-medium text-sm transition-colors text-blue-600"
          >
            Modify Search
          </button>
        </div>

        {/* Bus Cards */}
        <div className="space-y-4">
          {bus.map((bus) => {
            const operatingDays = [1, 2, 3, 4, 5]; // TEMP hardcoded
            return (
              <div
                key={bus.busId}
                className="bg-card rounded-xl shadow-card overflow-hidden bg-[#ffffff]"
              >
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Operator Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between lg:justify-start gap-4">
                        <div>
                          <h3 className="font-semibold text-lg text-foreground">
                            {bus.busname}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {bus.type}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 bg-[#dcfce7] text-green-700 px-2 py-1 rounded-md text-sm font-medium">
                          <Star className="h-4 w-4 fill-current" />4
                        </div>
                      </div>
                    </div>

                    {/* Time Info */}
                    <div className="flex items-center gap-6 lg:gap-8">
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">
                          {addFiveMinutes(bus.fromtime)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {source}
                        </p>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <Clock className="h-3 w-3" />
                          {bus.totaltime} 00m
                        </div>
                        <div className="w-20 mt-1.5 h-px bg-border relative bg-black">
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full bg-blue-600" />
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">
                          {addFiveMinutes(bus.totime)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {destination}
                        </p>
                      </div>
                    </div>

                    {/* Price & Book */}
                    <div className="flex items-center justify-between lg:flex-col lg:items-end gap-2">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-foreground">
                          ₹{Math.floor(bus.price)}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          {bus.availableseat} seats left
                        </div>
                      </div>
                      <button
                        onClick={() => handleSeatNavigation(bus.busId, bus)}
                        className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-2.5 bg-[#f59f0a] text-white rounded-lg font-semibold transition-colors shadow-sm"
                      >
                        Select Seats
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Operating Days:
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {formatOperatingDays(bus.operatingDays)}
                        </span>
                      </div>
                      {bus.amenities.length > 0 && (
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">
                            Amenities:
                          </span>
                          <div className="flex items-center gap-3">
                            {bus.amenities.map((amenity) => (
                              <div
                                key={amenity}
                                className="flex items-center gap-1 text-muted-foreground text-xs capitalize"
                              >
                                {getAmenityIcon(amenity)}
                                {amenity}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">
                      Amenities:
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-muted-foreground text-xs capitalize">
                        {getAmenityIcon("wifi")}
                        {"wifi"}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground text-xs capitalize">
                        {getAmenityIcon("ac")}
                        {"ac"}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground text-xs capitalize">
                        {getAmenityIcon("charging")}
                        {"charging"}
                      </div>
                    </div>
                  </div>
                </div> */}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BusList;
