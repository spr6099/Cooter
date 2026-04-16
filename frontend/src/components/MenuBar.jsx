import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const MenuBar = () => {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      const res = await logout();
      if (res.status === 200) {
        navigate("/login");
      }
    } catch (error) {
      const message = error.response?.data?.message || "Something went wrong";
      alert(message);
    }
  };

  const linkClass =
    "block md:inline px-4 py-2 rounded-lg transition hover:bg-white/20";

  const activeClass = "bg-white text-blue-600 shadow";

  const navLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/create", label: "Create Event" },
    { to: "/events", label: "Events" },
    { to: "/event_images", label: "Images" },
    { to: "/report", label: "Report" },
    { to: "/invoice", label: "Invoice/Bill" },
  ];

  return (
    <div className="backdrop-blur-md bg-blue-600/90 text-white px-4 md:px-6 py-3 shadow-md sticky top-0 z-50">
      
      <div className="flex justify-between items-center">
        
        {/* LOGO / TITLE */}
        <h1 className="font-semibold text-lg">Event App</h1>

        {/* HAMBURGER (MOBILE) */}
        <button
          className="md:hidden text-2xl"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex gap-2 font-medium">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `${linkClass} ${isActive ? activeClass : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* RIGHT MENU (DESKTOP) */}
        <div className="hidden md:flex gap-2 items-center">
          {!isAuthenticated ? (
            <NavLink
              to="/login"
              className="px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold"
            >
              Login
            </NavLink>
          ) : (
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-black/20 hover:bg-black/30 rounded-lg"
            >
              Logout
            </button>
          )}
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="md:hidden mt-3 space-y-2 bg-white/10 p-3 rounded-lg">
          
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `${linkClass} ${isActive ? activeClass : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <div className="pt-2 border-t border-white/20">
            {!isAuthenticated ? (
              <NavLink
                to="/login"
                className="block px-4 py-2 bg-white text-blue-600 rounded-lg text-center"
              >
                Login
              </NavLink>
            ) : (
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 bg-black/20 rounded-lg"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuBar;