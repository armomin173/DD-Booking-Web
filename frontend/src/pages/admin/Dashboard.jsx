import { Bus, Route, ClipboardList, CheckCircle, XCircle, IndianRupee } from 'lucide-react';
import { useContext } from 'react';
import { AdminContext } from '../../context/AdminContext';

const Dashboard = () => {
  const {AdminData} = useContext(AdminContext)
  console.log(AdminData);
  
  // Dummy data for summary cards
  const summaryData = [
    { label: 'Total Buses', value: 24, icon: Bus, color: 'bg-sky-500' },
    { label: 'Total Routes', value: 18, icon: Route, color: 'bg-emerald-500' },
    { label: 'Total Bookings', value: 1547, icon: ClipboardList, color: 'bg-violet-500' },
    { label: 'Active Bookings', value: 892, icon: CheckCircle, color: 'bg-amber-500' },
    { label: 'Cancelled Bookings', value: 127, icon: XCircle, color: 'bg-rose-500' },
    { label: 'Total Revenue', value: '₹4,85,200', icon: IndianRupee, color: 'bg-teal-500' },
  ];

  // Dummy recent bookings data
  const recentBookings = [
    { pnr: 'QB2024001234', route: 'Dallas → Houston', status: 'Booked', date: '2026-01-09' },
    { pnr: 'QB2024001235', route: 'Austin → San Antonio', status: 'Booked', date: '2026-01-09' },
    { pnr: 'QB2024001236', route: 'Houston → Dallas', status: 'Cancelled', date: '2026-01-08' },
    { pnr: 'QB2024001237', route: 'San Antonio → Austin', status: 'Booked', date: '2026-01-08' },
    { pnr: 'QB2024001238', route: 'Dallas → Austin', status: 'Booked', date: '2026-01-08' },
    { pnr: 'QB2024001239', route: 'Houston → San Antonio', status: 'Cancelled', date: '2026-01-07' },
    { pnr: 'QB2024001240', route: 'Austin → Dallas', status: 'Booked', date: '2026-01-07' },
    { pnr: 'QB2024001241', route: 'San Antonio → Houston', status: 'Booked', date: '2026-01-07' },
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
                        booking.status === 'Booked'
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
