import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const MenuBar = () => {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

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
    "px-4 py-2 rounded-lg transition-all duration-200 hover:bg-white/20";

  const activeClass = "bg-white text-blue-600 shadow";

  return (
    <div className="backdrop-blur-md bg-blue-600/90 text-white px-6 py-3 shadow-md sticky top-0 z-50">
      <div className="flex justify-between items-center">
        {/* LEFT MENU */}
        <div className="flex gap-2 font-medium">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/create"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Create Event
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Events
          </NavLink>

          <NavLink
            to="/event_images"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Images
          </NavLink>
          <NavLink
            to="/report"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Report
          </NavLink>
          <NavLink
            to="/invoice"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""}`
            }
          >
            Invoice/Bill
          </NavLink>
        </div>

        {/* RIGHT MENU */}
        <div className="flex gap-2 items-center">
          {!isAuthenticated ? (
            <NavLink
              to="/login"
              className="px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              Login
            </NavLink>
          ) : (
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-black/20 hover:bg-black/30 rounded-lg transition"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuBar;
