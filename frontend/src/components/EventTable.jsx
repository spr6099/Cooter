import { useNavigate } from "react-router-dom";
import { formatDate } from "../utils/formatDate";

const EventTable = ({ title, data = [], onDelete }) => {
  const navigate = useNavigate();

  if (!data.length) {
    return (
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-700 mb-3 capitalize">
          {title} Events
        </h3>
        <p className="text-gray-400 text-sm text-center py-4">
          No events found
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border">
      {/* HEADER */}
      <h3 className="text-lg font-semibold text-gray-700 mb-4 capitalize">
        {title} Events
      </h3>

      {/* TABLE WRAPPER */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          {/* HEAD */}
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-3 px-2">Customer</th>
              <th className="py-3 px-2">Event</th>
              <th className="py-3 px-2">Dates</th>
              <th className="py-3 px-2">Contact</th>
              <th className="py-3 px-2">Payment</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Action</th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {data.map((event) => (
              <tr
                key={event._id}
                className="border-b hover:bg-gray-50 transition"
              >
                {/* CUSTOMER */}
                <td className="py-3 px-2">
                  <p className="font-medium text-gray-800">
                    {event.customer_name}
                  </p>
                  <p className="text-xs text-gray-500 truncate max-w-[180px]">
                    {event.address}
                  </p>
                </td>

                {/* EVENT */}
                <td className="py-3 px-2 font-medium text-gray-700">
                  {event.event_name}
                </td>

                {/* DATES */}
                <td className="py-3 px-2 text-xs text-gray-600 space-y-1">
                  <div>📅 Booking: {formatDate(event.booking_date)}</div>
                  <div>🎉 Function: {formatDate(event.function_date)}</div>
                  <div>🛠 Work: {formatDate(event.work_date)}</div>
                  <div>📦 Packup: {formatDate(event.packup_date)}</div>
                </td>

                {/* CONTACT */}
                <td className="py-3 px-2 text-gray-700">
                  {event.contact_number}
                </td>

                {/* PAYMENT */}
                <td className="py-3 px-2 text-xs space-y-1">
                  <div>Total: ₹{event.payment.total}</div>
                  <div>Adv: ₹{event.payment.advance}</div>
                  <div>Bal: ₹{event.payment.balance}</div>

                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      event.payment.status === "paid"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                    }`}
                  >
                    {event.payment.status}
                  </span>
                </td>

                {/* STATUS */}
                <td className="py-3 px-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      event.status === "completed"
                        ? "bg-gray-200 text-gray-700"
                        : event.status === "onGoing"
                          ? "bg-green-100 text-green-600"
                          : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    {event.status}
                  </span>
                </td>

                {/* ACTION */}
                <td className="py-3 px-2 text-right space-x-2">
                  <button
                    onClick={() => navigate(`/events/${event._id}`)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View
                  </button>

                  <button
                    onClick={() => onDelete(event._id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventTable;
