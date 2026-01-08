import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bus, Menu, X, User, ChevronDown } from "lucide-react";
import axios from "axios";
import { UserContext } from "../context/UserContext";
import { AdminContext } from "../context/AdminContext";
// import { use } from "react";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const { isAuthenticated, setUser, setRole } = useContext(UserContext);
  const user = sessionStorage.getItem("user");
  const { setAdmin } = useContext(AdminContext)
  const role = sessionStorage.getItem("role")
  const navigate = useNavigate();

  console.log(user);

  const handleLogout = async () => {
    try {

      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URI}/api/logout`,
        {},
        { withCredentials: true }
      );

      if (res?.data?.success === true) {

        setUser(null);
        setRole(null);
        setAdmin(null)


        sessionStorage.clear()


        setProfileDropdownOpen(false);
        setMobileMenuOpen(false);


        navigate("/");


        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (err) {
      console.error("LOGOUT ERROR:", err);


      setUser(null);
      setRole(null);
      sessionStorage.clear();
      navigate("/");

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };
  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <nav className="bg-[#1b4498] shadow-nav sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-blue-800">
            <Bus className="h-8 w-8 text-white" />
            <span className="text-xl font-bold tracking-tight text-white select-none">
              QuickBus
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {role ? (
              <>
                <Link
                  to="/my-bookings"
                  className="text-white hover:text-blue-200 transition-colors font-medium"
                >
                  My Bookings
                </Link>

                <div className="relative">
                  <button
                    onClick={() =>
                      setProfileDropdownOpen(!profileDropdownOpen)
                    }
                    className="flex items-center gap-2 text-slate-700 hover:text-white transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center">
                      <span className="text-blue-800 font-bold text-lg select-none">
                        {userInitial}
                      </span>
                    </div>
                    <ChevronDown
                      className={`text-white h-4 w-4 transition-transform ${profileDropdownOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-dropdown py-2 border border-blue-100">
                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="block px-4 py-2 dropdown-item transition-colors"
                      >
                        My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 dropdown-item transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="text-white px-5 py-2 rounded-lg font-semibold transition-colors shadow-sm orange-button-properties"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-2"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 " />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-blue-200">
            {role ? (
              <div className="space-y-3">
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-slate-300 hover:white py-2"
                >
                  My Bookings
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobieMenuOpen(false)}
                  className="block text-slate-300 hover:text-white py-2"
                >
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block text-slate-300 hover:text-white py-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold text-center"
              >
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
