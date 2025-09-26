// src/components/TopNavbar.jsx
import { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

export default function TopNavbar({ title, active }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ดึง path ให้ถูกทั้ง BrowserRouter และ HashRouter
  const path = useMemo(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const raw = hash?.startsWith("#/") ? hash.slice(1) : location.pathname;
    const clean = raw.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
    return clean;
  }, [location.pathname]);

  // map path -> active tab (อัตโนมัติ ถ้าไม่ได้ส่ง prop active มา)
  const autoActive =
    path.startsWith("/my-bookings") ? "bookings" :
    path.startsWith("/profile")     ? "me" :
    /* default */                     "home";

  // map path -> title (อัตโนมัติ ถ้าไม่ได้ส่ง prop title มา)
  const autoTitle =
    path.startsWith("/my-bookings") ? "MY BOOKINGS" :
    path.startsWith("/profile")     ? "MY PROFILE"  :
    path.startsWith("/book")        ? "BOOK A TABLE":
                                      "DINE UP";

  const currentActive = active ?? autoActive;
  const currentTitle  = title  ?? autoTitle;

  // ฟังก์ชัน Logout (เผื่อจะใช้ภายหลัง)
  const handleLogout = () => {
    // localStorage.removeItem("token"); localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-gray-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <div
            className="flex items-center cursor-pointer"
            onClick={() => navigate("/book")}
            aria-label="Go to Home"
          >
            <img
              src={logo}
              alt="DINEUP Logo"
              className="h-12 w-12 object-contain"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
            <span className="ml-1 sm:ml-2 text-lg sm:text-xl font-bold text-sky-400">
              DINEUP
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <NavBtn
              label="Home"
              active={currentActive === "home"}
              onClick={() => navigate("/book")}
            />
            <NavBtn
              label="Booking"
              active={currentActive === "bookings"}
              onClick={() => navigate("/my-bookings")}
            />
            <NavBtn
              label="Me"
              active={currentActive === "me"}
              onClick={() => navigate("/profile")}
            />
            <NavBtn
              label="Sign Up"
              onClick={() => navigate("/register")}
            />
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-50">
            <div className="px-4 py-2 space-y-1">
              <MobileNavBtn
                label="Home"
                active={currentActive === "home"}
                onClick={() => { navigate("/book"); setMobileMenuOpen(false); }}
              />
              <MobileNavBtn
                label="Booking"
                active={currentActive === "bookings"}
                onClick={() => { navigate("/my-bookings"); setMobileMenuOpen(false); }}
              />
              <MobileNavBtn
                label="Me"
                active={currentActive === "me"}
                onClick={() => { navigate("/profile"); setMobileMenuOpen(false); }}
              />
              <MobileNavBtn
                label="Sign Up"
                onClick={() => { navigate("/register"); setMobileMenuOpen(false); }}
              />
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

function NavBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`text-sm transition-colors ${
        active ? "text-sky-500 font-semibold" : "text-gray-700 hover:text-gray-900"
      }`}
    >
      {label}
    </button>
  );
}

function MobileNavBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`block w-full text-left py-2 transition-colors ${
        active ? "text-sky-500 font-semibold" : "text-gray-700 hover:text-gray-900"
      }`}
    >
      {label}
    </button>
  );
}
