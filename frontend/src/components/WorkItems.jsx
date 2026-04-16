import React from "react";
import ItemList from "./ItemList";

const WorkItems = ({
  item,
  setItem,
  items,
  handleAddItem,
  handleRemove,
  handleUpdate,
  inputHandleChange,
}) => {
  return (
    <>
      {/* Work Items */}
      <h3 className="text-gray-500 text-sm mb-2">Work Items</h3>

      <div className="bg-white p-3 rounded-xl shadow-sm border mb-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">

          {/* Item */}
          <div className="md:col-span-3">
            <label className="label-xs">Item</label>
            <input
              type="text"
              className="input"
              placeholder="Item Name"
              value={item.name}
              onChange={(e) =>
                setItem({ ...item, name: e.target.value })
              }
            />
          </div>

          {/* Description */}
          <div className="md:col-span-3">
            <label className="label-xs">Description</label>
            <input
              type="text"
              className="input"
              placeholder="Description"
              value={item.description}
              onChange={(e) =>
                setItem({ ...item, description: e.target.value })
              }
            />
          </div>

          {/* Qty */}
          <div className="md:col-span-1">
            <label className="label-xs">Qty</label>
            <input
              type="number"
              className="input"
              placeholder="0"
              value={item.qty ?? ""}
              onChange={(e) =>
                inputHandleChange("qty", e.target.value)
              }
            />
          </div>

          {/* Days */}
          <div className="md:col-span-1">
            <label className="label-xs">Days</label>
            <input
              type="number"
              className="input"
              placeholder="0"
              value={item.days ?? ""}
              onChange={(e) =>
                inputHandleChange("days", e.target.value)
              }
            />
          </div>

          {/* Rate */}
          <div className="md:col-span-1">
            <label className="label-xs">Rate</label>
            <input
              type="number"
              className="input"
              placeholder="₹"
              value={item.rate ?? ""}
              onChange={(e) =>
                inputHandleChange("rate", e.target.value)
              }
            />
          </div>

          {/* Total */}
          <div className="md:col-span-2">
            <label className="label-xs">Total</label>
            <input
              type="number"
              className="input"
              value={item.total ?? ""}
              readOnly
            />
          </div>

          {/* Add Button */}
          <div className="md:col-span-1 flex">
            <button
              type="button"
              onClick={handleAddItem}
              className="w-full h-10 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Items List */}
      <ItemList
        items={items}
        onRemove={handleRemove}
        onUpdate={handleUpdate}
      />
    </>
  );
};

export default React.memo(WorkItems);