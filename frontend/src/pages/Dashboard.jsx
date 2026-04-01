import React from "react";

const Dashboard = () => {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      
      {/* PAGE TITLE */}
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Dashboard
      </h1>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        
        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Total Events</p>
          <h2 className="text-2xl font-bold text-blue-600">24</h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Completed</p>
          <h2 className="text-2xl font-bold text-green-500">18</h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Pending</p>
          <h2 className="text-2xl font-bold text-yellow-500">6</h2>
        </div>

      </div>

      {/* RECENT EVENTS TABLE */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4">Recent Events</h2>

        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b">
              <th className="py-2">Event</th>
              <th>Date</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-b">
              <td className="py-2">Wedding Shoot</td>
              <td>12 Apr 2026</td>
              <td>
                <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs">
                  Completed
                </span>
              </td>
              <td>₹50,000</td>
            </tr>

            <tr className="border-b">
              <td className="py-2">Birthday Event</td>
              <td>18 Apr 2026</td>
              <td>
                <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-xs">
                  Pending
                </span>
              </td>
              <td>₹15,000</td>
            </tr>

            <tr>
              <td className="py-2">Corporate Event</td>
              <td>22 Apr 2026</td>
              <td>
                <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-xs">
                  Confirmed
                </span>
              </td>
              <td>₹80,000</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default Dashboard;