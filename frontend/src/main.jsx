import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import UserProvider from "./context/UserContext.jsx";
import AuthAdminProvider from "./context/AuthAdminContext.jsx";
import BusProvider from "./context/BusContext.jsx";
import RouteProvider from "./context/RouteContex.jsx";
import AdminProvider from "./context/AdminContext.jsx";

createRoot(document.getElementById("root")).render(
  <AuthAdminProvider>
    <AdminProvider>
    <UserProvider>
      <RouteProvider>
        <BusProvider>
          <App />
        </BusProvider>
      </RouteProvider>
    </UserProvider>
    </AdminProvider>
  </AuthAdminProvider>
);
