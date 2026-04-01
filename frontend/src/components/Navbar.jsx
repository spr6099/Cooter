import React from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-white border-b shadow-sm sticky top-0 z-50">
      
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        
        {/* LEFT - LOGO / BRAND */}
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white px-3 py-1 rounded-lg font-bold text-sm">
            CE
          </div>
          <h1 className="text-lg font-semibold text-gray-800">
            Cooter Events
          </h1>
        </div>

        {/* RIGHT - USER / STATUS */}
        <div className="flex items-center gap-4">
          
          {/* Status Badge */}
          <span className="text-sm text-gray-500">
            {isAuthenticated ? "Welcome Back 👋" : "Guest"}
          </span>

          {/* Avatar */}
          <div className="w-9 h-9 bg-blue-500 text-white flex items-center justify-center rounded-full font-semibold">
            C
          </div>
        </div>

      </div>
    </div>
  );
};

export default Navbar;