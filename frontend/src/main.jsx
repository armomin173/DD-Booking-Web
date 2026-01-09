import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import UserProvider from "./context/UserContext.jsx";
import AdminProvider from "./context/AdminContext.jsx";
import BusProvider from "./context/BusContext.jsx";
import RouteProvider from "./context/RouteContex.jsx";

createRoot(document.getElementById("root")).render(
  <AdminProvider>
    <UserProvider>
      <RouteProvider>
        <BusProvider>
          <App />
        </BusProvider>
      </RouteProvider>
    </UserProvider>
  </AdminProvider>
);
