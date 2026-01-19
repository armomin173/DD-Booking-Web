import { useEffect, useState } from "react";
import {
  Route,
  Plus,
  Trash2,
  GripVertical,
  Check,
  ArrowRight,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const AddRoute = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { editMode, routeData } = location.state || {};
  const [stops, setStops] = useState([
    { id: 1, name: "", predistance: 0, pretime: 0 },
    { id: 2, name: "", predistance: "", pretime: "" },
  ]);
  const [isUpdated, setIsUpdated] = useState(false);

  const routeId = routeData?._id || routeData?.id;

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BASE_URI}/api/admin/route/${routeId}`,
          { withCredentials: true }
        );

        const route = res.data.route || res.data;

        const formattedStops = route.stops.map((stop, index) => ({
          id: stop._id || index + 1, // IMPORTANT
          name: stop.name,
          predistance: index === 0 ? 0 : stop.predistance,
          pretime: index === 0 ? 0 : stop.pretime,
        }));

        setStops(formattedStops);
      } catch (error) {
        console.error("Failed to fetch route:", error);
      }
    };

    if (editMode && routeId) {
      fetchRoute();
    }
  }, [routeId]);

  function capitalizeFirst(str) {
    if (!str) return "";
    return str.toLowerCase().charAt(0).toUpperCase() + str.slice(1);
  }

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdRoute, setCreatedRoute] = useState(null);
  const [draggedIndex, setDraggedIndex] = useState(null);

  const totalDistance = stops.reduce((sum, stop, index) => {
    if (index === 0) return 0;
    return sum + (parseFloat(stop.predistance) || 0);
  }, 0);

  const totalTime = stops.reduce((sum, stop, index) => {
    if (index === 0) return 0;
    return sum + (parseFloat(stop.pretime) || 0);
  }, 0);

  const handleStopChange = (id, field, value) => {
    setStops((prev) =>
      prev.map((stop) => (stop.id === id ? { ...stop, [field]: value } : stop))
    );

    if (errors[`stop_${id}_${field}`]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`stop_${id}_${field}`];
        return newErrors;
      });
    }
  };

  const addStop = () => {
    const newId = Math.max(...stops.map((s) => s.id)) + 1;
    setStops((prev) => [
      ...prev,
      { id: newId, name: "", predistance: "", pretime: "" },
    ]);
  };

  const removeStop = (id) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((stop) => stop.id !== id));
  };

  const handleDragStart = (index) => {
    if (index === 0) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (index === 0 || draggedIndex === null || draggedIndex === index) return;
  };

  const handleDrop = (index) => {
    if (index === 0 || draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      return;
    }

    const newStops = [...stops];
    const [draggedStop] = newStops.splice(draggedIndex, 1);
    newStops.splice(index, 0, draggedStop);
    setStops(newStops);
    setDraggedIndex(null);
  };

  const validate = () => {
    const newErrors = {};
    stops.forEach((stop, index) => {
      if (!stop.name.trim()) {
        newErrors[`stop_${stop.id}_name`] = "Stop name is required";
      }
      if (index > 0) {
        if (stop.predistance === "" || parseFloat(stop.predistance) < 0) {
          newErrors[`stop_${stop.id}_distance`] = "Valid distance required";
        }
        if (stop.pretime === "" || parseFloat(stop.pretime) < 0) {
          newErrors[`stop_${stop.id}_time`] = "Valid time required";
        }
      }
    });
    if (stops.length < 2) {
      newErrors.general = "At least 2 stops are required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const payload = {
        stops: stops.map((stop) => ({
          name: capitalizeFirst(stop.name),
          predistance: Number(stop.predistance) || 0,
          pretime: Number(stop.pretime) || 0,
        })),
      };

      let res;

      if (editMode && routeData.id) {
        res = await axios.put(
          `${import.meta.env.VITE_BASE_URI}/api/admin/route/update`,
          { id: routeId, stops: payload.stops },
          { withCredentials: true }
        );
        setIsUpdated(true);
      } else {
        res = await axios.post(
          `${import.meta.env.VITE_BASE_URI}/api/admin/route`,
          payload,
          { withCredentials: true }
        );
        setIsUpdated(false);
      }

      const routeName = `${stops[0].name} → ${stops[stops.length - 1].name}`;

      setCreatedRoute({
        name: routeName,
        stops: stops.map((s) => s.name),
        totalDistance,
        totalTime,
      });

      setShowSuccess(true);
    } catch (error) {
      console.error("Route save failed:", error);
      alert(error.response?.data?.message || "Failed to save route");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setStops([
      { id: 1, name: "", predistance: 0, pretime: 0 },
      { id: 2, name: "", predistance: "", pretime: "" },
    ]);
    setShowSuccess(false);
    setCreatedRoute(null);
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Route className="w-7 h-7 text-sky-600" />
          Add New Route
        </h1>
        <p className="text-slate-600 mt-1">
          Create a route by adding stops in order.
        </p>
      </div>

      {showSuccess && createdRoute ? (
        /* Success State */
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-6">
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <Check className="w-6 h-6 text-emerald-600" />
            <div>
              <p className="text-emerald-700 font-semibold">
                {isUpdated
                  ? "Route updated successfully!"
                  : "Route created successfully!"}
              </p>
              <p className="text-emerald-600 text-sm">
                {isUpdated
                  ? "Your route changes have been saved."
                  : "Your new route is now available."}
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              {createdRoute.name}
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {createdRoute.stops.map((stop, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-sm font-medium text-slate-700">
                    {stop}
                  </span>
                  {index < createdRoute.stops.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-slate-500">Total Distance:</span>
                <span className="ml-2 font-semibold text-slate-700">
                  {createdRoute.totalDistance} km
                </span>
              </div>
              <div>
                <span className="text-slate-500">Total Time:</span>
                <span className="ml-2 font-semibold text-slate-700">
                  {createdRoute.totalTime} hrs
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                handleReset();
                navigate("/admin/manage-routes");
              }}
              className="flex-1 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors"
            >
              Add Another Route
            </button>

            <button
              onClick={() => navigate("/admin")}
              className="px-6 py-3 border border-slate-300 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      ) : (
        /* Form State */
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-6"
        >
          {/* Route Summary */}
          <div className="p-4 bg-sky-50 border border-sky-100 rounded-lg">
            <h3 className="text-sm font-semibold text-sky-800 mb-2">
              Route Summary
            </h3>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-sky-600">Total Distance:</span>
                <span className="ml-2 font-bold text-sky-800">
                  {totalDistance} km
                </span>
              </div>
              <div>
                <span className="text-sky-600">Total Time:</span>
                <span className="ml-2 font-bold text-sky-800">
                  {totalTime} hrs
                </span>
              </div>
              <div>
                <span className="text-sky-600">Stops:</span>
                <span className="ml-2 font-bold text-sky-800">
                  {stops.length}
                </span>
              </div>
            </div>
          </div>

          {/* Stops */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">
                Stops
              </label>
              <button
                type="button"
                onClick={addStop}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Stop
              </button>
            </div>

            {stops.map((stop, index) => (
              <div
                key={stop.id}
                draggable={index !== 0}
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={() => handleDrop(index)}
                className={`p-4 border rounded-lg transition-all ${
                  draggedIndex === index
                    ? "opacity-50 border-sky-300 bg-sky-50"
                    : "border-slate-200"
                } ${index === 0 ? "bg-amber-50 border-amber-200" : "bg-white"}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-2 ${
                      index === 0
                        ? "text-slate-300 cursor-not-allowed"
                        : "text-slate-400 cursor-grab active:cursor-grabbing"
                    }`}
                  >
                    <GripVertical className="w-5 h-5" />
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        {index === 0 ? "Source" : `Stop ${index + 1}`}
                      </label>
                      <input
                        type="text"
                        value={stop.name}
                        onChange={(e) =>
                          handleStopChange(stop.id, "name", e.target.value)
                        }
                        placeholder="Stop name"
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm ${
                          errors[`stop_${stop.id}_name`]
                            ? "border-rose-300 bg-rose-50"
                            : "border-slate-300"
                        }`}
                      />
                      {errors[`stop_${stop.id}_name`] && (
                        <p className="mt-1 text-xs text-rose-600">
                          {errors[`stop_${stop.id}_name`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        Distance (km)
                      </label>
                      <input
                        type="number"
                        value={stop.predistance}
                        onChange={(e) =>
                          handleStopChange(
                            stop.id,
                            "predistance",
                            e.target.value
                          )
                        }
                        placeholder="0"
                        min="0"
                        disabled={index === 0}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm ${
                          index === 0
                            ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                            : ""
                        } ${
                          errors[`stop_${stop.id}_distance`]
                            ? "border-rose-300 bg-rose-50"
                            : "border-slate-300"
                        }`}
                      />
                      {errors[`stop_${stop.id}_distance`] && (
                        <p className="mt-1 text-xs text-rose-600">
                          {errors[`stop_${stop.id}_distance`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">
                        Time (hrs)
                      </label>
                      <input
                        type="number"
                        value={stop.pretime}
                        onChange={(e) =>
                          handleStopChange(stop.id, "pretime", e.target.value)
                        }
                        placeholder="0"
                        min="0"
                        step="0.1"
                        disabled={index === 0 ? true : false}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm ${
                          index === 0
                            ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                            : ""
                        } ${
                          errors[`stop_${stop.id}_time`]
                            ? "border-rose-300 bg-rose-50"
                            : "border-slate-300"
                        }`}
                      />
                      {errors[`stop_${stop.id}_time`] && (
                        <p className="mt-1 text-xs text-rose-600">
                          {errors[`stop_${stop.id}_time`]}
                        </p>
                      )}
                    </div>
                  </div>

                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => removeStop(stop.id)}
                      className="mt-6 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {errors.general && (
            <p className="text-sm text-rose-600 text-center">
              {errors.general}
            </p>
          )}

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
                  Saving Route...
                </>
              ) : (
                <>
                  <Route className="w-5 h-5" />
                  Save Route
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AddRoute;
