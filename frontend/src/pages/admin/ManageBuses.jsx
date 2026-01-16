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
  RefreshCw,Trash2
} from "lucide-react";
 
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

const ManageBuses = () => {
  const initialBuses = [
    {
      id: 1,
      busName: "QuickBus Express",
      busNumber: "TX-1001",
      busType: "Seating",
      totalSeats: 45,
      ogRoute: "Dallas → Houston",
      ogRouteId: 1,
      revRoute: "Houston → Dallas",
      revRouteId: 3,
      ogDepartureTime: "6:00 AM",
      revDepartureTime: "2:00 PM",
      operatingDays: [1, 2, 3, 4, 5],
      basePrice: 2.5,
      amenities: ["WiFi", "AC"],
    },
    {
      id: 2,
      busName: "Comfort Liner",
      busNumber: "TX-1002",
      busType: "Sleeper",
      totalSeats: 36,
      ogRoute: "Austin → San Antonio",
      ogRouteId: 2,
      revRoute: "San Antonio → Austin",
      revRouteId: 4,
      ogDepartureTime: "10:00 PM",
      revDepartureTime: "6:00 AM",
      operatingDays: [0, 5, 6],
      basePrice: 3.0,
      amenities: ["WiFi", "AC", "Charging"],
    },
    {
      id: 3,
      busName: "City Connect",
      busNumber: "TX-1003",
      busType: "Seating",
      totalSeats: 40,
      ogRoute: "Dallas → Austin",
      ogRouteId: 5,
      revRoute: "Austin → Dallas",
      revRouteId: 6,
      ogDepartureTime: "8:30 AM",
      revDepartureTime: "4:30 PM",
      operatingDays: [1, 3, 5],
      basePrice: 2.0,
      amenities: ["AC"],
    },
  ];
  const routes = [
    { id: 1, name: "Dallas → Houston" },
    { id: 2, name: "Austin → San Antonio" },
    { id: 3, name: "Houston → Dallas" },
    { id: 4, name: "San Antonio → Austin" },
    { id: 5, name: "Dallas → Austin" },
    { id: 6, name: "Austin → Dallas" },
  ];
  const amenitiesList = ["WiFi", "AC", "Charging"];

  const [buses, setBuses] = useState(initialBuses);
  const [routeToDelete, setRouteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [editMode, setEditMode] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [ogTimeInput, setOgTimeInput] = useState("");
  const [revTimeInput, setRevTimeInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showDeleteSuccess, setshowDeleteSuccess] = useState(false);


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

      if (res.data.success) {

        setallBuses((prev) => ({
          ...prev,
          busInfo: prev.busInfo.filter((bus) => bus.id !== routeToDelete.id),
        }));

        setShowDeleteModal(false);
        setRouteToDelete(null);
        setshowDeleteSuccess(true);

        setTimeout(() => setshowDeleteSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setRouteToDelete(null);
  };
 


  const handleEdit = (bus) => {
    setEditingBus(bus.id);
    setEditMode("edit");
    setEditForm({
      busName: bus.busName,
      busNumber: bus.busNumber,
      totalSeats: bus.totalSeats,
      busType: bus.busType,
      ogRouteId: bus.ogRouteId,
      revRouteId: bus.revRouteId,
      ogDepartureTime: bus.ogDepartureTime,
      revDepartureTime: bus.revDepartureTime,
      operatingDays: [...bus.operatingDays],
      basePrice: bus.basePrice,
      amenities: [...bus.amenities],
    });
    setOgTimeInput(convertTo24Hour(bus.ogDepartureTime));
    setRevTimeInput(convertTo24Hour(bus.revDepartureTime));
  };
  const handleReverseRoute = (bus) => {
    setEditingBus(bus.id);
    setEditMode("reverse");
    setEditForm({
      busName: bus.busName,
      busNumber: bus.busNumber,
      totalSeats: bus.totalSeats,
      busType: bus.busType,
      ogRouteId: bus.ogRouteId,
      revRouteId: bus.revRouteId,
      ogDepartureTime: bus.ogDepartureTime,
      revDepartureTime: bus.revDepartureTime,
      operatingDays: [...bus.operatingDays],
      basePrice: bus.basePrice,
      amenities: [...bus.amenities],
    });
    setOgTimeInput(convertTo24Hour(bus.ogDepartureTime));
    setRevTimeInput(convertTo24Hour(bus.revDepartureTime));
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
      ogDepartureTime: convertTo12Hour(e.target.value),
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
      operatingDays: prev.operatingDays.includes(dayIndex)
        ? prev.operatingDays.filter((d) => d !== dayIndex)
        : [...prev.operatingDays, dayIndex].sort((a, b) => a - b),
    }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (editMode === "reverse") {
      setBuses((prev) =>
        prev.map((bus) =>
          bus.id === editingBus
            ? {
              ...bus,
              revRouteId: parseInt(editForm.revRouteId),
              revRoute:
                routes.find((r) => r.id === parseInt(editForm.revRouteId))
                  ?.name || bus.revRoute,
              revDepartureTime: editForm.revDepartureTime,
            }
            : bus
        )
      );
      setSuccessMessage("Reverse route updated!");
    } else {
      setBuses((prev) =>
        prev.map((bus) =>
          bus.id === editingBus
            ? {
              ...bus,
              ogRouteId: parseInt(editForm.ogRouteId),
              ogRoute:
                routes.find((r) => r.id === parseInt(editForm.ogRouteId))
                  ?.name || bus.ogRoute,
              revRouteId: parseInt(editForm.revRouteId),
              revRoute:
                routes.find((r) => r.id === parseInt(editForm.revRouteId))
                  ?.name || bus.revRoute,
              ogDepartureTime: editForm.ogDepartureTime,
              revDepartureTime: editForm.revDepartureTime,
              operatingDays: editForm.operatingDays,
            }
            : bus
        )
      );
      setSuccessMessage("Bus updated!");
    }
    setIsSubmitting(false);
    setEditingBus(null);
    setEditMode(null);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const isReverseMode = editMode === "reverse";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Manage Buses
        </h1>
        <p className="text-slate-600 mt-1">
          View and manage all buses in the system.
        </p>
      </div>
      {showSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">{successMessage}</p>
        </div>
      )}

      {/* Success Message */}
      {showDeleteSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Bus removed successfully!
          </p>
        </div>
      )}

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
                      value={editForm.busName}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus Number
                    </label>
                    <input
                      type="text"
                      value={editForm.busNumber}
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
                      value={editForm.totalSeats}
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
                      value={editForm.busType}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Base Price/KM
                  </label>
                  <input
                    type="number"
                    value={editForm.basePrice}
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
                        disabled={isReverseMode}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${isReverseMode
                            ? editForm.operatingDays.includes(day.index)
                              ? "bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed"
                              : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                            : editForm.operatingDays.includes(day.index)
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
                      name="ogRouteId"
                      value={editForm.ogRouteId}
                      onChange={handleFormChange}
                      disabled={isReverseMode}
                      className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${isReverseMode
                          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                          : "border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                        }`}
                    >
                      {routes.map((route) => (
                        <option key={route.id} value={route.id}>
                          {route.name}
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
                      value={editForm.revRouteId}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
                    >
                      {routes.map((route) => (
                        <option key={route.id} value={route.id}>
                          {route.name}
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
                      value={ogTimeInput}
                      onChange={handleOgTimeChange}
                      disabled={isReverseMode}
                      className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${isReverseMode
                          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                          : "border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                        }`}
                    />
                    {editForm.ogDepartureTime && (
                      <p className="mt-1 text-xs text-slate-400">
                        {editForm.ogDepartureTime}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      REV Departure Time
                    </label>
                    <input
                      type="time"
                      value={revTimeInput}
                      onChange={handleRevTimeChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                    {editForm.revDepartureTime && (
                      <p className="mt-1 text-xs text-slate-400">
                        {editForm.revDepartureTime}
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
                          checked={editForm.amenities.includes(amenity)}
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
                    className={`flex-1 py-2 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${isReverseMode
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
                      {bus.busName}
                    </h3>
                    <p className="text-sm text-slate-500">{bus.busNumber}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${bus.busType === "Seating"
                        ? "bg-sky-100 text-sky-700"
                        : "bg-violet-100 text-violet-700"
                      }`}
                  >
                    {bus.busType}
                  </span>
                </div>
                <div className="mb-3">
                  <p className="text-xs text-slate-500 mb-1">Operating Days</p>
                  <p className="text-sm font-medium text-slate-700">
                    {formatOperatingDays(bus.operatingDays)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">OG Route</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.ogRoute}
                    </p>
                    <p className="text-xs text-sky-600 mt-0.5">
                      {bus.ogDepartureTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">REV Route</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.revRoute}
                    </p>
                    <p className="text-xs text-amber-600 mt-0.5">
                      {bus.revDepartureTime}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Total Seats</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.totalSeats}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Base Price/KM</p>
                    <p className="text-sm font-medium text-slate-700">
                      ₹{bus.basePrice}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  {bus.amenities.map((amenity) => (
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
                <strong>Warning:</strong> Removing this bus may affect assigned routes, schedules, or trips. This action cannot be undone.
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
