import { useEffect, useState } from "react";
import {
  Route as RouteIcon,
  Pencil,
  X,
  Check,
  Ban,
  Clock,
  Calendar,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";
import { TripGridSkeleton } from "../../components/skeletons";
import { waitForLoader } from "../../helpers/loaderDelay";
import { useMemo } from "react";
import EmployeeSearchDropdown from "../../components/admin/EmployeeSearchDropdown";
import { employeeData, getDrivers, getConductors } from "../../data/employees";
import { User } from "lucide-react";
import AppDropdown from "../../components/AppDropdown";

const convertTo12Hour = (time24) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  let hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
};

const convertTo24Hour = (time12) => {
  if (!time12) return "";
  const match = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return time12;
  let [, hours, minutes, period] = match;
  hours = parseInt(hours, 10);
  if (period.toUpperCase() === "PM" && hours !== 12) hours += 12;
  if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, "0")}:${minutes}`;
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

const ManageTrips = () => {
  const [allbuses, setallBuses] = useState([]);
  const [alltrips, setalltrips] = useState([]);
  const [count, setCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTrip, setEditingTrip] = useState(null);
  const [timeInput, setTimeInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDeleteSuccess, setshowDeleteSuccess] = useState(false);
  const [filterDay, setFilterDay] = useState("");
  const [filterRoute, setFilterRoute] = useState("");
  const [filterBus, setFilterBus] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmTripId, setConfirmTripId] = useState(null);
  const [availableDays, setAvailableDays] = useState([]);
  const [allBusesforFilter, setallBusesforFilter] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [editForm, setEditForm] = useState({
    minimumRevenue: 0,
    busId: "",
    conductorId: "",
    driverId: "",
    departureTime: "",
    operatingDays: [],
    routeId: "",
  });
  const [driver, setDrivers] = useState([])
  const [conductor, setConductors] = useState([])

  useEffect(() => {

    // setEmployees(employeeData); // replace later with API
    getEmployees();
  }, []);

  // const drivers = useMemo(() => getDrivers(employees), [employees]);
  // const conductors = useMemo(() => getConductors(employees), [employees]);
  
  const getfilterConductors = async ()=>{
    const payload = {
      tripId: editingTrip,
      role: "conductor",
      departureTime: editForm.departureTime,
      days: editForm.operatingDays,
      routeId: editForm.routeId,
    };
   try {
     const response = await axios.post(
        `${import.meta.env.VITE_BASE_URI}/api/trip/filteremp`,payload,
        { withCredentials: true },
      );
     console.log(response);
     setConductors(response.data.employees.map((emp)=>({
          id: emp.empId,
          name: emp.empname,
          phone: emp.phone,
          city: emp.empcity,
          role: emp.emprole,
     }))
)
   } catch (error) {
    const errorMessage = error.response.data.message || error.message;
      toast.error(`${errorMessage}`);
   }
  }

  const getfilterDrivers = async ()=>{
    const payload = {
      tripId: editingTrip,
      role: "driver",
      departureTime: editForm.departureTime,
      days: editForm.operatingDays,
      routeId: editForm.routeId,
    };
   try {
     const response = await axios.post(
        `${import.meta.env.VITE_BASE_URI}/api/trip/filteremp`,payload,
        { withCredentials: true },
      );
     console.log(response);
     setDrivers(response.data.employees.map((emp)=>({
          id: emp.empId,
          name: emp.empname,
          phone: emp.phone,
          city: emp.empcity,
          role: emp.emprole,
     })))
     
   } catch (error) {
    const errorMessage = error.response.data.message || error.message;
      toast.error(`${errorMessage}`);
   }
  }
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
  // Fetch all trips on mount or count change

  useEffect(() => {
    const getTrips = async () => {
      try {
        setIsLoading(true);
        await waitForLoader();
        const restrip = await axios.get(
          `${import.meta.env.VITE_BASE_URI}/api/trip/get`,
          { withCredentials: true },
        );
        const res = await axios.get(
          `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
          { withCredentials: true },
        );
        setallBusesforFilter(res.data.busInfo);
        console.log(restrip.data.trip);

        setalltrips(restrip.data.trip);
      } catch (error) {
        toast.error(`${error.message}`);
      } finally {
        setIsLoading(false);
      }
    };
    getTrips();
  }, [count]);

  // Filter buses based on trip requirements
  useEffect(() => {
    if (!editForm.departureTime || !editForm.operatingDays.length ) return;
    const getfilterBus = async () => {
      const payload = {
        departureTime: editForm.departureTime,
        days: editForm.operatingDays,
        tripId: editingTrip,
        routeId: editForm.routeId,
      };
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/trip/filterbus`,
          payload,
          { withCredentials: true },
        );
        if (response.data.buses.length === 0) {
          const res = await axios.get(
            `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
            { withCredentials: true },
          );
          setallBuses(res.data.busInfo);
        } else {
          setallBuses(response.data.buses);
        }
      } catch (error) {
        setallBuses([]);
        const errorMessage = error.response?.data?.message || error.message;
        toast.error(`${errorMessage}`);
      }
    };
    getfilterBus();
    getfilterConductors()
    getfilterDrivers()
  }, [editForm.departureTime, editForm.operatingDays]);

  const buses = allbuses?.map((bus) => ({
    id: bus.busId,
    name: bus.name,
    number: bus.busnumber,
    days: bus.days,
  }));

  const busesforfilter = allBusesforFilter?.map((bus) => ({
    id: bus.busId,
    name: bus.name,
    number: bus.busnumber,
    days: bus.days,
  }));

  useEffect(() => {
    if (!editForm.busId) return;

    const selectedBus = buses.find((b) => b.id === editForm.busId);
    if (!selectedBus) return;

    // Days that this bus allows
    const availableDayIndexes = getAvailableDayIndexes(selectedBus.days);

    // Intersection: selected days ∩ available days
    const intersectedDays = editForm.operatingDays.filter((day) =>
      availableDayIndexes.includes(day),
    );
    console.log(intersectedDays);

    setAvailableDays(availableDayIndexes);

    setEditForm((prev) => ({
      ...prev,
      operatingDays: intersectedDays,
    }));
  }, [editForm.busId]);

  const uniqueRoutes = [...new Set(alltrips.map((t) => t.tripname))];

  const filteredTrips = alltrips
    .filter((trip) => {
      if (filterDay && !trip.days.includes(parseInt(filterDay))) return false;
      if (filterRoute && trip.tripname !== filterRoute) return false;
      if (filterBus && trip.busname !== filterBus) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const handleEdit = (trip) => {
    setEditingTrip(trip.tripId);
    setEditForm({
      routeId: trip.routeId,
      busId: trip.busId,
      driverId: trip.driver || "not known ",
      conductorId: trip.conductor || "not known",
      departureTime: trip.departureTime,
      operatingDays: [...trip.days],
      minimumRevenue: trip.minimumRevenue,
    });
    setTimeInput(convertTo24Hour(trip.departureTime));
  };

  const handleCancel = () => {
    setEditingTrip(null);
    setEditForm({
      minimumRevenue: 0,
      busId: "",
      departureTime: "",
      operatingDays: [],
      routeId: "",
    });
    setTimeInput("");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTimeChange = (e) => {
    setTimeInput(e.target.value);
    setEditForm((prev) => ({
      ...prev,
      departureTime: convertTo12Hour(e.target.value),
    }));
  };

  const handleDayToggle = (dayIndex) => {
    setEditForm((prev) => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(dayIndex)
        ? prev.operatingDays.filter((d) => d !== dayIndex)
        : [...prev.operatingDays, dayIndex].sort((a, b) => a - b),
    }));
  };

  const handleSave = async () => {
    if (
      editForm.operatingDays.length === 0 ||
      !editForm.minimumRevenue ||
      parseFloat(editForm.minimumRevenue) <= 0
    )
      return;

    const payload = {
      routeId: editForm.routeId,
      tripId: editingTrip,
      busId: editForm.busId,
      departureTime: editForm.departureTime,
      minimumRevenue: editForm.minimumRevenue,
      days: editForm.operatingDays,
      driverId: editForm.driverId,
      conductorId: editForm.conductorId,
    };

    try {
      setIsSubmitting(true);
      const res = await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/trip/update`,
        payload,
        { withCredentials: true },
      );

      if (res?.data?.success) {
        setShowSuccess(true);
        setEditingTrip(null);
        setCount(count + 1);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        toast.error(res?.data?.message || "Failed to update trip");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const openConfirmModal = (action, tripId) => {
    setConfirmAction(action);
    setConfirmTripId(tripId);
    setShowConfirmModal(true);
  };

  const handleConfirmAction = async () => {
    try {
      const res = await axios.delete(
        `${import.meta.env.VITE_BASE_URI}/api/trip/delete/${confirmTripId}`,
        { withCredentials: true },
      );
      if (res.data.success) {
        setCount((prev) => prev + 1);
        setshowDeleteSuccess(true);
      } else {
        toast.error(`${res.data.message}`);
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
      );
    } finally {
      setShowConfirmModal(false);
      setTimeout(() => setshowDeleteSuccess(false), 3000);
    }
  };

  const getAvailableDayNames = (busDays = []) => {
    const availableDays = DAYS_OF_WEEK.filter((d) => busDays.includes(d.index));

    return availableDays.length > 0
      ? availableDays.map((d) => d.short).join(", ")
      : "No days available";
  };

  const getAvailableDayIndexes = (busDays = []) => {
    return DAYS_OF_WEEK.filter((d) => busDays.includes(d.index)).map(
      (d) => d.index,
    );
  };

  return (
    <div className="space-y-6">
      <Toaster />
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <RouteIcon className="w-7 h-7 text-sky-600" />
          Manage Trips
        </h1>
        <p className="text-slate-600 mt-1">
          View and manage all scheduled trips.
        </p>
      </div>

      {(showSuccess || showDeleteSuccess) && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Trip {showSuccess ? "updated" : "deleted"} successfully!
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Filter by Day
            </label>
            <AppDropdown
              options={DAYS_OF_WEEK.map((day) => ({
                value: String(day.index),
                label: day.short,
              }))}
              value={filterDay}
              onChange={(val) => setFilterDay(val)}
              placeholder="All Days"
              size="sm"
              clearable
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Filter by Route
            </label>
            <AppDropdown
              options={uniqueRoutes.map((route) => ({
                value: route,
                label: route,
              }))}
              value={filterRoute}
              onChange={(val) => setFilterRoute(val)}
              placeholder="All Routes"
              size="sm"
              clearable
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Filter by Bus
            </label>
            <AppDropdown
              options={busesforfilter.map((bus) => ({
                value: bus.name,
                label: bus.name,
              }))}
              value={filterBus}
              onChange={(val) => setFilterBus(val)}
              placeholder="All Buses"
              size="sm"
              clearable
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <TripGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTrips.map((trip) => (
            <div
              key={trip.tripId}
              className={`bg-white rounded-xl shadow-sm border overflow-hidden ${trip.inLoss ? "border-red-400" : "border-slate-100"}`}
            >
              {editingTrip === trip.tripId ? (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800">
                      Edit Trip
                    </h3>
                    <button
                      onClick={handleCancel}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Trip Name
                    </label>
                    <input
                      type="text"
                      value={trip.tripname}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-2">
                      Operating Days
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map((day) => (
                        <button
                          key={day.index}
                          type="button"
                          onClick={() => handleDayToggle(day.index)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                            editForm.operatingDays.includes(day.index)
                              ? "bg-sky-600 border-sky-600 text-white"
                              : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                          }`}
                        >
                          {day.short}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        Departure Time
                      </label>
                      <input
                        type="time"
                        value={timeInput}
                        onChange={handleTimeChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm  focus:ring-2 focus:ring-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        Reaches At
                      </label>
                      <input
                        type="text"
                        value={trip.arrivalTime}
                        disabled
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus
                    </label>
                    <AppDropdown
                      options={buses.map((bus) => ({
                        value: String(bus.id),
                        label: `${bus.name} (${bus.number}) - ${getAvailableDayNames(bus.days)}`,
                      }))}
                      value={String(editForm.busId)}
                      onChange={(val) =>
                        setEditForm((prev) => ({ ...prev, busId: val }))
                      }
                      placeholder="Select bus"
                      size="sm"
                    />
                  </div>

                  <EmployeeSearchDropdown
                    label="Driver"
                    employees={driver}
                    value={editForm.driverId}
                    onChange={(id) =>
                      setEditForm((prev) => ({ ...prev, driverId: id }))
                    }
                    placeholder="Search and select a driver..."
                    emptyMessage="No drivers available"
                  />

                  <EmployeeSearchDropdown
                    label="Conductor"
                    employees={conductor}
                    value={editForm.conductorId}
                    onChange={(id) =>
                      setEditForm((prev) => ({ ...prev, conductorId: id }))
                    }
                    placeholder="Search and select a conductor..."
                    emptyMessage="No conductors available"
                  />

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Minimum Revenue (₹)
                    </label>
                    <input
                      type="number"
                      name="minimumRevenue"
                      value={editForm.minimumRevenue}
                      onChange={handleFormChange}
                      min="1"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-s focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleSave}
                      disabled={
                        isSubmitting || editForm.operatingDays.length === 0
                      }
                      className="flex-1 py-2 bg-sky-600 text-white font-medium rounded-lg hover:bg-sky-700 disabled:bg-sky-400 transition-colors flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancel}
                      className="px-4 py-2 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">
                        {trip.tripname}
                      </h3>
                      <p className="text-sm text-slate-500">{trip.busname}</p>
                    </div>
                    {trip.status === "cancelled" && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-700">
                        Cancelled
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-sky-600" />
                      <div>
                        <p className="text-xs text-slate-500">Departure</p>
                        <p className="text-sm font-medium text-slate-700">
                          {trip.departureTime}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="text-xs text-slate-500">Reaches At</p>
                        <p className="text-sm font-medium text-slate-700">
                          {trip.arrivalTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <p className="text-xs text-slate-500">Operating Days</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {trip.days
                        .sort((a, b) => a - b)
                        .map((dayIndex) => (
                          <span
                            key={dayIndex}
                            className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-medium"
                          >
                            {DAYS_OF_WEEK[dayIndex]?.short}
                          </span>
                        ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs text-slate-500">Driver</p>
                        <p className="text-sm font-medium text-slate-700">
                          {employees.find((e) => e.id === trip.driver)?.name ||
                            "not known"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="text-xs text-slate-500">Conductor</p>
                        <p className="text-sm font-medium text-slate-700">
                          {employees.find((e) => e.id === trip.conductor)
                            ?.name || "not known"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-xs text-slate-500">Minimum Revenue</p>
                    <p className="text-sm font-semibold text-slate-700">
                      ₹{trip.minimumRevenue.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(trip)}
                      disabled={trip.status === "cancelled"}
                      className="flex-1 py-2 border border-sky-200 text-sky-600 font-medium rounded-lg hover:bg-sky-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Pencil className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={() => openConfirmModal("delete", trip.tripId)}
                      className="flex-1 py-2 border border-rose-200 text-rose-600 font-medium rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <Ban className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredTrips.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
          <RouteIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">
            No trips found matching your filters.
          </p>
        </div>
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              Delete Trip?
            </h3>
            <p className="text-slate-600 text-sm mb-6">
              This trip will be permanently deleted. This action cannot be
              undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmAction}
                className="flex-1 py-2 font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50"
              >
                No, Keep
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTrips;
