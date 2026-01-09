import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import UserProvider from "./context/UserContext.jsx";
import AdminProvider from "./context/AdminContext.jsx";
import BusProvider from "./context/BusContext.jsx";

createRoot(document.getElementById("root")).render(
  <AdminProvider>
    <UserProvider>
     <BusProvider>
      <App />
     </BusProvider> 
    </UserProvider>
  </AdminProvider>
);
