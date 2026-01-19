import { useEffect, useState } from "react";
import { Bus, Check } from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const DAYS_OF_WEEK = [
  { index: 0, short: "Sun" },
  { index: 1, short: "Mon" },
  { index: 2, short: "Tue" },
  { index: 3, short: "Wed" },
  { index: 4, short: "Thu" },
  { index: 5, short: "Fri" },
  { index: 6, short: "Sat" },
];

// Convert 24-hour time (HH:mm) → 12-hour format with AM/PM
const convertTo12Hour = (time24) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  let hours12 = hours % 12;
  if (hours12 === 0) hours12 = 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
};

// Convert 12-hour time → 24-hour (used only if needed later)
const convertTo24Hour = (time12) => {
  if (!time12) return "";
  const match = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return "";
  let [, hours, minutes, period] = match;
  hours = parseInt(hours, 10);
  if (period.toUpperCase() === "PM" && hours !== 12) hours += 12;
  if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, "0")}:${minutes}`;
};

const AddBus = () => {
  const [formData, setFormData] = useState({
    busName: "",
    busNumber: "",
    totalSeats: "",
    busType: "",
    basePrice: "",

    // 🔽 NEW (frontend-only for now)
    ogRoute: "",
    revRoute: "",
    ogDepartureTime: "",
    revDepartureTime: "",
    operatingDays: [],

    amenities: [],
  });

  const [ogTimeInput, setOgTimeInput] = useState("");
  const [revTimeInput, setRevTimeInput] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [route, setroute] = useState({});

  useEffect(() => {
    const featchRoute = async () => {
      await axios
        .get(`${import.meta.env.VITE_BASE_URI}/api/admin/route/get`, {
          withCredentials: true,
        })
        .then((res) => {
          if (res.data.success === true) {
            setroute(res.data);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    };
    featchRoute();
  }, []);

  const apiRoutes = route?.routeInfo || [];

  const routes = apiRoutes.map((r) => {
    return {
      id: r.id,
      name: r.stops.join(" → "),
    };
  });

  const amenitiesList = ["WiFi", "AC", "Charging"];
  const handleDayToggle = (dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(dayIndex)
        ? prev.operatingDays.filter((d) => d !== dayIndex)
        : [...prev.operatingDays, dayIndex].sort((a, b) => a - b),
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const validate = () => {
    const newErrors = {};

    const busNumberRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/;

    if (!formData.busName.trim()) newErrors.busName = "Bus name is required";

    if (!formData.busNumber.trim()) {
      newErrors.busNumber = "Bus number is required";
    } else if (!busNumberRegex.test(formData.busNumber.toUpperCase())) {
      newErrors.busNumber =
        "Bus number must follow CCNNCCNNNN format (e.g., GJ01AB1234)";
    }

    if (!formData.operatingDays || formData.operatingDays.length === 0) {
      newErrors.operatingDays = "Select at least one operating day";
    }
    if (!formData.totalSeats || formData.totalSeats <= 0)
      newErrors.totalSeats = "Valid seat count is required";

    if (!formData.ogDepartureTime)
      newErrors.ogDepartureTime = "OG departure time is required";

    if (!formData.revDepartureTime)
      newErrors.revDepartureTime = "REV departure time is required";

    if (!formData.basePrice) {
      newErrors.basePrice = "Base price is required";
    } else if (Number(formData.basePrice) <= 0) {
      newErrors.basePrice = "Base price must be greater than 0";
    } else if (Number(formData.basePrice) > 50) {
      newErrors.basePrice = "Base price seems too high";
    }

    if (!formData.ogRoute) newErrors.ogRoute = "Original route is required";

    if (!formData.revRoute) newErrors.revRoute = "Reverse route is required";

    if (
      formData.ogRoute &&
      formData.revRoute &&
      formData.ogRoute === formData.revRoute
    ) {
      newErrors.revRoute = "OG and REV routes must be different";
    }

    if (
      formData.ogDepartureTime &&
      formData.revDepartureTime &&
      formData.ogDepartureTime === formData.revDepartureTime
    ) {
      newErrors.revDepartureTime = "OG and REV times cannot be the same";
    }

    const seats = Number(formData.totalSeats);
    if (formData.busType === "") {
      newErrors.busType = "Please select bus type";
    }

    if (formData.busType === "sleeper") {
      if (seats % 6 !== 0) {
        newErrors.totalSeats = "Sleeper seats must be a multiple of 6";
      }
    }

    if (formData.busType === "seating") {
      if (seats % 5 !== 0) {
        newErrors.totalSeats = "Seating seats must be a multiple of 5";
      }
    }
    if (seats < 10) {
      newErrors.totalSeats = "Minimum 10 seats required";
    }

    if (seats > 60) {
      newErrors.totalSeats = "Maximum 60 seats allowed";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    setShowSuccess(false);

    const payload = {
      name: formData.busName,
      busnumber: formData.busNumber,
      totalseats: Number(formData.totalSeats),
      type: formData.busType,
      ogDeparturetime: formData.ogDepartureTime,
      baseprice: Number(formData.basePrice),
      routeId: formData.ogRoute,
      revRouteId: formData.revRoute,
      revDeparturetime: formData.revDepartureTime,
      days: formData.operatingDays,
    };

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus`,
        payload,
        { withCredentials: true }
      );
      if (res.data.success === true) {
        setShowSuccess(true);
        toast.success(res?.data?.message);
      } else {
        toast.error(res?.data?.message);
      }
    } catch (error) {
      console.error("Bus create error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to create bus. Please try again."
      );
    } finally {
      setFormData({
        busName: "",
        busNumber: "",
        totalSeats: "",
        busType: "",
        basePrice: "",
        ogRoute: "",
        revRoute: "",
        ogDepartureTime: "",
        revDepartureTime: "",
        operatingDays: [],
        amenities: [],
      });
      setIsSubmitting(false);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleOgTimeChange = (e) => {
    setOgTimeInput(e.target.value);
    setFormData((prev) => ({
      ...prev,
      ogDepartureTime: convertTo12Hour(e.target.value),
      departureTime: convertTo12Hour(e.target.value), // 🔑 keep backend working
    }));
  };

  const handleRevTimeChange = (e) => {
    setRevTimeInput(e.target.value);
    setFormData((prev) => ({
      ...prev,
      revDepartureTime: convertTo12Hour(e.target.value),
    }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <Toaster />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Add New Bus
        </h1>
        <p className="text-slate-600 mt-1">
          Fill in the details to add a new bus to the system.
        </p>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Bus added successfully!
          </p>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-6"
      >
        {/* Bus Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Bus Name
          </label>
          <input
            type="text"
            name="busName"
            value={formData.busName}
            onChange={handleChange}
            placeholder="Enter bus name"
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all ${
              errors.busName ? "border-rose-300 bg-rose-50" : "border-slate-300"
            }`}
          />
          {errors.busName && (
            <p className="mt-1 text-sm text-rose-600">{errors.busName}</p>
          )}
        </div>

        {/* Bus Number */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Bus Number
          </label>
          <input
            type="text"
            name="busNumber"
            value={formData.busNumber}
            onChange={handleChange}
            placeholder="e.g., TX-1234"
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all ${
              errors.busNumber
                ? "border-rose-300 bg-rose-50"
                : "border-slate-300"
            }`}
          />
          {errors.busNumber && (
            <p className="mt-1 text-sm text-rose-600">{errors.busNumber}</p>
          )}
        </div>

        {/* Total Seats & Bus Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Total Seats
            </label>
            <input
              type="number"
              name="totalSeats"
              value={formData.totalSeats}
              onChange={handleChange}
              placeholder="e.g., 40"
              min="1"
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all ${
                errors.totalSeats
                  ? "border-rose-300 bg-rose-50"
                  : "border-slate-300"
              }`}
            />
            {errors.totalSeats && (
              <p className="mt-1 text-sm text-rose-600">{errors.totalSeats}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Bus Type
            </label>
            <select
              name="busType"
              value={formData.busType}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
            >
              {/* <option value="" disabled>
                Select bus type
              </option> */}
              <option value="">Select bus type</option>
              <option value="seating">Seating</option>
              <option value="sleeper">Sleeper</option>
            </select>
          </div>
        </div>

        {/* Departure Time & Base Price */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Base Price (per KM)
          </label>
          <input
            type="number"
            name="basePrice"
            value={formData.basePrice}
            onChange={handleChange}
            placeholder="e.g., 2.5"
            min="0"
            step="0.1"
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${
              errors.basePrice
                ? "border-rose-300 bg-rose-50"
                : "border-slate-300"
            }`}
          />
          {errors.basePrice && (
            <p className="mt-1 text-sm text-rose-600">{errors.basePrice}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Operating Days
          </label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day.index}
                type="button"
                onClick={() => handleDayToggle(day.index)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                  formData.operatingDays.includes(day.index)
                    ? "bg-sky-600 border-sky-600 text-white"
                    : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                }`}
              >
                {day.short}
              </button>
            ))}
          </div>
          {errors.operatingDays && (
            <p className="mt-2 text-sm text-rose-600">{errors.operatingDays}</p>
          )}
        </div>
        {/* OG & REV Routes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Original Route (OG)
            </label>
            <select
              name="ogRoute"
              value={formData.ogRoute}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg"
            >
              <option value="">Select OG route</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Reverse Route (REV)
            </label>
            <select
              name="revRoute"
              value={formData.revRoute}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg"
            >
              <option value="">Select REV route</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              OG Departure Time
            </label>
            <input
              type="time"
              value={ogTimeInput}
              onChange={handleOgTimeChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${
                errors.ogDepartureTime
                  ? "border-rose-300 bg-rose-50"
                  : "border-slate-300"
              }`}
            />
            {formData.ogDepartureTime && (
              <p className="mt-1 text-xs text-slate-500">
                Formatted: {formData.ogDepartureTime}
              </p>
            )}
            {errors.ogDepartureTime && (
              <p className="mt-1 text-sm text-rose-600">
                {errors.ogDepartureTime}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              REV Departure Time
            </label>
            <input
              type="time"
              value={revTimeInput}
              onChange={handleRevTimeChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${
                errors.revDepartureTime
                  ? "border-rose-300 bg-rose-50"
                  : "border-slate-300"
              }`}
            />
            {formData.revDepartureTime && (
              <p className="mt-1 text-xs text-slate-500">
                Formatted: {formData.revDepartureTime}
              </p>
            )}
            {errors.revDepartureTime && (
              <p className="mt-1 text-sm text-rose-600">
                {errors.revDepartureTime}
              </p>
            )}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Amenities
          </label>
          <div className="flex flex-wrap gap-3">
            {amenitiesList.map((amenity) => (
              <label
                key={amenity}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-all ${
                  formData.amenities.includes(amenity)
                    ? "bg-sky-50 border-sky-300 text-sky-700"
                    : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(amenity)}
                  onChange={() => handleAmenityToggle(amenity)}
                  className="sr-only"
                />
                <span className="text-sm font-medium">{amenity}</span>
                {formData.amenities.includes(amenity) && (
                  <Check className="w-4 h-4" />
                )}
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 disabled:bg-sky-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Adding Bus...
              </>
            ) : (
              <>
                <Bus className="w-5 h-5" />
                Add Bus
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBus;
