import React from "react";

const ImageCard = ({ data }) => {
  return (
    <div className="shadow rounded-lg overflow-hidden hover:shadow-lg transition">
      <img
        src={data.preview}
        alt=""
        className="w-full h-40 object-cover"
      />

      <div className="p-3">
        <p className="text-sm text-gray-700">{data.description}</p>
        <p className="text-blue-600 font-semibold mt-1">
          ₹ {data.amount}
        </p>
      </div>
    </div>
  );
};

export default ImageCard;