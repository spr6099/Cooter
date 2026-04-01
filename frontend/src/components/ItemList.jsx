import React from "react";

const ItemList = React.memo(({ items, onRemove }) => {
  if (!items.length) {
    return <p className="text-gray-400">No items added</p>;
  }
  return (
    <div className="space-y-2">
      {items.map((it, index) => (
        <div
          key={index}
          className="flex justify-between items-center border p-2 rounded"
        >
          <div>
            <p className="font-medium">
              {it.name} ({it.qty})
            </p>
            <p className="text-sm text-gray-500">{it.description}</p>
          </div>

          <button
            onClick={() => onRemove(index)}
            className="text-red-500 text-sm"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
});

export default ItemList;
