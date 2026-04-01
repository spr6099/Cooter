import React from "react";
import { useNavigate } from "react-router-dom";

const Main = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* 🔹 Navbar */}
      <nav className="flex justify-between items-center px-6 py-4 bg-white shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Cooter Events</h1>

        <button
          onClick={() => navigate("/login")}
          className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
        >
          Login
        </button>
      </nav>

      {/* 🔹 Hero Section */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-20">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          Plan Your Events Effortlessly 🎉
        </h2>

        <p className="text-gray-600 max-w-xl mb-6">
          Manage bookings, track events, and organize everything in one place.
          Simple, fast, and reliable.
        </p>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Get Started
          </button>

          <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-100">
            Learn More
          </button>
        </div>
      </section>

      {/* 🔹 Features */}
      <section className="grid md:grid-cols-3 gap-6 px-6 pb-20 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="font-semibold text-lg mb-2">Easy Booking</h3>
          <p className="text-gray-500 text-sm">
            Quickly create and manage event bookings.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="font-semibold text-lg mb-2">Track Payments</h3>
          <p className="text-gray-500 text-sm">
            Keep track of all payments and invoices.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="font-semibold text-lg mb-2">Manage Events</h3>
          <p className="text-gray-500 text-sm">
            Organize multiple events in one dashboard.
          </p>
        </div>
      </section>

      {/* 🔹 Footer */}
      <footer className="text-center py-6 text-gray-500 text-sm">
        © {new Date().getFullYear()} Cooter Events. All rights reserved.
      </footer>
    </div>
  );
};

export default Main;