import { useContext, useState } from 'react';
import { Bus, Pencil, X, Check, Wifi, Wind, BatteryCharging,Trash2 } from 'lucide-react';
import { BusContext } from '../../context/BusContext';

const ManageBuses = () => {
  const {bus} = useContext(BusContext)
  
  // Dummy bus data
  const initialBuses = [
    { id: 1, busName: 'QuickBus Express', busNumber: 'TX-1001', busType: 'Seating', totalSeats: 45, route: 'Dallas → Houston', routeId: 1, departureTime: '06:00', basePrice: 2.5, amenities: ['WiFi', 'AC'] },
    { id: 2, busName: 'Comfort Liner', busNumber: 'TX-1002', busType: 'Sleeper', totalSeats: 36, route: 'Austin → San Antonio', routeId: 2, departureTime: '22:00', basePrice: 3.0, amenities: ['WiFi', 'AC', 'Charging'] },
    { id: 3, busName: 'City Connect', busNumber: 'TX-1003', busType: 'Seating', totalSeats: 40, route: 'Houston → Dallas', routeId: 3, departureTime: '08:30', basePrice: 2.0, amenities: ['AC'] },
    { id: 4, busName: 'Night Rider', busNumber: 'TX-1004', busType: 'Sleeper', totalSeats: 30, route: 'San Antonio → Austin', routeId: 4, departureTime: '21:00', basePrice: 3.5, amenities: ['WiFi', 'AC', 'Charging'] },
    { id: 5, busName: 'Metro Express', busNumber: 'TX-1005', busType: 'Seating', totalSeats: 50, route: 'Dallas → Austin', routeId: 5, departureTime: '07:00', basePrice: 2.8, amenities: ['WiFi', 'Charging'] },
  ];

  const routes = [
    { id: 1, name: 'Dallas → Houston' },
    { id: 2, name: 'Austin → San Antonio' },
    { id: 3, name: 'Houston → Dallas' },
    { id: 4, name: 'San Antonio → Austin' },
    { id: 5, name: 'Dallas → Austin' },
  ];

  const amenitiesList = ['WiFi', 'AC', 'Charging'];

  const [buses, setBuses] = useState(initialBuses);
  const [editingBus, setEditingBus] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const getAmenityIcon = (amenity) => {
    switch (amenity) {
      case 'WiFi': return <Wifi className="w-4 h-4" />;
      case 'AC': return <Wind className="w-4 h-4" />;
      case 'Charging': return <BatteryCharging className="w-4 h-4" />;
      default: return null;
    }
  };

  const handleEdit = (bus) => {
    setEditingBus(bus.id);
    setEditForm({
      busName: bus.busName,
      departureTime: bus.departureTime,
      basePrice: bus.basePrice,
      routeId: bus.routeId,
      amenities: [...bus.amenities],
    });
  };
    const handleDeleteClick = (bus) => {
      //code to remove bus 
  };
  const handleCancel = () => {
    setEditingBus(null);
    setEditForm({});
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (amenity) => {
    setEditForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setBuses((prev) =>
      prev.map((bus) =>
        bus.id === editingBus
          ? {
              ...bus,
              busName: editForm.busName,
              departureTime: editForm.departureTime,
              basePrice: parseFloat(editForm.basePrice),
              routeId: parseInt(editForm.routeId),
              route: routes.find((r) => r.id === parseInt(editForm.routeId))?.name || bus.route,
              amenities: editForm.amenities,
            }
          : bus
      )
    );

    setIsSubmitting(false);
    setEditingBus(null);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bus className="w-7 h-7 text-sky-600" />
          Manage Buses
        </h1>
        <p className="text-slate-600 mt-1">View and manage all buses in the system.</p>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600" />
          <p className="text-emerald-700 font-medium">Bus updated successfully!</p>
        </div>
      )}

      {/* Bus Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {buses.map((bus) => (
          <div
            key={bus.id}
            className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
          >
            {editingBus === bus.id ? (
              /* Edit Mode */
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">Edit Bus</h3>
                  <button onClick={handleCancel} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Disabled Fields */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Bus Number</label>
                    <input
                      type="text"
                      value={bus.busNumber}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Total Seats</label>
                    <input
                      type="number"
                      value={bus.totalSeats}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Bus Type</label>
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
                  <label className="block text-xs font-medium text-slate-500 mb-1">Bus Name</label>
                  <input
                    type="text"
                    name="busName"
                    value={editForm.busName}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Departure Time</label>
                    <input
                      type="time"
                      name="departureTime"
                      value={editForm.departureTime}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Base Price/KM</label>
                    <input
                      type="number"
                      name="basePrice"
                      value={editForm.basePrice}
                      onChange={handleFormChange}
                      step="0.1"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Route</label>
                  <select
                    name="routeId"
                    value={editForm.routeId}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                  >
                    {routes.map((route) => (
                      <option key={route.id} value={route.id}>{route.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-2">Amenities</label>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map((amenity) => (
                      <label
                        key={amenity}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer transition-all text-sm ${
                          editForm.amenities.includes(amenity)
                            ? 'bg-sky-50 border-sky-300 text-sky-700'
                            : 'bg-white border-slate-300 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={editForm.amenities.includes(amenity)}
                          onChange={() => handleAmenityToggle(amenity)}
                          className="sr-only"
                        />
                        {getAmenityIcon(amenity)}
                        <span>{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>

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
                    <h3 className="text-lg font-semibold text-slate-800">{bus.busName}</h3>
                    <p className="text-sm text-slate-500">{bus.busNumber}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    bus.busType === 'Seating' ? 'bg-sky-100 text-sky-700' : 'bg-violet-100 text-violet-700'
                  }`}>
                    {bus.busType}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Route</p>
                    <p className="text-sm font-medium text-slate-700">{bus.route}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Departure</p>
                    <p className="text-sm font-medium text-slate-700">{bus.departureTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Total Seats</p>
                    <p className="text-sm font-medium text-slate-700">{bus.totalSeats}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Base Price/KM</p>
                    <p className="text-sm font-medium text-slate-700">₹{bus.basePrice}</p>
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
    </div>
  );
};

export default ManageBuses;
