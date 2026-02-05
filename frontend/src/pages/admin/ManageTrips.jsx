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


const convertTo12Hour = (time24) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  let hours12 = hours % 12;
  if (hours12 === 0) hours12 = 12;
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
   const [editForm, setEditForm] = useState({minimumRevenue:0,busId:'',departureTime:'',operatingDays:[],routeId:''});


  useEffect(() => {
    const getBus = async () => {
      try {
        setIsLoading(true); // start skeleton

        await waitForLoader(); // fake delay

        // const resbus = await axios.get(
        //   `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
        //   { withCredentials: true },
        // );
        const restrip = await axios.get(
          `${import.meta.env.VITE_BASE_URI}/api/trip/get`,
          { withCredentials: true },
        );

        setalltrips(restrip.data.trip);

        // setallBuses(resbus.data.busInfo);
      } catch (error) {
        toast.error(`${error.message}`);
      } finally {
        setIsLoading(false); // 🔹 stop skeleton always
      }
    };
    getBus();
  }, [count]);
 
  useEffect(() => {
  if(!editForm.departureTime || !editForm.operatingDays) return
   const getfilterBus = async ()=>{
    const payload = {
      departureTime:editForm.departureTime,
      days:editForm.operatingDays,
      routeId:editForm.routeId,
      tripId:editingTrip
    }
     try {
        const response = await axios.post(`${import.meta.env.VITE_BASE_URI}/api/trip/filterbus`,payload,{withCredentials:true})
       console.log(response);
      //  if(response.data.buses.length === 0){
      //   const res = await axios.get(
      //     `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
      //     { withCredentials: true },
      //   );
      //    setallBuses(res.data.busInfo);
      //  }else{
        setallBuses(response.data.buses)
      //  }
     } catch (error) {
      //  const res = await axios.get(
      //     `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
      //     { withCredentials: true },
      //   );
      //    setallBuses(res.data.busInfo);
      console.log(error);
        const errorMessage = error.response.data.message || error.message
        toast.error(`${errorMessage}`)
     }
   }
   getfilterBus()
  }, [editForm.departureTime,editForm.operatingDays])
  
  const buses = allbuses.map((bus) => ({
    id: bus.id,
    name: bus.name,
    number: bus.busnumber,
  }));

  
  const [editingTrip, setEditingTrip] = useState(null);
  const [timeInput, setTimeInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDeleteSuccess, setshowDeleteSuccess] = useState(false);

  const [filterDay, setFilterDay] = useState("");
  const [filterRoute, setFilterRoute] = useState("");
  const [filterBus, setFilterBus] = useState("");

  // Confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmTripId, setConfirmTripId] = useState(null);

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
      routeId:trip.routeId,
      busId: trip.busId,
      departureTime: trip.departureTime,
      operatingDays: [...trip.days],
      minimumRevenue: trip.minimumRevenue,
    });
    setTimeInput(convertTo24Hour(trip.departureTime));
  };

  const handleCancel = () => {
    setEditingTrip(null);
    setEditForm({});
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

  const handleSave = async (trip) => {
    if (editForm.operatingDays.length === 0) return;
    if (!editForm.minimumRevenue || parseFloat(editForm.minimumRevenue) <= 0)
      return;
 
    const payload = {
      routeId: editForm.routeId,
      tripId: editingTrip,
      busId: editForm.busId,
      departureTime: editForm.departureTime,
      minimumRevenue: editForm.minimumRevenue,
      days: editForm.operatingDays,
    };
    try {
      setIsSubmitting(true);

      const res = await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/trip/update`,
        payload,
        { withCredentials: true },
      );

      if (res?.data?.success === true) {
        setShowSuccess(true);
        setEditingTrip(null);
        setCount(count + 1);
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
      setEditingTrip(null);
      setIsSubmitting(false);
    }
  };

  const openConfirmModal = (action, tripId) => {
    setConfirmAction(action);
    setConfirmTripId(tripId);
    setShowConfirmModal(true);
  };

  const closeConfirmModal = () => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setConfirmTripId(null);
  };

  const handleConfirmAction = async () => {
    await axios
      .delete(
        `${import.meta.env.VITE_BASE_URI}/api/trip/delete/${confirmTripId}`,
        { withCredentials: true },
      )
      .then((res) => {
        if (res.data.success === true) {
          setCount(count + 1);
          setshowDeleteSuccess(true);
        } else {
          toast.error(`${res.data.message}`);
        }
      })
      .catch((error) => {
        toast.error(
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
        );
      })
      .finally(() => {
        setShowConfirmModal(false);
        setTimeout(() => {
          setshowDeleteSuccess(false);
        }, 3000);
      });
  };

  // if (alltrips.length === 0) {
  //   return (
  //     <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
  //       <Loader2 className="h-8 w-8 animate-spin text-primary" />
  //       <p className="text-muted-foreground text-sm">Loading Trips...</p>
  //     </div>
  //   );
  // }


  //show skeleton while loading trips
// if (isLoading) {
//   return <TripGridSkeleton count={4} />;
// }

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

      {showSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Trip updated successfully!
          </p>
        </div>
      )}

      {showDeleteSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Trip delete successfully!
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
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
            >
              <option value="">All Days</option>
              {DAYS_OF_WEEK.map((day) => (
                <option key={day.index} value={day.index}>
                  {day.short}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Filter by Route
            </label>
            <select
              value={filterRoute}
              onChange={(e) => setFilterRoute(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
            >
              <option value="">All Routes</option>
              {uniqueRoutes.map((route) => (
                <option key={route} value={route}>
                  {route}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Filter by Bus
            </label>
            <select
              value={filterBus}
              onChange={(e) => setFilterBus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
            >
              <option value="">All Buses</option>
              {buses.map((bus) => (
                <option key={bus.id} value={bus.name}>
                  {bus.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Trip Cards */}
      {isLoading ? (
        <TripGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTrips.map((trip) => (
            <div
              key={trip.tripId}
              className={`bg-white rounded-xl shadow-sm border overflow-hidden ${
                trip.inLoss === true ? "border-red-400" : "border-slate-100"
              }`}
            >
              {editingTrip === trip.tripId ? (
                // Edit Form (Inline Expanded)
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

                  {/* Trip Name (Read-only) */}
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Trip Name
                    </label>
                    <input
                      type="text"
                      value={trip.tripname}
                      onChange={() => {}}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  {/* Operating Days */}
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
                    {editForm.operatingDays.length === 0 && (
                      <p className="mt-1 text-xs text-rose-600">
                        At least one day required
                      </p>
                    )}
                  </div>

                  {/* Departure Time */}
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Departure Time
                    </label>
                    <input
                      type="time"
                      value={timeInput}
                      onChange={handleTimeChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                    {editForm.departureTime && (
                      <p className="mt-1 text-xs text-slate-400">
                        {editForm.departureTime}
                      </p>
                    )}
                  </div>

                  {/* Arrival Time (Read-only) */}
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

                  {/* Bus Selection */}
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus
                    </label>
                    <select
                      name="busId"
                      value={editForm.busId}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
                    >
                      {buses.map((bus) => (
                        <option key={bus.id} value={bus.id}>
                          {bus.name} ({bus.number})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Minimum Revenue */}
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
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        handleSave(trip);
                      }}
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
                // Trip Card Display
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

                  <div className="mb-4">
                    <p className="text-xs text-slate-500">Minimum Revenue</p>
                    <p className="text-sm font-semibold text-slate-700">
                      ₹{trip.minimumRevenue.toLocaleString()}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(trip)}
                      disabled={trip.status === "cancelled"}
                      className="flex-1 py-2 border border-sky-200 text-sky-600 font-medium rounded-lg hover:bg-sky-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => openConfirmModal("delete", trip.tripId)}
                      className="flex-1 py-2 border border-rose-200 text-rose-600 font-medium rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Ban className="w-4 h-4" />
                      Delete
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

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              {confirmAction === "cancel" ? "Cancel Trip?" : "Delete Trip?"}
            </h3>
            <p className="text-slate-600 text-sm mb-6">
              {confirmAction === "cancel"
                ? "This trip will be marked as cancelled. This action can affect scheduled bookings."
                : "This trip will be permanently deleted. This action cannot be undone."}
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmAction}
                className={`flex-1 py-2 font-medium rounded-lg transition-colors ${
                  confirmAction === "delete"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "bg-amber-600 text-white hover:bg-amber-700"
                }`}
              >
                {confirmAction === "cancel" ? "Yes, Cancel" : "Yes, Delete"}
              </button>
              <button
                onClick={closeConfirmModal}
                className="flex-1 py-2 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors"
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
