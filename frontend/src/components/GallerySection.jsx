const GallerySection = ({
  title,
  data = [],
  onDelete,
  loading = false,
  // handleDeleteAll,
}) => {
  // ✅ Loading state
  if (loading) {
    return (
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3">{title}</h3>
        <p className="text-gray-400 text-sm">Loading images...</p>
      </div>
    );
  }

  // ✅ Empty state (better UX)
  if (!data.length) {
    return (
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3">{title}</h3>

        <p className="text-gray-400 text-sm">No images available</p>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
    
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {data.map((img) => (
          <div
            key={`${img.eventId}-${img.url}`}
            className="relative group overflow-hidden rounded-xl shadow"
          >
            {/* IMAGE */}
            <img
              src={img.url}
              alt={img.event_name || "Event image"}
              loading="lazy"
              onError={(e) =>
                (e.target.src =
                  "https://via.placeholder.com/300x200?text=No+Image")
              }
              className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-110"
            />

            {/* OVERLAY */}
            <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition flex flex-col justify-end p-2">
              <p className="text-white text-sm truncate">{img.event_name}</p>

              {/* DATE */}
              <p className="text-xs text-gray-300">
                {new Date(img.work_date).toLocaleDateString("en-IN")}
              </p>

              {/* ✅ Optional delete */}
              {onDelete && (
                <button
                  onClick={() => onDelete(img)}
                  className="mt-1 bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GallerySection;
