import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/sidebar.jsx";

import DashboardDummy from "../pages/dashboard/dummy.jsx";
import DashboardTKI from "../pages/dashboard/tki.jsx";
import DashboardInvestasi from "../pages/dashboard/investasi.jsx";
import Dashboardresiko from "../pages/dashboard/resiko.jsx";
import Dashboardskala from "../pages/dashboard/skala.jsx";
import DashboardKbli from "../pages/dashboard/kbli.jsx";
import Dashboardjenisperusahaan from "../pages/dashboard/jenis_perusahaan.jsx";
export default function DashboardRouter() {
  return (
    <div className=" min-h-screen bg-[#f9fafb]">
      {/* Sidebar */}
      <Sidebar />

      {/* Konten Dashboard */}
      <main className="ml-[240px] p-2">
        <Routes>
          <Route index element={<DashboardDummy />} />
          <Route path="tki" element={<DashboardTKI />} />
          <Route path="investasi" element={<DashboardInvestasi />} />
          <Route path="resiko" element={<Dashboardresiko />} />
          <Route path="skala" element={<Dashboardskala />} />
          <Route path="kbli" element={<DashboardKbli />} />
          <Route path="jenis-perusahaan" element={<Dashboardjenisperusahaan />} />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </main>
    </div>
  );
}
