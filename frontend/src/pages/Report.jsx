import React from "react";

const Report = () => {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* TITLE */}
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Reports
      </h1>

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-wrap gap-4 items-center">
        <input
          type="date"
          className="border p-2 rounded-lg text-sm"
        />
        <input
          type="date"
          className="border p-2 rounded-lg text-sm"
        />

        <select className="border p-2 rounded-lg text-sm">
          <option>All Status</option>
          <option>Completed</option>
          <option>Pending</option>
          <option>Confirmed</option>
        </select>

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Generate
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Total Revenue</p>
          <h2 className="text-xl font-bold text-blue-600">₹1,45,000</h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Total Events</p>
          <h2 className="text-xl font-bold">32</h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Completed</p>
          <h2 className="text-xl font-bold text-green-500">20</h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500 text-sm">Pending</p>
          <h2 className="text-xl font-bold text-yellow-500">12</h2>
        </div>

      </div>

      {/* REPORT TABLE */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4">
          Event Report
        </h2>

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2">Event Name</th>
              <th>Date</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>

            <tr className="border-b">
              <td className="py-2">Wedding</td>
              <td>10 Apr 2026</td>
              <td>
                <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs">
                  Completed
                </span>
              </td>
              <td>₹60,000</td>
            </tr>

            <tr className="border-b">
              <td className="py-2">Birthday</td>
              <td>15 Apr 2026</td>
              <td>
                <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-xs">
                  Pending
                </span>
              </td>
              <td>₹20,000</td>
            </tr>

            <tr>
              <td className="py-2">Corporate</td>
              <td>20 Apr 2026</td>
              <td>
                <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-xs">
                  Confirmed
                </span>
              </td>
              <td>₹65,000</td>
            </tr>

          </tbody>
        </table>
      </div>

    </div>
  );
};

export default Report;