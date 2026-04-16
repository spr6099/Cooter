import React, { useState } from "react";
import { calculateTotal } from "../utils/calculateTotal";
import { useItemForm } from "../hooks/useItemForm";

const ItemList = ({ items, onRemove, onUpdate }) => {
  const [editIndex, setEditIndex] = useState(null);

  const handleEdit = (index) => {
    setEditIndex(index);
    setEditItem(items[index]);
  };

  const {
    item: editItem,
    inputHandleChange,
    setItem: setEditItem,
  } = useItemForm({
    name: "",
    description: "",
    days: "",
    qty: "",
    rate: "",
    total: "",
  });

  const handleSave = () => {
    onUpdate(editIndex, editItem);
    setEditIndex(null);
  };

  const handleCancel = () => {
    setEditIndex(null);
  };

  const grandTotal = items.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0,
  );

  if (!items.length) {
    return <p className="text-gray-400">No items added</p>;
  }

  return (
    <div className="overflow-x-auto overflow-y-auto max-h-96 border p-2">
      <table className="w-full border border-gray-200 rounded">
        <thead className="bg-gray-100 text-sm sticky top-0 z-10">
          <tr>
            <th className="p-2 text-left">Item</th>
            <th className="p-2 text-left">Description</th>
            <th className="p-2 text-center">Days</th>
            <th className="p-2 text-center">Qty</th>
            <th className="p-2 text-center">Rate</th>
            <th className="p-2 text-center">Total</th>
            <th className="p-2 text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {items.map((it, index) => {
            const isEditing = editIndex === index;

            return (
              <tr key={index} className="border-t text-sm">
                {/* ITEM */}
                <td className="p-2">
                  {isEditing ? (
                    <input
                      value={editItem.name}
                      onChange={(e) =>
                        inputHandleChange("name", e.target.value)
                      }
                      className="input"
                    />
                  ) : (
                    it.name
                  )}
                </td>

                {/* DESCRIPTION */}
                <td className="p-2 max-w-[200px]">
                  {isEditing ? (
                    <input
                      value={editItem.description}
                      onChange={(e) =>
                        inputHandleChange("description", e.target.value)
                      }
                      className="input"
                    />
                  ) : (
                    <div className="max-h-12 overflow-y-auto text-sm text-gray-500">
                      {it.description}
                    </div>
                  )}
                </td>

                {/* DAYS */}
                <td className="p-2 text-center">
                  {isEditing ? (
                    <input
                      type="number"
                      value={editItem.days ?? ""}
                      onChange={(e) =>
                        inputHandleChange("days", e.target.value)
                      }
                      className="border px-2 py-1 rounded w-16 text-center"
                    />
                  ) : (
                    it.days
                  )}
                </td>

                {/* QTY */}
                <td className="p-2 text-center">
                  {isEditing ? (
                    <input
                      type="number"
                      value={editItem.qty ?? ""}
                      onChange={(e) => inputHandleChange("qty", e.target.value)}
                      className="border px-2 py-1 rounded w-16 text-center"
                    />
                  ) : (
                    it.qty
                  )}
                </td>

                {/* RATE */}
                <td className="p-2 text-center">
                  {isEditing ? (
                    <input
                      type="number"
                      value={editItem.rate ?? ""}
                      onChange={(e) =>
                        inputHandleChange("rate", e.target.value)
                      }
                      className="border px-2 py-1 rounded w-20 text-center"
                    />
                  ) : (
                    `₹ ${Number(it.rate || 0).toLocaleString("en-IN")}`
                  )}
                </td>

                {/* TOTAL */}
                <td className="p-2 text-center text-green-600 font-semibold">
                  {isEditing ? (
                    <span>
                      ₹ {Number(editItem.total || 0).toLocaleString("en-IN")}
                    </span>
                  ) : (
                    `₹ ${Number(it.total || 0).toLocaleString("en-IN")}`
                  )}
                </td>

                {/* ACTION */}
                <td className="p-2 text-center space-x-2">
                  {isEditing ? (
                    <>
                      <button onClick={handleSave} className="text-green-600">
                        Save
                      </button>
                      <button onClick={handleCancel} className="text-gray-500">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEdit(index)}
                        className="text-blue-500"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onRemove(index)}
                        className="text-red-500"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex justify-end mt-3">
        <div className="bg-gray-100 px-4 py-2 rounded-lg shadow-sm text-right">
          <p className="text-sm text-gray-500">Grand Total</p>
          <p className="text-lg font-bold text-green-600">
            ₹ {grandTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ItemList;
