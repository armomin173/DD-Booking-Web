import { useContext, useState, useMemo, useEffect } from "react";
import axios from "axios";
import {
  Bus,
  Pencil,
  X,
  Check,
  Wifi,
  Wind,
  BatteryCharging,
  RefreshCw,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

const ManageBuses = () => {
  const [buses, setBuses] = useState([]);
  const [routeToDelete, setRouteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [revroute, setRevRoute] = useState([]);
  const [editMode, setEditMode] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [ogTimeInput, setOgTimeInput] = useState("");
  const [revTimeInput, setRevTimeInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isreload,setIsreload] = useState(false)

  useEffect(() => {
    loadbuses();
  }, [isreload]);

  const loadbuses = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
        { withCredentials: true }
      );
      setBuses(response.data.busInfo);
    } catch (error) {
      console.error(error);
    }
  };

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

  const amenitiesList = ["WiFi", "AC", "Charging"];
  const getAmenityIcon = (amenity) => {
    switch (amenity) {
      case "WiFi":
        return <Wifi className="w-4 h-4" />;
      case "AC":
        return <Wind className="w-4 h-4" />;
      case "Charging":
        return <BatteryCharging className="w-4 h-4" />;
      default:
        return null;
    }
  };
  const formatOperatingDays = (days) =>
    days
      .sort((a, b) => a - b)
      .map((d) => DAYS_OF_WEEK[d]?.short)
      .join(", ");

  const handleDeleteClick = (bus) => {
    setRouteToDelete(bus);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!routeToDelete?.id) return;

    try {
      setIsDeleting(true);

      const res = await axios.delete(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus/${routeToDelete.id}`,
        { withCredentials: true }
      );
      setShowDeleteModal(false);
      toast.success(res.data.message)
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
      setRouteToDelete(null)
      setIsreload(!isreload)
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setRouteToDelete(null);
  };

  const handleEdit = async (bus) => {
    setEditingBus(bus.id);
    setEditMode("edit");
    setEditForm({
      id: bus.id,
      name: bus.name,
      type: bus.type,
      routeId: bus.routeId,
      revrouteId: bus.revrouteId,
      ogDeparturetime: bus.departuretime,
      revDeparturetime: bus.revdeparturetime,
      days: [...bus.days],
      baseprice: bus.baseprice,
    });
    const response = await axios.get(
      `${import.meta.env.VITE_BASE_URI}/api/admin/route/get`,
      { withCredentials: true }
    );
    setRoutes(response.data.routeInfo.filter((route) => !route.ogroute));
    setRevRoute(response.data.routeInfo.filter((route) => route.ogroute));
    setOgTimeInput(convertTo24Hour(bus.departuretime));
    setRevTimeInput(convertTo24Hour(bus.revdeparturetime));
  };

  const handleCancel = () => {
    setEditingBus(null);
    setEditMode(null);
    setEditForm({});
    setOgTimeInput("");
    setRevTimeInput("");
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleOgTimeChange = (e) => {
    setOgTimeInput(e.target.value);
    setEditForm((prev) => ({
      ...prev,
      ogDeparturetime: convertTo12Hour(e.target.value),
    }));
  };
  const handleRevTimeChange = (e) => {
    setRevTimeInput(e.target.value);
    setEditForm((prev) => ({
      ...prev,
      revDepartureTime: convertTo12Hour(e.target.value),
    }));
  };
  const handleDayToggle = (dayIndex) => {
    if (editMode === "reverse") return;
    setEditForm((prev) => ({
      ...prev,
      days: prev.days.includes(dayIndex)
        ? prev.days.filter((d) => d !== dayIndex)
        : [...prev.days, dayIndex].sort((a, b) => a - b),
    }));
  };

  const handleSave = async () => {
    try {
      setIsSubmitting(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus/`,
        {
          id: editForm.id,
          name: editForm.name,
          baseprice: editForm.baseprice,
          routeId: editForm.routeId,
          revRouteId: editForm.revrouteId,
          ogDeparturetime: editForm.ogDeparturetime,
          revDeparturetime: editForm.revDeparturetime,
          days: editForm.days,
          type: editForm.type,
        },
        { withCredentials: true }
      );
      toast.success(response.data.message);
      setIsSubmitting(false);
      setEditingBus(null);
      setEditMode(null);
    } catch (error) {
      toast.error(error.response?.data.message);
    } finally {
      setIsSubmitting(false);
      setEditingBus(null);
      setEditMode(null);
      setIsreload(!isreload)
    }
  };

  const isReverseMode = editMode === "reverse";

  if (buses ===null) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-muted-foreground text-sm">Loading Buses...</p>
    </div>
  );
}

  return (
    <div className="space-y-6">
      <Toaster />
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Manage Buses
        </h1>
        <p className="text-slate-600 mt-1">
          View and manage all buses in the system.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {buses.map((bus) => (
          <div
            key={bus.id}
            className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
          >
            {editingBus === bus.id ? (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">
                      {isReverseMode ? "Reverse Route Mode" : "Edit Bus"}
                    </h3>
                    {isReverseMode && (
                      <p className="text-sm text-amber-600 flex items-center gap-1 mt-1">
                        <RefreshCw className="w-4 h-4" />
                        Only REV route and REV time can be changed
                      </p>
                    )}
                  </div>
                  <button
                    onClick={handleCancel}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={editForm.name}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-500 text-sm "
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus Number
                    </label>
                    <input
                      type="text"
                      value={bus.busnumber}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Total Seats
                    </label>
                    <input
                      type="number"
                      value={bus.totalseats}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus Type
                    </label>
                    <input
                      type="text"
                      value={editForm.type}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Base Price/KM
                  </label>
                  <input
                    type="number"
                    name="baseprice"
                    value={editForm.baseprice}
                    onChange={(e) => handleFormChange(e)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-500 text-sm"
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
                        name="days"
                        onClick={() => handleDayToggle(day.index)}
                        disabled={isReverseMode}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                          isReverseMode
                            ? editForm.days.includes(day.index)
                              ? "bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed"
                              : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                            : editForm.days.includes(day.index)
                            ? "bg-sky-600 border-sky-600 text-white"
                            : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                        }`}
                      >
                        {day.short}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Original Route (OG)
                    </label>
                    <select
                      name="routeId"
                      value={editForm.routeId}
                      onChange={(e) => handleFormChange(e)}
                      disabled={isReverseMode}
                      className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${
                        isReverseMode
                          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                          : "border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                      }`}
                    >
                      {routes.map((route) => (
                        <option key={route.id} value={route.id}>
                          {route.route}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Reverse Route (REV)
                    </label>
                    <select
                      name="revRouteId"
                      value={editForm.revrouteId}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
                    >
                      {revroute.map((route) => (
                        <option key={route.id} value={route.id}>
                          {route.route}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      OG Departure Time
                    </label>
                    <input
                      type="time"
                      name="ogDeparturetime"
                      value={ogTimeInput}
                      onChange={handleOgTimeChange}
                      disabled={isReverseMode}
                      className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${
                        isReverseMode
                          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                          : "border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                      }`}
                    />
                    {editForm.ogDeparturetime && (
                      <p className="mt-1 text-xs text-slate-400">
                        {editForm.ogDeparturetime}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      REV Departure Time
                    </label>
                    <input
                      type="time"
                      name="revDeparturetime"
                      value={revTimeInput}
                      onChange={handleRevTimeChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                    {editForm.revDeparturetime && (
                      <p className="mt-1 text-xs text-slate-400">
                        {editForm.revDeparturetime}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-2">
                    Amenities
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map((amenity) => (
                      <label
                        key={amenity}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={amenitiesList.includes(amenity)}
                          disabled
                          className="sr-only"
                        />
                        {getAmenityIcon(amenity)}
                        <span>{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSave}
                    disabled={isSubmitting}
                    className={`flex-1 py-2 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      isReverseMode
                        ? "bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400"
                        : "bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400"
                    }`}
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    {isReverseMode ? "Save REV Changes" : "Save Changes"}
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
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">
                      {bus.name}
                    </h3>
                    <p className="text-sm text-slate-500">{bus.busnumber}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      bus.type === "seating"
                        ? "bg-sky-100 text-sky-700"
                        : "bg-violet-100 text-violet-700"
                    }`}
                  >
                    {bus.type}
                  </span>
                </div>
                <div className="mb-3">
                  <p className="text-xs text-slate-500 mb-1">Operating Days</p>
                  <p className="text-sm font-medium text-slate-700">
                    {formatOperatingDays(bus.days)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">OG Route</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.route}
                    </p>
                    <p className="text-xs text-sky-600 mt-0.5">
                      {bus.departuretime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">REV Route</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.revroute}
                    </p>
                    <p className="text-xs text-amber-600 mt-0.5">
                      {bus.revdeparturetime}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Total Seats</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.totalseats}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Base Price/KM</p>
                    <p className="text-sm font-medium text-slate-700">
                      ₹{bus.baseprice}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  {amenitiesList.map((amenity) => (
                    <span
                      key={amenity}
                      className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs"
                    >
                      {getAmenityIcon(amenity)}
                      {amenity}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(bus)}
                    className="flex-1 py-2 border border-sky-200 text-sky-600 font-medium rounded-lg hover:bg-sky-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Bus
                  </button>
                  <button
                    onClick={() => handleDeleteClick(bus)}
                    className="flex-1 py-2 border border-rose-200 text-rose-600 font-medium rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove Bus
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
       {buses.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
            <Bus className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Bus not found.</p>
          </div>
        )}
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-rose-100 rounded-full">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">
                Remove Bus
              </h3>
            </div>

            <p className="text-slate-600 mb-2">
              Are you sure you want to remove the bus:
            </p>
            <p className="font-semibold text-slate-800 mb-4">
              {routeToDelete?.name}
            </p>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mb-6">
              <p className="text-sm text-amber-700">
                <strong>Warning:</strong> Removing this bus may affect assigned
                routes, schedules, or trips. This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-rose-600 text-white font-medium rounded-lg"
              >
                {isDeleting ? "Removing..." : "Yes, Remove"}
              </button>

              <button
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBuses;
