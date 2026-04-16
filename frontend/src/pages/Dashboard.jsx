import React from "react";

const Dashboard = () => {
  const stats = [
    { title: "Priority Works", value: 8, color: "bg-red-500" },
    { title: "Enquiry Works", value: 25, color: "bg-yellow-500" },
    // { title: "Total Works", value: 120, color: "bg-blue-500" },
    { title: "Upcoming Works", value: 40, color: "bg-purple-500" },
    // { title: "Completed Works", value: 55, color: "bg-green-500" },
    // { title: "Total Revenue", value: "₹2,50,000", color: "bg-indigo-500" },
  ];

  const works = [
    {
      name: "Wedding Event",
      client: "Rahul",
      status: "Ongoing",
      amount: "₹50,000",
      priority: "High",
    },
    {
      name: "engagement Event",
      client: "kiran",
      status: "Ongoing",
      amount: "₹50,000",
      priority: "High",
    },
    {
      name: "marrriage Event",
      client: "adhi",
      status: "Ongoing",
      amount: "₹50,000",
      priority: "High",
    },
    {
      name: "Corporate Meeting",
      client: "Infosys",
      status: "Completed",
      amount: "₹30,000",
      priority: "Low",
    },
    {
      name: "Birthday Party",
      client: "Anu",
      status: "Enquiry",
      amount: "₹10,000",
      priority: "Medium",
    },
  ];

  const priorityWorks = works.filter((w) => w.priority === "High");

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* 🔥 STATS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`${stat.color} text-white p-4 rounded-xl shadow`}
          >
            <h4 className="text-sm">{stat.title}</h4>
            <p className="text-xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* 📊 WORK TABLE */}
        <div className="md:col-span-2 bg-white p-4 rounded-xl shadow">
          <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
            {works.map((w, i) => (
              <div
                key={i}
                className="border rounded-lg p-4 bg-white shadow-sm flex justify-between items-start"
              >
                {/* LEFT CONTENT */}
                <div className="space-y-1">
                  <h4 className="font-semibold text-lg">{w.name}</h4>

                  <p className="text-sm text-gray-600">👤 {w.client}</p>

                  <p className="text-sm text-gray-500">
                    📍 {w.address || "Trivandrum, Kerala"}
                  </p>

                  <p className="text-sm text-gray-500">
                    📅 {w.date || "12 Apr 2026"}
                  </p>

                  <div className="flex gap-2 mt-2">
                    <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                      {w.status}
                    </span>

                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        w.priority === "High"
                          ? "bg-red-200"
                          : w.priority === "Medium"
                            ? "bg-yellow-200"
                            : "bg-green-200"
                      }`}
                    >
                      {w.priority}
                    </span>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex flex-col items-end gap-2">
                  <p className="font-bold text-green-600 text-lg">
                    ₹ {w.amount}
                  </p>

                  <button
                    onClick={() => {
                      // delete logic
                      console.log("delete", i);
                    }}
                    className="text-red-500 text-sm border px-2 py-1 rounded hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ⚠️ PRIORITY WORKS */}
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="font-semibold mb-4 text-red-500">Priority Works</h3>

          {priorityWorks.length === 0 ? (
            <p className="text-sm text-gray-500">No high priority works</p>
          ) : (
            priorityWorks.map((w, i) => (
              <div key={i} className="mb-3 p-3 border rounded bg-red-50">
                <h4 className="font-semibold">{w.name}</h4>
                <p className="text-sm">{w.client}</p>
                <p className="text-sm font-bold">{w.amount}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
