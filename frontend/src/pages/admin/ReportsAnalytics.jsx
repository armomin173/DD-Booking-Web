import { useState } from "react";
import {
  IndianRupee,
  ClipboardList,
  TrendingUp,
  XCircle,
  Printer,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

const ReportsAnalytics = () => {
  const [scope, setScope] = useState("week");

  // Dummy data for different scopes - structured for easy replacement
  const dummyData = {
    week: {
      totalRevenue: "₹4,21,000",
      totalBookings: 1155,
      avgRevenuePerBooking: "₹365",
      cancellationRate: "8.2%",
      revenueTrend: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        data: [45000, 52000, 48000, 61000, 55000, 78000, 82000],
      },
      bookingsTrend: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        data: [120, 145, 132, 168, 155, 210, 225],
      },
      revenueByRoute: {
        labels: [
          "Dallas → Houston",
          "Austin → San Antonio",
          "Houston → Dallas",
          "San Antonio → Austin",
          "Dallas → Austin",
        ],
        data: [125000, 98000, 115000, 87000, 96000],
      },
      revenueByBus: {
        labels: [
          "Volvo AC Sleeper",
          "Mercedes Multi-Axle",
          "Scania Premium",
          "Ashok Leyland",
          "Tata Luxury",
        ],
        data: [145000, 132000, 118000, 95000, 88000],
      },
      topTrips: [
        {
          name: "Dallas → Houston (Morning)",
          bookings: 245,
          revenue: "₹89,425",
        },
        {
          name: "Austin → San Antonio (Evening)",
          bookings: 198,
          revenue: "₹72,270",
        },
        { name: "Houston → Dallas (Night)", bookings: 176, revenue: "₹64,240" },
      ],
      topBuses: [
        { name: "Volvo AC Sleeper - TX001", trips: 42, revenue: "₹1,45,000" },
        {
          name: "Mercedes Multi-Axle - TX002",
          trips: 38,
          revenue: "₹1,32,000",
        },
        { name: "Scania Premium - TX003", trips: 35, revenue: "₹1,18,000" },
      ],
    },
    month: {
      totalRevenue: "₹18,45,000",
      totalBookings: 4820,
      avgRevenuePerBooking: "₹383",
      cancellationRate: "7.5%",
      revenueTrend: {
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        data: [420000, 465000, 478000, 482000],
      },
      bookingsTrend: {
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        data: [1100, 1220, 1250, 1250],
      },
      revenueByRoute: {
        labels: [
          "Dallas → Houston",
          "Austin → San Antonio",
          "Houston → Dallas",
          "San Antonio → Austin",
          "Dallas → Austin",
        ],
        data: [520000, 410000, 480000, 365000, 400000],
      },
      revenueByBus: {
        labels: [
          "Volvo AC Sleeper",
          "Mercedes Multi-Axle",
          "Scania Premium",
          "Ashok Leyland",
          "Tata Luxury",
        ],
        data: [580000, 520000, 465000, 380000, 350000],
      },
      topTrips: [
        {
          name: "Dallas → Houston (Morning)",
          bookings: 980,
          revenue: "₹3,57,700",
        },
        {
          name: "Austin → San Antonio (Evening)",
          bookings: 792,
          revenue: "₹2,89,080",
        },
        {
          name: "Houston → Dallas (Night)",
          bookings: 704,
          revenue: "₹2,56,960",
        },
      ],
      topBuses: [
        { name: "Volvo AC Sleeper - TX001", trips: 168, revenue: "₹5,80,000" },
        {
          name: "Mercedes Multi-Axle - TX002",
          trips: 152,
          revenue: "₹5,20,000",
        },
        { name: "Scania Premium - TX003", trips: 140, revenue: "₹4,65,000" },
      ],
    },
    overall: {
      totalRevenue: "₹1,24,85,000",
      totalBookings: 32450,
      avgRevenuePerBooking: "₹385",
      cancellationRate: "6.8%",
      revenueTrend: {
        labels: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ],
        data: [
          980000, 1050000, 1120000, 1080000, 1150000, 1200000, 1100000, 1180000,
          1220000, 1280000, 1350000, 1400000,
        ],
      },
      bookingsTrend: {
        labels: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ],
        data: [
          2500, 2680, 2850, 2750, 2920, 3050, 2800, 3000, 3100, 3250, 3450,
          3600,
        ],
      },
      revenueByRoute: {
        labels: [
          "Dallas → Houston",
          "Austin → San Antonio",
          "Houston → Dallas",
          "San Antonio → Austin",
          "Dallas → Austin",
        ],
        data: [3500000, 2750000, 3200000, 2450000, 2680000],
      },
      revenueByBus: {
        labels: [
          "Volvo AC Sleeper",
          "Mercedes Multi-Axle",
          "Scania Premium",
          "Ashok Leyland",
          "Tata Luxury",
        ],
        data: [3850000, 3480000, 3120000, 2550000, 2350000],
      },
      topTrips: [
        {
          name: "Dallas → Houston (Morning)",
          bookings: 6580,
          revenue: "₹24,01,700",
        },
        {
          name: "Austin → San Antonio (Evening)",
          bookings: 5316,
          revenue: "₹19,40,340",
        },
        {
          name: "Houston → Dallas (Night)",
          bookings: 4720,
          revenue: "₹17,22,800",
        },
      ],
      topBuses: [
        {
          name: "Volvo AC Sleeper - TX001",
          trips: 1128,
          revenue: "₹38,50,000",
        },
        {
          name: "Mercedes Multi-Axle - TX002",
          trips: 1020,
          revenue: "₹34,80,000",
        },
        { name: "Scania Premium - TX003", trips: 940, revenue: "₹31,20,000" },
      ],
    },
  };

  const currentData = dummyData[scope];

  // Report Cards Data
  const reportCards = [
    {
      label: "Total Revenue",
      value: currentData.totalRevenue,
      icon: IndianRupee,
      color: "bg-teal-500",
    },
    {
      label: "Total Bookings",
      value: currentData.totalBookings,
      icon: ClipboardList,
      color: "bg-violet-500",
    },
    {
      label: "Avg Revenue/Booking",
      value: currentData.avgRevenuePerBooking,
      icon: TrendingUp,
      color: "bg-emerald-500",
    },
    {
      label: "Cancellation Rate",
      value: currentData.cancellationRate,
      icon: XCircle,
      color: "bg-rose-500",
    },
  ];

  // Chart configurations
  const revenueTrendChartData = {
    labels: currentData.revenueTrend.labels,
    datasets: [
      {
        label: "Revenue (₹)",
        data: currentData.revenueTrend.data,
        backgroundColor: "rgba(14, 165, 233, 0.7)",
        borderColor: "rgb(14, 165, 233)",
        borderWidth: 2,
        tension: 0.3,
      },
    ],
  };

  const bookingsTrendChartData = {
    labels: currentData.bookingsTrend.labels,
    datasets: [
      {
        label: "Bookings",
        data: currentData.bookingsTrend.data,
        backgroundColor: "rgba(16, 185, 129, 0.7)",
        borderColor: "rgb(16, 185, 129)",
        borderWidth: 2,
        tension: 0.3,
      },
    ],
  };

  const revenueByRouteChartData = {
    labels: currentData.revenueByRoute.labels,
    datasets: [
      {
        label: "Revenue (₹)",
        data: currentData.revenueByRoute.data,
        backgroundColor: [
          "rgba(14, 165, 233, 0.7)",
          "rgba(16, 185, 129, 0.7)",
          "rgba(139, 92, 246, 0.7)",
          "rgba(245, 158, 11, 0.7)",
          "rgba(239, 68, 68, 0.7)",
        ],
        borderColor: [
          "rgb(14, 165, 233)",
          "rgb(16, 185, 129)",
          "rgb(139, 92, 246)",
          "rgb(245, 158, 11)",
          "rgb(239, 68, 68)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const revenueByBusChartData = {
    labels: currentData.revenueByBus.labels,
    datasets: [
      {
        label: "Revenue (₹)",
        data: currentData.revenueByBus.data,
        backgroundColor: [
          "rgba(99, 102, 241, 0.7)",
          "rgba(236, 72, 153, 0.7)",
          "rgba(20, 184, 166, 0.7)",
          "rgba(251, 146, 60, 0.7)",
          "rgba(168, 85, 247, 0.7)",
        ],
        borderColor: [
          "rgb(99, 102, 241)",
          "rgb(236, 72, 153)",
          "rgb(20, 184, 166)",
          "rgb(251, 146, 60)",
          "rgb(168, 85, 247)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const handlePrint = () => {
    window.print();
  };

  const getScopeLabel = () => {
    switch (scope) {
      case "week":
        return "This Week";
      case "month":
        return "This Month";
      case "overall":
        return "Overall";
      default:
        return "";
    }
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      {/* Print Styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-area, .print-area * {
              visibility: visible;
            }
            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 20px;
            }
            .no-print {
              display: none !important;
            }
            .print-header {
              display: block !important;
            }
          }
        `}
      </style>

      <div className="space-y-6">
        {/* Page Header with Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Reports & Analytics
            </h1>
            <p className="text-slate-600 mt-1">
              View detailed analytics and performance reports.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="overall">Overall</option>
            </select>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
          </div>
        </div>

        {/* Print Area */}
        <div className="print-area">
          {/* Print Header - Only visible in print */}
          <div className="print-header hidden mb-8 text-center border-b-2 border-slate-200 pb-6">
            <h1 className="text-3xl font-bold text-slate-800">
              QuickBus – Analytics Report
            </h1>
            <p className="text-lg text-slate-600 mt-2">
              Scope: {getScopeLabel()}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Generated on: {getCurrentDate()}
            </p>
          </div>

          {/* Report Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reportCards.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 font-medium">
                      {item.label}
                    </p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                      {item.value}
                    </p>
                  </div>
                  <div className={`${item.color} p-3 rounded-lg no-print`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="space-y-6 mt-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Trends & Analysis
            </h2>

            {/* Charts Grid - 2x2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Trend */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-base font-semibold text-slate-700 mb-4">
                  Revenue Trend
                </h3>
                <div className="h-64">
                  <Line data={revenueTrendChartData} options={chartOptions} />
                </div>
              </div>

              {/* Bookings Trend */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-base font-semibold text-slate-700 mb-4">
                  Bookings Trend
                </h3>
                <div className="h-64">
                  <Line data={bookingsTrendChartData} options={chartOptions} />
                </div>
              </div>

              {/* Revenue by Route */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-base font-semibold text-slate-700 mb-4">
                  Revenue by Route
                </h3>
                <div className="h-64">
                  <Bar data={revenueByRouteChartData} options={chartOptions} />
                </div>
              </div>

              {/* Revenue by Bus */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-base font-semibold text-slate-700 mb-4">
                  Revenue by Bus
                </h3>
                <div className="h-64">
                  <Bar data={revenueByBusChartData} options={chartOptions} />
                </div>
              </div>
            </div>
          </div>

          {/* Performance Cards Section */}
          <div className="space-y-6 mt-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Top Performers
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Performing Trips */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="text-base font-semibold text-slate-700">
                    Top Performing Trips
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {currentData.topTrips.map((trip, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">
                            {trip.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {trip.bookings} bookings
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-600">
                          {trip.revenue}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Performing Buses */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="text-base font-semibold text-slate-700">
                    Top Performing Buses
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {currentData.topBuses.map((bus, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-violet-100 text-violet-700 rounded-full flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">
                            {bus.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {bus.trips} trips
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-600">
                          {bus.revenue}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportsAnalytics;
