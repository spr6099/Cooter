import React, { useState } from "react";

const ExtraExpense = React.memo(({ expenses = [], onChange }) => {
  const [editingIndex, setEditingIndex] = useState(null);

  const safeExpenses =
    expenses.length > 0
      ? expenses
      : [{ title: "", description: "", amount: "" }];

  // Handle change
  const handleChange = (index, field, value) => {
    const updated = [...safeExpenses];
    updated[index][field] =
      field === "amount" ? (value === "" ? "" : Number(value)) : value;

    onChange(updated);
  };

  const hasEmptyTitle = () => safeExpenses.some((exp) => !exp.title?.trim());

  const addExpense = () => {
    if (hasEmptyTitle()) {
      alert("Please fill all expense titles first");
      return;
    }

    onChange([{ title: "", description: "", amount: "" }, ...safeExpenses]);

    setEditingIndex(0); // auto edit new row
  };

  const removeExpense = (index) => {
    if (safeExpenses.length === 1) return;
    onChange(safeExpenses.filter((_, i) => i !== index));
  };

  const total = safeExpenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0,
  );

  return (
    <div className="border rounded-md p-4 bg-white">
      {/* Header */}
      <div className="flex justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-600">Extra Expenses</h3>

        <button
          onClick={addExpense}
          className="bg-blue-500 text-white px-3 py-1 text-xs rounded"
        >
          + Add
        </button>
      </div>

      {/* Table */}
      <table className="w-full text-sm border">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            <th className="p-2 text-left">Title</th>
            <th className="p-2 text-left">Description</th>
            <th className="p-2 text-left">Amount</th>
            <th className="p-2 text-right">Actions</th>
          </tr>
        </thead>

        <tbody>
          {safeExpenses.map((exp, index) => (
            <tr key={index} className="border-t">
              {/* EDIT MODE */}
              {editingIndex === index ? (
                <>
                  <td className="p-2">
                    <input
                      className="input"
                      value={exp.title}
                      onChange={(e) =>
                        handleChange(index, "title", e.target.value)
                      }
                    />
                  </td>

                  <td className="p-2">
                    <input
                      className="input"
                      value={exp.description}
                      onChange={(e) =>
                        handleChange(index, "description", e.target.value)
                      }
                    />
                  </td>

                  <td className="p-2">
                    <input
                      type="number"
                      className="input"
                      value={exp.amount}
                      onChange={(e) =>
                        handleChange(index, "amount", e.target.value)
                      }
                    />
                  </td>

                  <td className="p-2 text-right">
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="text-green-500 text-xs mr-2"
                    >
                      Save
                    </button>
                  </td>
                </>
              ) : (
                <>
                  {/* VIEW MODE */}
                  <td className="p-2">{exp.title}</td>
                  <td className="p-2">{exp.description}</td>
                  <td className="p-2">₹{exp.amount}</td>

                  <td className="p-2 text-right">
                    <button
                      onClick={() => setEditingIndex(index)}
                      className="text-blue-500 text-xs mr-2"
                    >
                      Edit
                    </button>

                    <button
                      disabled={safeExpenses.length === 1}
                      onClick={() => removeExpense(index)}
                      className="text-red-500 text-xs"
                    >
                      Remove
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right font-semibold mt-3">Total: ₹{total}</div>
    </div>
  );
});

export default ExtraExpense;
