import { useState } from 'react';
import { ClipboardList, Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';

const ViewBookings = () => {
  // Dummy bookings data
  const allBookings = [
    { id: 1, pnr: 'QB2026010901', status: 'Booked', userName: 'John D.', userEmail: 'john.d@email.com', busNumber: 'TX-1001', route: 'Dallas → Houston', travelDate: '2026-01-15', seats: 3, amount: 2850, bookedAt: '2026-01-09' },
    { id: 2, pnr: 'QB2026010902', status: 'Booked', userName: 'Sarah M.', userEmail: 'sarah.m@email.com', busNumber: 'TX-1002', route: 'Austin → San Antonio', travelDate: '2026-01-16', seats: 2, amount: 1800, bookedAt: '2026-01-09' },
    { id: 3, pnr: 'QB2026010903', status: 'Cancelled', userName: 'Mike R.', userEmail: 'mike.r@email.com', busNumber: 'TX-1003', route: 'Houston → Dallas', travelDate: '2026-01-14', seats: 1, amount: 950, bookedAt: '2026-01-08' },
    { id: 4, pnr: 'QB2026010904', status: 'Booked', userName: 'Emily K.', userEmail: 'emily.k@email.com', busNumber: 'TX-1004', route: 'San Antonio → Austin', travelDate: '2026-01-17', seats: 4, amount: 3600, bookedAt: '2026-01-08' },
    { id: 5, pnr: 'QB2026010905', status: 'Booked', userName: 'David L.', userEmail: 'david.l@email.com', busNumber: 'TX-1005', route: 'Dallas → Austin', travelDate: '2026-01-18', seats: 2, amount: 2200, bookedAt: '2026-01-08' },
    { id: 6, pnr: 'QB2026010906', status: 'Cancelled', userName: 'Lisa P.', userEmail: 'lisa.p@email.com', busNumber: 'TX-1001', route: 'Dallas → Houston', travelDate: '2026-01-13', seats: 1, amount: 950, bookedAt: '2026-01-07' },
    { id: 7, pnr: 'QB2026010907', status: 'Booked', userName: 'Tom H.', userEmail: 'tom.h@email.com', busNumber: 'TX-1002', route: 'Austin → San Antonio', travelDate: '2026-01-19', seats: 3, amount: 2700, bookedAt: '2026-01-07' },
    { id: 8, pnr: 'QB2026010908', status: 'Booked', userName: 'Anna W.', userEmail: 'anna.w@email.com', busNumber: 'TX-1003', route: 'Houston → Dallas', travelDate: '2026-01-20', seats: 2, amount: 1900, bookedAt: '2026-01-07' },
    { id: 9, pnr: 'QB2026010909', status: 'Booked', userName: 'Chris B.', userEmail: 'chris.b@email.com', busNumber: 'TX-1004', route: 'San Antonio → Austin', travelDate: '2026-01-21', seats: 5, amount: 4500, bookedAt: '2026-01-06' },
    { id: 10, pnr: 'QB2026010910', status: 'Cancelled', userName: 'Jessica N.', userEmail: 'jessica.n@email.com', busNumber: 'TX-1005', route: 'Dallas → Austin', travelDate: '2026-01-12', seats: 2, amount: 2200, bookedAt: '2026-01-06' },
    { id: 11, pnr: 'QB2026010911', status: 'Booked', userName: 'Robert G.', userEmail: 'robert.g@email.com', busNumber: 'TX-1001', route: 'Dallas → Houston', travelDate: '2026-01-22', seats: 1, amount: 950, bookedAt: '2026-01-06' },
    { id: 12, pnr: 'QB2026010912', status: 'Booked', userName: 'Karen F.', userEmail: 'karen.f@email.com', busNumber: 'TX-1002', route: 'Austin → San Antonio', travelDate: '2026-01-23', seats: 2, amount: 1800, bookedAt: '2026-01-05' },
  ];

  const [searchPnr, setSearchPnr] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedBooking, setExpandedBooking] = useState(null);

  const itemsPerPage = 5;

  // Filter and sort bookings
  let filteredBookings = allBookings.filter((booking) => {
    const matchesPnr = booking.pnr.toLowerCase().includes(searchPnr.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesPnr && matchesStatus;
  });

  // Sort
  filteredBookings.sort((a, b) => {
    if (sortBy === 'date_desc') return new Date(b.bookedAt) - new Date(a.bookedAt);
    if (sortBy === 'date_asc') return new Date(a.bookedAt) - new Date(b.bookedAt);
    if (sortBy === 'status') return a.status.localeCompare(b.status);
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + itemsPerPage);

  const toggleExpand = (id) => {
    setExpandedBooking(expandedBooking === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="w-7 h-7 text-sky-600" />
          View All Bookings
        </h1>
        <p className="text-slate-600 mt-1">Browse and search all bookings across the platform.</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search by PNR */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchPnr}
              onChange={(e) => { setSearchPnr(e.target.value); setCurrentPage(1); }}
              placeholder="Search by PNR..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            <option value="all">All Status</option>
            <option value="Booked">Booked</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            <option value="date_desc">Latest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="status">By Status</option>
          </select>
        </div>
      </div>

      {/* Booking Cards */}
      <div className="space-y-4">
        {paginatedBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
          >
            {/* Main Card Content */}
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                  {/* PNR */}
                  <div>
                    <p className="text-xs text-slate-500">PNR</p>
                    <p className="text-sm font-semibold text-slate-800">{booking.pnr}</p>
                  </div>

                  {/* Status */}
                  <span
                    className={`inline-flex self-start px-2.5 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'Booked'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {booking.status}
                  </span>

                  {/* User */}
                  <div>
                    <p className="text-xs text-slate-500">User</p>
                    <p className="text-sm font-medium text-slate-700">{booking.userName}</p>
                  </div>

                  {/* Route */}
                  <div>
                    <p className="text-xs text-slate-500">Route</p>
                    <p className="text-sm font-medium text-slate-700">{booking.route}</p>
                  </div>

                  {/* Travel Date */}
                  <div>
                    <p className="text-xs text-slate-500">Travel Date</p>
                    <p className="text-sm font-medium text-slate-700">{booking.travelDate}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Amount */}
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Amount</p>
                    <p className="text-sm font-bold text-slate-800">₹{booking.amount}</p>
                  </div>

                  {/* Expand Button */}
                  <button
                    onClick={() => toggleExpand(booking.id)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    {expandedBooking === booking.id ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedBooking === booking.id && (
              <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-0 border-t border-slate-100">
                <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Bus Number</p>
                    <p className="font-medium text-slate-700">{booking.busNumber}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Seats Booked</p>
                    <p className="font-medium text-slate-700">{booking.seats}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Booked On</p>
                    <p className="font-medium text-slate-700">{booking.bookedAt}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">User Email</p>
                    <p className="font-medium text-slate-700">{booking.userEmail}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {paginatedBookings.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No bookings found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <p className="text-sm text-slate-600">
            Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredBookings.length)} of {filteredBookings.length} bookings
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-4 py-2 text-sm font-medium text-slate-700">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBookings;
