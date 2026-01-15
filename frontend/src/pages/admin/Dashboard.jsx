import { Bus, Route, ClipboardList, CheckCircle, XCircle, IndianRupee } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { AdminContext } from '../../context/AdminContext';
import axios from 'axios';

const Dashboard = () => {
  const {AdminData} = useContext(AdminContext)

  const [dashboard,setDashboard] = useState({})
  const [recentBookings,setRecentBookings] = useState([])

  useEffect(()=>{
    fetchDashboard()
  },[])


  const fetchDashboard = async()=>{
    try {
      const response = await axios.get(`${import.meta.env.VITE_BASE_URI}/api/admin/dashboard/home`,{withCredentials:true})
      setDashboard(response.data)
      setRecentBookings(response.data.recentTickets)
    } catch (error) {
      console.error(error)
    }
  }
  
  const summaryData = [
    { label: 'Total Buses', value: dashboard.totalBus, icon: Bus, color: 'bg-sky-500' },
    { label: 'Total Routes', value: dashboard.totalRoutes, icon: Route, color: 'bg-emerald-500' },
    { label: 'Total Bookings', value: dashboard.totalBookiings, icon: ClipboardList, color: 'bg-violet-500' },
    { label: 'Active Bookings', value: dashboard.activeBooking, icon: CheckCircle, color: 'bg-amber-500' },
    { label: 'Cancelled Bookings', value: dashboard.cancelledBooking, icon: XCircle, color: 'bg-rose-500' },
    { label: 'Total Revenue', value: `₹${Math.ceil(dashboard.totalrevenue)}`, icon: IndianRupee, color: 'bg-teal-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome back! Here's an overview of your system.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryData.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">{item.label}</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{item.value}</p>
              </div>
              <div className={`${item.color} p-3 rounded-lg`}>
                <item.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">Recent Bookings</h2>
          <p className="text-sm text-slate-500 mt-1">Latest booking activity across the platform</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  PNR
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Route
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBookings.map((booking, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                    {booking.pnr}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {booking.route}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        booking.status === 'current'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {booking.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
