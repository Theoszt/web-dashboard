import { Routes, Route, Navigate } from "react-router-dom";
import Overview from "../pages/page.jsx";
import Dashboardroute from "./dashboard-router.jsx";
import Login from "../pages/login.jsx";

/* AUTH CHECK (INLINE, TANPA FOLDER BARU) */
const RequireAuth = ({ children }) => {
  const token = localStorage.getItem("access_token");
    // const token = localStorage.clear()
  return token ? children : <Navigate to="/login" replace />;
};

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />


      <Route
        path="/"
        element={
          <RequireAuth>
            <Overview />
          </RequireAuth>
        }
      />
      <Route
        path="/dashboard/*"
        element={
          <RequireAuth>
            <Dashboardroute />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
