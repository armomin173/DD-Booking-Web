import { useContext, useState, useMemo, useEffect } from "react";
import {
  Bus,
  Pencil,
  X,
  Check,
  Wifi,
  Wind,
  BatteryCharging,
  Trash2, RefreshCw
} from "lucide-react";
import axios from "axios";
const convertTo12Hour = (time24) => { if (!time24) return ''; const [hours, minutes] = time24.split(':').map(Number); const period = hours >= 12 ? 'PM' : 'AM'; let hours12 = hours % 12; if (hours12 === 0) hours12 = 12; return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`; };
const convertTo24Hour = (time12) => { if (!time12) return ''; const match = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i); if (!match) return time12; let [, hours, minutes, period] = match; hours = parseInt(hours, 10); if (period.toUpperCase() === 'PM' && hours !== 12) hours += 12; if (period.toUpperCase() === 'AM' && hours === 12) hours = 0; return `${hours.toString().padStart(2, '0')}:${minutes}`; };
const DAYS_OF_WEEK = [{ index: 0, short: 'Sun' }, { index: 1, short: 'Mon' }, { index: 2, short: 'Tue' }, { index: 3, short: 'Wed' }, { index: 4, short: 'Thu' }, { index: 5, short: 'Fri' }, { index: 6, short: 'Sat' }];


const ManageBuses = () => {
  const [allBuses, setallBuses] = useState({ busInfo: [] });

  useEffect(() => {
    const featchadmindata = async () => {
      await axios
        .get(`${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`, {
          withCredentials: true,
        })
        .then((res) => {
          setallBuses(res.data);
        })
        .catch((err) => {
          console.log(err.message);
        });
    };
    featchadmindata();
  }, []);

  const initialBuses = useMemo(() => {
    if (!Array.isArray(allBuses.busInfo)) return [];

    return allBuses.busInfo.map((bus, inx) => ({
      id: bus.id,
      busName: bus.name,
      busNumber: bus.busnumber,
      busType: bus.type,
      totalSeats: bus.totalseats,
      routeId: inx + 1,
      basePrice: bus.baseprice,
      amenities: ["WiFi", "AC"],
      ogRoute: "",
      revRoute: "",
      ogDepartureTime: "",
      revDepartureTime: "",
      operatingDays: [],
      comingSoon: true,
    }));
  }, [allBuses]);




  const amenitiesList = ["WiFi", "AC", "Charging"];

  // const [buses, setBuses] = useState(initialBuses);
  const [editingBus, setEditingBus] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [routeToDelete, setRouteToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editMode, setEditMode] = useState(null); // 'edit' | 'reverse'

  const [showDeleteSuccess, setshowDeleteSuccess] = useState(false);
  const [route, setroute] = useState({})


  useEffect(() => {
    const featchRoute = async () => {
      await axios.get(`${import.meta.env.VITE_BASE_URI}/api/admin/route/get`, { withCredentials: true })
        .then((res) => {
          if (res.data.success === true) {
            setroute(res.data)
          }
        })
        .catch((err) => {
          console.log(err);
        })
    }
    featchRoute()
  }, [])

  const apiRoutes = route?.routeInfo || [];


  const routes = apiRoutes.map((r) => {

    return {
      id: r.id,
      name: r.route,
    };
  });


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

  const isReverseMode = editMode === "reverse";

  const handleEdit = (bus) => {
    setEditingBus(bus.id);
    setEditMode("edit"); // 👈 ADD THIS
    setEditForm({
      busName: bus.busName,
      basePrice: bus.basePrice,

      ogRoute: bus.ogRoute,
      ogDepartureTime: bus.ogDepartureTime,
      revRoute: bus.revRoute,
      revDepartureTime: bus.revDepartureTime,
      operatingDays: bus.operatingDays,

      routeId: bus.routeId,
      amenities: [...bus.amenities],
    });
  };
  const handleReverseRoute = (bus) => {
    setEditingBus(bus.id);
    setEditMode("reverse");
    setEditForm({
      busName: bus.busName,
      departureTime: bus.departureTime,
      basePrice: bus.basePrice,
      routeId: bus.routeId,
      amenities: [...bus.amenities],
    });
  };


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
  const handleCancel = () => {
    setEditingBus(null);
    setEditMode(null); // 👈 ADD
    setEditForm({});
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (amenity) => {
    if (isReverseMode) return; // 👈 BLOCK CHANGES
    setEditForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSave = async () => {
    if (!editingBus) return;


    try {
      setIsSubmitting(true);

      const payload = {
        id: editingBus,
        name: editForm.busName,
        baseprice: Number(editForm.basePrice),
        departureTime: editForm.departureTime,
        routeId: editForm.routeId,
      };

      if (isReverseMode) {
        const currentBus = initialBuses.find((b) => b.id === editingBus);

        payload.name = currentBus.busName;
        payload.baseprice = currentBus.basePrice;
      }

      const res = await axios.put(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus`,
        payload,
        { withCredentials: true }
      );

      if (res.data.success) {
        // ✅ Update UI data source
        setallBuses((prev) => ({
          ...prev,
          busInfo: prev.busInfo.map((bus) =>
            bus.id === editingBus
              ? {
                ...bus,
                name: editForm.busName,
                baseprice: Number(editForm.basePrice),
                departuretime: editForm.departureTime,
                route: routes.find((r) => r.id === editForm.routeId)?.name || bus.route,
              }
              : bus
          ),
        }));

        setEditingBus(null);
        setEditForm({});
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Edit failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Manage Buses
        </h1>
        <p className="text-slate-600 mt-1">
          View and manage all buses in the system.
        </p>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Bus updated successfully!
          </p>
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

      {/* Bus Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {initialBuses.map((bus) => (
          <div
            key={bus.id}
            className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
          >
            {editingBus === bus.id ? (

              /* Edit Mode */
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">
                    Edit Bus
                  </h3>
                  <button
                    onClick={handleCancel}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Disabled Fields */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bus Number
                    </label>
                    <input
                      type="text"
                      value={bus.busNumber}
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
                      value={bus.totalSeats}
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
                      value={bus.busType}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Editable Fields */}
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Bus Name
                  </label>
                  <input
                    type="text"
                    name="busName"
                    value={editForm.busName}
                    onChange={handleFormChange}
                    disabled={isReverseMode}
                    className={`w-full px-3 py-2 border rounded-lg text-sm ${isReverseMode
                      ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                      : "border-slate-300 focus:ring-2 focus:ring-sky-500"
                      }`}
                  />

                </div>

                  <div><label className="block text-xs font-medium text-slate-500 mb-1">Base Price/KM</label><input type="number" value={editForm.basePrice} disabled className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed" /></div>
                <div><label className="block text-xs font-medium text-slate-500 mb-2">Operating Days</label><div className="flex flex-wrap gap-2">{DAYS_OF_WEEK.map((day) => (<button key={day.index} type="button" onClick={() => handleDayToggle(day.index)} disabled={isReverseMode} className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${isReverseMode ? (editForm.operatingDays.includes(day.index) ? 'bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed' : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed') : (editForm.operatingDays.includes(day.index) ? 'bg-sky-600 border-sky-600 text-white' : 'bg-white border-slate-300 text-slate-600 hover:border-slate-400')}`}>{day.short}</button>))}</div></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="block text-xs font-medium text-slate-500 mb-1">Original Route (OG)</label><select name="ogRouteId" value={editForm.ogRouteId} onChange={handleFormChange} disabled={isReverseMode} className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${isReverseMode ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed' : 'border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white'}`}>{routes.map((route) => (<option key={route.id} value={route.id}>{route.name}</option>))}</select></div>
                  <div><label className="block text-xs font-medium text-slate-500 mb-1">Reverse Route (REV)</label><select name="revRouteId" value={editForm.revRouteId} onChange={handleFormChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white">{routes.map((route) => (<option key={route.id} value={route.id}>{route.name}</option>))}</select></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="block text-xs font-medium text-slate-500 mb-1">OG Departure Time</label><input type="time" value={ogTimeInput} onChange={handleOgTimeChange} disabled={isReverseMode} className={`w-full px-3 py-2 border rounded-lg outline-none text-sm ${isReverseMode ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed' : 'border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500'}`} />{editForm.ogDepartureTime && <p className="mt-1 text-xs text-slate-400">{editForm.ogDepartureTime}</p>}</div>
                  <div><label className="block text-xs font-medium text-slate-500 mb-1">REV Departure Time</label><input type="time" value={revTimeInput} onChange={handleRevTimeChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm" />{editForm.revDepartureTime && <p className="mt-1 text-xs text-slate-400">{editForm.revDepartureTime}</p>}</div>
                </div>
                <div><label className="block text-xs font-medium text-slate-500 mb-2">Amenities</label><div className="flex flex-wrap gap-2">{amenitiesList.map((amenity) => (<label key={amenity} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed text-sm"><input type="checkbox" checked={editForm.amenities.includes(amenity)} disabled className="sr-only" />{getAmenityIcon(amenity)}<span>{amenity}</span></label>))}</div></div>
                

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSave}
                    disabled={isSubmitting}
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
              /* View Mode */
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
                    {bus.busType && bus.busType[0].toUpperCase() + bus.busType.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Route</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.route}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Departure</p>
                    <p className="text-sm font-medium text-slate-700">
                      {bus.departureTime}
                    </p>
                  </div>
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

                <div className="flex gap-3">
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
                Remove Route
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
                <strong>Warning:</strong> Removing this route may affect
                existing buses assigned to it. This action cannot be undone.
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
