
import React from "react";

const statusOptions = [
  { label: "Enquiry", value: "enquiry" },
  { label: "Confirmed", value: "confirmed" },
  { label: "High Priority", value: "highpriority" },
  { label: "In Progress", value: "inprogress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const StatusSelect = ({ value, onChange }) => {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 font-medium">Status:</span>

      <select
        className="border rounded-full px-3 py-1 text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      >
        <option value="" disabled>
          select
        </option>

        {statusOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default StatusSelect;