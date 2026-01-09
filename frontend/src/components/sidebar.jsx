import { NavLink } from "react-router-dom";
import {
  FaUser,
  FaBell,
  FaChartBar,
  FaBuilding,
  FaFolder,
  FaMap,
  FaIdCard,
  FaHouse,
  FaRightFromBracket,
} from "react-icons/fa6";
import logo from "../assets/logo.png";
const menu = [
  { name: "Tenaga Kerja", path: "/dashboard/tki", icon: FaUser },
  { name: "Resiko Usaha", path: "/dashboard/resiko", icon: FaBell },
  { name: "Investasi", path: "/dashboard/investasi", icon: FaChartBar },
  { name: "Skala Usaha", path: "/dashboard/skala", icon: FaBuilding },
  { name: "KBLI", path: "/dashboard/kbli", icon: FaFolder },
  { name: "Sektor Pembinaan", path: "/dashboard/sektor-pembinaan", icon: FaMap },
  { name: "Jenis Perusahaan", path: "/dashboard/jenis-perusahaan", icon: FaIdCard },
];
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("access_token");
    navigate("/login");
  };
  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-white border-r border-gray-200 flex flex-col justify-between p-5 z-50">
      {/* Top Section */}
      <div>
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <img
            src={logo}
            alt="DISPERINAKER+ Logo"
            className="w-[180px] object-contain"
          />
        </div>

        {/* Menu Utama */}
        <nav className="space-y-1">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm transition-colors ${
                    isActive
                      ? "bg-[#e8f5fb] text-[#2a9db5] font-semibold"
                      : "text-gray-700 hover:bg-[#f2f8fb]"
                  }`
                }
              >
                <Icon className="text-base" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section - Beranda & Keluar (jarak lebih lega) */}
      <div className="pt-6 border-t border-gray-200 space-y-3">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-3 py-3 rounded-[10px] text-sm text-gray-700 hover:bg-[#f2f8fb] transition-colors"
        >
          <FaHouse className="text-base" />
          Beranda
        </NavLink>

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-[10px] text-sm text-gray-700 hover:bg-[#f2f8fb] transition-colors"
        >
          <FaRightFromBracket className="text-base" />
          Keluar
        </button>
      </div>
    </aside>
  );
}