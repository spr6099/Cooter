import React from "react";
import { deleteAllImagesAPI, fetchImagesAPI } from "../services/event_services";
import { useEffect } from "react";
import { useState } from "react";
import GallerySection from "../components/GallerySection";
import { deleteImageAPI } from "../services/event_services";
import { useAuth } from "../context/AuthContext";

const Event_Images = () => {
  const { loading: authLoading } = useAuth();
  const [images, setImages] = useState([]);
  const [deleteItem, setDeleteItem] = useState(null);
  console.log(deleteItem);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchImages = async (pageNum = 1) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchImagesAPI({
        page: pageNum,
        limit: 20,
      });

      const newImages = response?.data?.data || [];

      if (pageNum === 1) {
        setImages(newImages);
      } else {
        setImages((prev) => [...prev, ...newImages]);
      }
      // ✅ check if more data exists
      if (newImages.length < 20) {
        setHasMore(false);
      }
    } catch (error) {
      console.error(error);
      setError("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // ✅ Load more (infinite scroll / button)
  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(nextPage);
  };

  const today = new Date();

  const completedImages = images.filter(
    (img) => new Date(img.work_date) < today,
  );

  const upcomingImages = images.filter(
    (img) => new Date(img.work_date) >= today,
  );

  // const handleDeleteClick = (img) => {
  //   setDeleteItem(img); // open modal
  // };
  const confirmDelete = async () => {
    try {
      await deleteImageAPI({
        eventId: deleteItem.eventId,
        imageUrl: deleteItem.url,
      });

      setImages((prev) =>
        prev.filter(
          (i) =>
            !(i.url === deleteItem.url && i.eventId === deleteItem.eventId),
        ),
      );

      setDeleteItem(null); // close modal
    } catch (error) {
      console.error(error);
      setError("Failed to delete image");
    }
  };
  const handleDeleteAll = async (type) => {
    const confirm = window.confirm(
      `Delete ALL ${type} images? This cannot be undone.`,
    );

    if (!confirm) return;

    try {
      await deleteAllImagesAPI({ type });

      // 🔥 update UI
      if (type === "completed") {
        setImages((prev) =>
          prev.filter((img) => new Date(img.packup_date) >= new Date()),
        );
      } else {
        setImages((prev) =>
          prev.filter((img) => new Date(img.packup_date) < new Date()),
        );
      }
      fetchImages();
    } catch (error) {
      console.error(error);
      alert("Failed to delete images");
    }
  };

  if (authLoading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Event Gallery</h2>

      {/* ERROR */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-600 rounded">{error}</div>
      )}
      <button
        onClick={() => handleDeleteAll("completed")}
        className="mb-4 px-4 py-2 bg-red-600 text-white rounded"
      >
        Delete All completed Images
      </button>
      {/* UPCOMING */}
      <GallerySection title="Upcoming / Ongoing Events" data={upcomingImages} />

      {/* COMPLETED */}
      <GallerySection
        title="Completed Events"
        data={completedImages}
        onDelete={setDeleteItem}
        handleDeleteAll={handleDeleteAll}
      />

      {/* LOAD MORE */}
      {hasMore && (
        <div className="text-center mt-6">
          <button
            onClick={loadMore}
            className="px-4 py-2 bg-blue-500 text-white rounded"
            disabled={loading}
          >
            {loading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-[300px] text-center">
            <h3 className="text-lg font-semibold mb-3">Delete Image?</h3>

            <p className="text-sm text-gray-600 mb-4">
              This action cannot be undone.
            </p>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteItem(null)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Event_Images;
