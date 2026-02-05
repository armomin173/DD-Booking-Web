import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Route as RouteIcon, Check } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";

const convertTo12Hour = (time24) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  let hours12 = hours % 12;
  if (hours12 === 0) hours12 = 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
};

const DAYS_OF_WEEK = [
  { index: 0, short: "Sun" },
  { index: 1, short: "Mon" },
  { index: 2, short: "Tue" },
  { index: 3, short: "Wed" },
  { index: 4, short: "Thu" },
  { index: 5, short: "Fri" },
  { index: 6, short: "Sat" },
];

const AddTrip = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    routeId: "",
    busId: "",
    departureTime: "",
    operatingDays: [],
    minimumRevenue: "",
  });
  const [timeInput, setTimeInput] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [Rotes, setRotes] = useState([]);
  const [Bus, setBus] = useState([]);
  const ALL_DAYS = DAYS_OF_WEEK.map((d) => d.index);

  const [availableDays, setAvailableDays] = useState(ALL_DAYS);

  useEffect(() => {
    getRotes();
    getBus();
  }, []);

  useEffect(() => {
    if (!formData.operatingDays || !formData.departureTime || !formData.busId) {
      return;
    }

    const getRouteCondinaly = async () => {
      try {
        const payload = {
          busId: formData.busId,
          departureTime: formData.departureTime,
          days: formData.operatingDays,
        };
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/trip/filter`,
          payload,
          { withCredentials: true },
        );
        // setBus( response.data.buses.map((bus) => ({
        //     id: bus.busId,
        //     name: bus.busname,
        //   })),)
        setRotes(
          response.data.Routes.map((route) => ({
            id: route.routeId,
            route: route.route,
            days:route.days
          })),
        );
        if (response.data.Routes.length === 0) {
          const res = await axios.get(
            `${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,
            { withCredentials: true },
          );
          setRotes(res.data.routeInfo);
        }
      } catch (error) {
        setRotes([])
        console.log(error);
        const errorMessage = error.response.data.message || error.message;
        toast.error(`${errorMessage}`);
      }
    };
    getRouteCondinaly();
  }, [formData.busId, formData.operatingDays, formData.departureTime]);

  useEffect(() => {
    if (formData.routeId) {
      setFormData((prev) => ({
        ...prev,
        routeId: "",
      }));
    }
  }, [formData.busId, formData.departureTime]);

  useEffect(() => {
    if (!formData.routeId) {
      setAvailableDays(ALL_DAYS);
      setFormData((prev) => ({ ...prev, operatingDays: [] }));
      return;
    }

    const selectedRoute = Rotes.find((route) => route.id === formData.routeId);

    setAvailableDays(selectedRoute?.days || []);
    // setAvailableDays(selectedRoute?.days || []);
    //  const route =  Rotes.filter((route)=>( formData.routeId === route.id ))
    //  setAvailableDays(route.flatMap((r) => r.days) || [])
  }, [formData.routeId]);

  useEffect(() => {
    if (!availableDays || availableDays.length === 0) return;

    const invalidDays = formData.operatingDays.filter(
      (day) => !availableDays.includes(day),
    );

    if (invalidDays.length > 0) {
      // Remove invalid days
      setFormData((prev) => ({
        ...prev,
        operatingDays: prev.operatingDays.filter((day) =>
          availableDays.includes(day),
        ),
      }));

      const dayNames = DAYS_OF_WEEK.filter((d) => invalidDays.includes(d.index))
        .map((d) => d.short)
        .join(", ");

      toast.error(`These days are unavailable: ${dayNames}`);
    }
  }, [availableDays]);

  const getRotes = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,
        { withCredentials: true },
      );
      if (res.data.success === true) {
        // setRotes(res.data.routeInfo);
      }
    } catch (error) {
      toast.error(`${error.message}`);
    }
  };

  const getBus = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
        { withCredentials: true },
      );
      setBus(res.data.busInfo);
    } catch (error) {
      toast.error(`${error.message}`);
    }
  };
 
  const buses = Bus.map((bus) => ({
    id: bus.id,
    name: bus.name,
    number: bus.busnumber,
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleTimeChange = (e) => {
    setTimeInput(e.target.value);
    setFormData((prev) => ({
      ...prev,
      departureTime: convertTo12Hour(e.target.value),
    }));
    if (errors.departureTime)
      setErrors((prev) => ({ ...prev, departureTime: "" }));
  };

  const handleDayToggle = (dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(dayIndex)
        ? prev.operatingDays.filter((d) => d !== dayIndex)
        : [...prev.operatingDays, dayIndex].sort((a, b) => a - b),
    }));
    if (errors.operatingDays)
      setErrors((prev) => ({ ...prev, operatingDays: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.routeId) newErrors.routeId = "Please select a route";
    if (!formData.busId) newErrors.busId = "Please select a bus";
    if (!formData.departureTime)
      newErrors.departureTime = "Departure time is required";
    if (formData.operatingDays.length === 0)
      newErrors.operatingDays = "At least one operating day must be selected";
    if (!formData.minimumRevenue || parseFloat(formData.minimumRevenue) <= 0) {
      newErrors.minimumRevenue = "Valid minimum revenue is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = {
        routeId: formData.routeId,
        busId: formData.busId,
        departureTime: formData.departureTime,
        minimumRevenue: formData.minimumRevenue,
        days: formData.operatingDays,
      };
      setIsSubmitting(true);
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URI}/api/trip/`,
        payload,
        { withCredentials: true },
      );
      if (res.data.success === true) {
        setShowSuccess(true);
        setTimeout(() => {
          navigate("/admin/manage-trips");
        }, 3000);
      } else {
        toast.error(`${res?.data?.message}` || "Something Was Wrong!");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
      );
    } finally {
      setFormData({
        routeId: "",
        busId: "",
        departureTime: "",
        operatingDays: [],
        minimumRevenue: "",
      });
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    formData.routeId &&
    formData.busId &&
    formData.departureTime &&
    formData.operatingDays.length > 0 &&
    formData.minimumRevenue &&
    parseFloat(formData.minimumRevenue) > 0;

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <RouteIcon className="w-7 h-7 text-sky-600" />
          Add Trip
        </h1>
        <p className="text-slate-600 mt-1">
          Create a new trip by assigning a bus to a route.
        </p>
      </div>

      {showSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Trip added successfully! Redirecting...
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-6"
      >
        {/* Operating Days */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Operating Days
          </label>
          <div className="flex flex-wrap gap-2">
            {" "}
            {DAYS_OF_WEEK.map((day) => {
              const isAvailable = availableDays?.includes(day.index);
              const isSelected = formData?.operatingDays?.includes(day.index);

              return (
                <button
                  key={day.index}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    if (!isAvailable) return;
                    handleDayToggle(day.index);
                  }}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${!isAvailable ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed" : isSelected ? "bg-sky-600 border-sky-600 text-white" : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"} `}
                >
                  {" "}
                  {day.short}{" "}
                </button>
              );
            })}{" "}
          </div>

          {errors.operatingDays && (
            <p className="mt-2 text-sm text-rose-600">{errors.operatingDays}</p>
          )}
        </div>

        {/* Bus Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Select Bus
          </label>
          <select
            name="busId"
            value={formData.busId}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white ${
              errors.busId ? "border-rose-300 bg-rose-50" : "border-slate-300"
            }`}
          >
            <option value="">Select a bus</option>
            {buses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.name} ({bus.number})
              </option>
            ))}
          </select>
          {errors.busId && (
            <p className="mt-1 text-sm text-rose-600">{errors.busId}</p>
          )}
        </div>

        {/* Departure Time */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Departure Time
          </label>
          <input
            type="time"
            value={timeInput}
            onChange={handleTimeChange}
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${
              errors.departureTime
                ? "border-rose-300 bg-rose-50"
                : "border-slate-300"
            }`}
          />
          {formData.departureTime && (
            <p className="mt-1 text-xs text-slate-500">
              Formatted: {formData.departureTime}
            </p>
          )}
          {errors.departureTime && (
            <p className="mt-1 text-sm text-rose-600">{errors.departureTime}</p>
          )}
        </div>

        {/* Route Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Select Route
          </label>
          <select
            name="routeId"
            value={formData.routeId}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none bg-white ${
              errors.routeId ? "border-rose-300 bg-rose-50" : "border-slate-300"
            }`}
          >
            <option value="">Select a route</option>
            {Rotes.map((route) => (
              <option key={route.id} value={route.id}>
                {route.route} -{" "}
                {route.days
                  .map((i) => DAYS_OF_WEEK.find((d) => d.index === i)?.short)
                  .filter(Boolean)
                  .join(", ")}
              </option>
            ))}
          </select>
          {errors.routeId && (
            <p className="mt-1 text-sm text-rose-600">{errors.routeId}</p>
          )}
        </div>

        {/* Minimum Revenue */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Minimum Revenue (₹)
          </label>
          <input
            type="number"
            name="minimumRevenue"
            value={formData.minimumRevenue}
            onChange={handleChange}
            placeholder="e.g., 5000"
            min="1"
            step="1"
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${
              errors.minimumRevenue
                ? "border-rose-300 bg-rose-50"
                : "border-slate-300"
            }`}
          />
          <p className="mt-1 text-xs text-slate-500">
            Minimum revenue threshold for profit comparison
          </p>
          {errors.minimumRevenue && (
            <p className="mt-1 text-sm text-rose-600">
              {errors.minimumRevenue}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting || !isFormValid}
            className="w-full py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 disabled:bg-sky-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Adding Trip...
              </>
            ) : (
              <>
                <RouteIcon className="w-5 h-5" />
                Add Trip
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddTrip;
