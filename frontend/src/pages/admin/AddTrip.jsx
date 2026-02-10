import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Route as RouteIcon, Check } from "lucide-react";
import { employeeData, getDrivers, getConductors } from "../../data/employees";
import { useMemo } from "react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";
import EmployeeSearchDropdown from "../../components/admin/EmployeeSearchDropdown";
import AppDropdown from "../../components/AppDropdown";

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
  const [employees, setEmployees] = useState([]);
  const drivers = useMemo(() => getDrivers(employees), [employees]);
  const conductors = useMemo(() => getConductors(employees), [employees]);

  const [formData, setFormData] = useState({
    routeId: "",
    busId: "",
    driverId: "",
    conductorId: "",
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
    // getBus();
    getEmployees();
    // setEmployees(employeeData);
  }, []);

  useEffect(() => {
    if (
      !formData.operatingDays ||
      !formData.departureTime ||
      !formData.routeId
    ) {
      return;
    }

    const getBusCondinaly = async () => {
      try {
        const payload = {
          routeId: formData.routeId,
          departureTime: formData.departureTime,
          days: formData.operatingDays,
        };
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/trip/filterbus`,
          payload,
          { withCredentials: true },
        );
        setBus(
          response.data.buses.map((bus) => ({
            id: bus.busId,
            name: bus.name,
            days: bus.days,
            number: bus.busnumber,
          })),
        );
        // setRotes(
        //   response.data.Routes.map((route) => ({
        //     id: route.routeId,
        //     route: route.route,
        //     days: route.days,
        //   })),
        // );
        // if (response.data.Routes.length === 0) {
        //   const res = await axios.get(
        //     `${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,
        //     { withCredentials: true },
        //   );
        //   setRotes(res.data.routeInfo);
        // }
      } catch (error) {
        const errorMessage = error.response.data.message || error.message;
        toast.error(`${errorMessage}`);
      }
    };
    getBusCondinaly();
  }, [formData.routeId, formData.operatingDays, formData.departureTime]);

  // useEffect(() => {
  //   if (formData.routeId) {
  //     setFormData((prev) => ({
  //       ...prev,
  //       routeId: "",
  //     }));
  //   }
  // }, [formData.busId, formData.departureTime]);

  // useEffect(() => {
  //   // If a route is selected, we restrict days to that route's capability
  //   if (formData.routeId) {
  //     const selectedRoute = Rotes.find(
  //       (route) => route.id === formData.routeId,
  //     );
  //     setAvailableDays(selectedRoute?.days || []);
  //   } else {
  //     // If NO route is selected, all days are available to be clicked
  //     // to help filter the routes!
  //     setAvailableDays(ALL_DAYS);
  //   }
  // }, [formData.routeId, Rotes]);

  // useEffect(() => {
  //   if (!availableDays || availableDays.length === 0) return;

  //   const invalidDays = formData.operatingDays.filter(
  //     (day) => !availableDays.includes(day),
  //   );

  //   if (invalidDays.length > 0) {
  //     // Remove invalid days
  //     setFormData((prev) => ({
  //       ...prev,
  //       operatingDays: prev.operatingDays.filter((day) =>
  //         availableDays.includes(day),
  //       ),
  //     }));

  //     const dayNames = DAYS_OF_WEEK.filter((d) => invalidDays.includes(d.index))
  //       .map((d) => d.short)
  //       .join(", ");

  //     toast.error(`These days are unavailable: ${dayNames}`);
  //   }
  // }, [availableDays]);

  useEffect(() => {
    if (
      !formData.operatingDays ||
      !formData.departureTime ||
      !formData.routeId
    ) {
      return;
    }

    const getRouteCondinaly = async () => {
      try {
        const payload = {
          departureTime: formData.departureTime,
          days: formData.operatingDays,
        };
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/trip/filterbus`,
          payload,
          { withCredentials: true },
        );
        // setBus( response.data.buses.map((bus) => ({
        //     id: bus.busId,
        //     name: bus.busname,
        //   })),)
        setRotes(
          response.data.routes.map((route) => ({
            id: route.routeId,
            route: route.route,
            days: route.days,
          })),
        );
      } catch (error) {
        console.log(error);

        const errorMessage = error.response.data.message || error.message;
        toast.error(`${errorMessage}`);
      }
    };
    getRouteCondinaly();
  }, [formData.routeId, formData.operatingDays, formData.departureTime]);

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

  const getRotes = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,
        { withCredentials: true },
      );
      if (res.data.success === true) {
        setRotes(res.data.routeInfo);
      }
    } catch (error) {
      const errorMessage = error.response.data.message || error.message;
      toast.error(`${errorMessage}`);
    }
  };

  const getEmployees = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/emp/getemps`,
        { withCredentials: true },
      );
      setEmployees(
        response?.data?.emps?.map((emp) => ({
          id: emp._id,
          name: emp.name,
          phone: emp.phone,
          city: emp.city,
          role: emp.role,
        })),
      );
    } catch (error) {
      const errorMessage = error.response.data.message || error.message;
      toast.error(`${errorMessage}`);
    }
  };

  // const getBus = async () => {
  //   try {
  //     const res = await axios.get(
  //       `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
  //       { withCredentials: true },
  //     );
  //     // setBus(res.data.busInfo);
  //   } catch (error) {
  //     toast.error(`${error.message}`);
  //   }
  // };

  // const buses = Bus.map((bus) => ({
  //   id: bus.id,
  //   name: bus.name,
  //   number: bus.busnumber,
  // }));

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
    if (!formData.driverId) newErrors.driverId = "Please select a driver";
    if (!formData.conductorId)
      newErrors.conductorId = "Please select a conductor";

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
        driverId: formData.driverId,
        conductorId: formData.conductorId,
      };
      setIsSubmitting(true);
      console.log(payload);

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
        driverId: "",
        conductorId: "",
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
    formData.driverId &&
    formData.conductorId &&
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
            {DAYS_OF_WEEK.map((day) => {
              ``;
              const isAvailable = availableDays.includes(day.index);
              const isSelected = formData.operatingDays.includes(day.index);

              return (
                <button
                  key={day.index}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => isAvailable && handleDayToggle(day.index)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all
    ${
      !isAvailable
        ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
        : isSelected
          ? "bg-sky-600 border-sky-600 text-white"
          : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
    }
  `}
                >
                  {day.short}
                </button>
              );
            })}
          </div>

          {errors.operatingDays && (
            <p className="mt-2 text-sm text-rose-600">{errors.operatingDays}</p>
          )}
        </div>

        {/* Route Selection */}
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
                className={`px-4 py-2 rounded-lg border text-xs font-medium transition-all ${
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
          <AppDropdown
            options={Rotes.map((route) => ({
              value: String(route.id),
              label: route.route,
            }))}
            value={formData.routeId}
            onChange={(val) => {
              setFormData((prev) => ({ ...prev, routeId: val }));
              if (errors.routeId)
                setErrors((prev) => ({ ...prev, routeId: "" }));
            }}
            placeholder="Select a route"
            hasError={!!errors.routeId}
          />
          {errors.routeId && (
            <p className="mt-1 text-sm text-rose-600">{errors.routeId}</p>
          )}
        </div>

        {/* Bus Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Select Bus
          </label>
          <AppDropdown
            options={Bus.map((bus) => ({
              value: String(bus.id),
              label: `${bus.name} (${bus.number})`,
            }))}
            value={formData.busId}
            onChange={(val) => {
              setFormData((prev) => ({ ...prev, busId: val }));
              if (errors.busId) setErrors((prev) => ({ ...prev, busId: "" }));
            }}
            placeholder={
              !Bus || Bus.length === 0
                ? "First select day, time and route"
                : "Select a bus"
            }
            hasError={!!errors.busId}
          />

          {errors.busId && (
            <p className="mt-1 text-sm text-rose-600">{errors.busId}</p>
          )}
        </div>

        <EmployeeSearchDropdown
          label="Select Driver"
          employees={drivers}
          value={formData.driverId}
          onChange={(id) => {
            setFormData((prev) => ({ ...prev, driverId: id }));
            if (errors.driverId)
              setErrors((prev) => ({ ...prev, driverId: "" }));
          }}
          placeholder="Search and select a driver..."
          emptyMessage="No drivers available"
          hasError={!!errors.driverId}
          errorMessage={errors.driverId}
        />

        <EmployeeSearchDropdown
          label="Select Conductor"
          employees={conductors}
          value={formData.conductorId}
          onChange={(id) => {
            setFormData((prev) => ({ ...prev, conductorId: id }));
            if (errors.conductorId)
              setErrors((prev) => ({ ...prev, conductorId: "" }));
          }}
          placeholder="Search and select a conductor..."
          emptyMessage="No conductors available"
          hasError={!!errors.conductorId}
          errorMessage={errors.conductorId}
        />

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
