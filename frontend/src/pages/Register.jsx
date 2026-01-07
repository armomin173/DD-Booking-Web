import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  loginStart,
  loginSuccess,
  loginFailure,
} from "../store/features/authSlice";
import { User, Mail, Lock, Eye, EyeOff, Phone } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email";

    if (!formData.phone.trim())
      newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(formData.phone))
      newErrors.phone = "Invalid phone number";

    if (!formData.password)
      newErrors.password = "Password required";
    else if (formData.password.length < 6)
      newErrors.password = "Minimum 6 characters";

    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  dispatch(loginStart());

  try {
    const res = await axios.post(
      `${import.meta.env.VITE_BASE_URI}/api/user/register`,
      formData
    );

    if (res.data.success === true) {
      dispatch(
        loginSuccess({
          user: res.data.user,
          role: res.data.role || "user",
        })
      );

      toast.success("Registration successful 🎉");
      navigate("/");
    } else {
      dispatch(loginFailure(res.data.message || "Registration failed"));
    }
  } catch (err) {
    dispatch(
      loginFailure(
        err.response?.data?.message || "Internal server error"
      )
    );
  }
};


  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-auth p-8">
        <h1 className="text-2xl font-bold text-center mb-2">Create Account</h1>
        <p className="text-gray-500 text-center mb-6">
          Join QuickBus and start booking
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <Input
            icon={User}
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleInputChange}
            error={errors.name}
          />

          {/* Email */}
          <Input
            icon={Mail}
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
          />

          {/* Phone */}
          <Input
            icon={Phone}
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleInputChange}
            error={errors.phone}
          />

          {/* Password */}
          <PasswordInput
            name="password"
            placeholder="Password"
            value={formData.password}
            show={showPassword}
            toggle={() => setShowPassword(!showPassword)}
            onChange={handleInputChange}
            error={errors.password}
          />

          {/* Confirm Password */}
          <PasswordInput
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            show={showPassword}
            toggle={() => setShowPassword(!showPassword)}
            onChange={handleInputChange}
            error={errors.confirmPassword}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

/* Reusable Inputs */
const Input = ({ icon: Icon, error, ...props }) => (
  <div>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        {...props}
        className={`w-full pl-10 py-3 rounded-xl border ${
          error ? "border-red-500" : "border-gray-200"
        } bg-gray-50 focus:ring-2 focus:ring-blue-500`}
      />
    </div>
    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);

const PasswordInput = ({ show, toggle, error, ...props }) => (
  <div>
    <div className="relative">
      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type={show ? "text" : "password"}
        {...props}
        className={`w-full pl-10 pr-10 py-3 rounded-xl border ${
          error ? "border-red-500" : "border-gray-200"
        } bg-gray-50`}
      />
      <button
        type="button"
        onClick={toggle}
        className="absolute right-3 top-1/2 -translate-y-1/2"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);

export default Register;
