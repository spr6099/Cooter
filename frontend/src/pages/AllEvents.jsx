import React, { useState } from "react";
import { useEffect } from "react";
import {
  deleteAPI,
  fetchEventAPI,
  updateEventAPI,
} from "../services/event_services";
import EventTable from "../components/EventTable";
import { useAuth } from "../context/AuthContext";

const AllEvents = () => {
  const { loading } = useAuth();
  const [events, setEvents] = useState([]);
  const [limit, setLimit] = useState(50);

  const [searchText, setSearchText] = useState("");
  const [searchType, setSearchType] = useState("customer");

  const today = new Date();
  today.setHours(0, 0, 0, 0); // remove time

  const groupedEvents = {
    onGoing: events.filter((e) => {
      const workDate = new Date(e.work_date);
      workDate.setHours(0, 0, 0, 0);
      return workDate.getTime() === today.getTime();
    }),

    upComing: events.filter((e) => {
      const workDate = new Date(e.work_date);
      workDate.setHours(0, 0, 0, 0);
      return workDate > today;
    }),

    completed: events.filter((e) => {
      const workDate = new Date(e.work_date);
      workDate.setHours(0, 0, 0, 0);
      return workDate < today;
    }),
  };

  const fetchEvents = async () => {
    try {
      const response = await fetchEventAPI({
        search: searchText,
        type: searchType,
        limit,
      });
      // console.log(response);
      setEvents(response?.data?.data || []);
      // if (response?.data?.success) {
      //   alert("fetch event successfully ✅");
      // }
    } catch (error) {
      console.log(error.response.data.message);
      const message = error.response?.data?.message || "Something went wrong";
      alert(message);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete?");

    if (!confirmDelete) return;

    try {
      const res = await deleteAPI(id);

      if (res.data.success) {
        alert("Deleted successfully 🗑️");

        setEvents((prev) => prev.filter((e) => e._id !== id));
        fetchEvents();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed ❌");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [limit]);

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Event Management</h2>
        <p className="text-gray-500 text-sm">
          Search and manage all your events
        </p>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white shadow-sm border rounded-xl p-4 mb-6 flex flex-col md:flex-row md:items-center gap-3">
        {/* Search */}
        <input
          type="text"
          placeholder="Search events or customers..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Type */}
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="customer">Customer</option>
          <option value="event">Event</option>
        </select>

        {/* Limit */}
        <select
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>

        {/* Button */}
        <button
          onClick={fetchEvents}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition shadow-sm"
        >
          Search
        </button>
      </div>

      {/* EVENT SECTIONS */}
      <div className="space-y-6">
        {/* Ongoing */}
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            🟢 Ongoing Events
          </h3>
          <EventTable
            data={groupedEvents?.onGoing || []}
            onDelete={handleDelete}
          />
        </div>

        {/* Upcoming */}
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            🔵 Upcoming Events
          </h3>
          <EventTable
            data={groupedEvents?.upComing || []}
            onDelete={handleDelete}
          />
        </div>

        {/* Completed */}
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            ⚫ Completed Events
          </h3>
          <EventTable
            data={groupedEvents?.completed || []}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
};

export default AllEvents;
