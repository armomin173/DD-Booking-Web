import { useState, useEffect } from "react";
import axios from "axios";
import {
  Bus,
  Pencil,
  X,
  Check,
  Wifi,
  Wind,
  BatteryCharging,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { BusDataSkeleton } from '../../components/skeletons';
import { waitForLoader } from "../../helpers/loaderDelay";
import AppDropdown from "../../components/AppDropdown";


const ManageBuses = () => {
  const [buses, setBuses] = useState([]);
  const [routeToDelete, setRouteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [editMode, setEditMode] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isreload, setIsreload] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showDeleteSuccess, setshowDeleteSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    loadbuses();
  }, [isreload]);
  const capitalizeFirstLetter = (string) => {

    return string.charAt(0).toUpperCase() + string.slice(1);
  }
  const loadbuses = async () => {
    try {

      setIsLoading(true);          //start loader

      await waitForLoader();      // fake artificial delay


      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URI}/api/admin/bus/get`,
        { withCredentials: true }
      );
      setBuses(response.data.busInfo);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);        //stop loader 
    }
  };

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
      if (res.data.success === true) {
        setShowDeleteModal(false);
        setshowDeleteSuccess(true)
      } else {
        toast(`${res.data.message}`)
      }
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
      setRouteToDelete(null)
      setIsreload(!isreload)
      setTimeout(() => {
        setShowSuccess(false);
        setshowDeleteSuccess(false);
      }, 3000);
    }
  };

  const formatBusType = (type = "") =>
    type[0]?.toUpperCase() + type.slice(1);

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
      baseprice: bus.baseprice,
    });
  };

  const handleCancel = () => {
    setEditingBus(null);
    setEditMode(null);
    setEditForm({});
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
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

      if (response.data.success === true) {
        setShowSuccess(true)
      } else {
        toast.error(response?.data?.message);
      }
    } catch (error) {
      toast.error(error.response?.data.message);
      setShowSuccess(false)
    } finally {
      setIsSubmitting(false);
      setEditingBus(null);
      setEditMode(null);
      setIsreload(!isreload)
      setTimeout(() => { setShowSuccess(false) }, 3000)
    }
  };

  const isReverseMode = editMode === "reverse";

const busTypeOptions = [
  { value: "seating", label: "Seating" },
  { value: "sleeper", label: "Sleeper" },
];

  return (
    <div className="space-y-6">
      <Toaster />
      {showSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Bus update successfully!
          </p>
        </div>
      )}

      {showDeleteSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">
            Bus delete successfully!
          </p>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Manage Buses
        </h1>
        <p className="text-slate-600 mt-1">
          View and manage all buses in the system.
        </p>
      </div>
      {isLoading ? (
        <BusDataSkeleton count={4} />
      ) : (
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
                        Edit Bus
                      </h3>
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
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-500 text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed focus:ring-2 focus:ring-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        Bus Type
                      </label>
                      <input
                        type="text"
                        value={formatBusType(bus.type)}
                        disabled
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-500 text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-2">
                      Amenities
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {bus.amenties.map((amenity) => (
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
                        {bus.name}
                      </h3>
                      <p className="text-sm text-slate-500">{bus.busnumber}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${bus.type === "seating"
                          ? "bg-sky-100 text-sky-700"
                          : "bg-violet-100 text-violet-700"
                        }`}
                    >
                      {capitalizeFirstLetter(bus.type)}
                    </span>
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
                    {bus.amenties.map((amenity) => (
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
        </div>)}
      {!isLoading && buses.length === 0 && (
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
