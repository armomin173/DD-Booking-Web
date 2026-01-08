import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { store } from './store/store'

// Layouts
import MainLayout from './layout/MainLayout';
import AuthLayout from './layout/AuthLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import BusList from './pages/BusList';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';
import AdminRegister from './pages/admin/Register'
import BookingConfirmation from './pages/BookingConfirmation';
import BookingCancellation from './pages/BookingCancellation';
import SeatSelection from './pages/SeatSelection';
import Payment from './pages/Payment';


const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// App Routes Component (needs to be inside Redux Provider)
const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Layout Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/buses" element={<BusList />} />

          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Auth Layout Routes (no navbar/footer) */}
        <Route element={<AuthLayout />}>
          {/* user */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          {/* admin */}
          <Route path='/admin-register' element={<AdminRegister />} />
        </Route>

        {/* Standalone pages without navbar/footer */}
        <Route path="/booking-confirmation" element={<BookingConfirmation />} />
        <Route path="/booking-cancellation" element={<BookingCancellation />} />
                  <Route path="/seat-selection" element={<SeatSelection />} />
                  <Route path="/payment" element={<Payment />} />

        {/* 404 Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => (
  <Provider store={store}>
    <AppRoutes />
  </Provider>
);

export default App;
