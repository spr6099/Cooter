import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  fetchSingleEventAPI,
  updateEventAPI,
} from "../services/event_services";
import { formatDate, localeDate } from "../utils/formatDate";

const InputField = ({
  label,
  value,
  onChange,
  isEdit,
  type = "text",
  textarea = false,
}) => {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1 block">{label}</label>

      {isEdit ? (
        textarea ? (
          <textarea
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <input
            type={type}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      ) : (
        <p className="text-gray-800">{value || "-"}</p>
      )}
    </div>
  );
};

const DateField = ({ label, value, isEdit, onChange, min }) => {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-1">{label}</p>

      {isEdit && onChange ? (
        <input
          type="date"
          className="w-full border rounded-lg px-2 py-1"
          value={value?.slice(0, 10) || ""}
          onChange={(e) => onChange(e.target.value)}
          min={min}
        />
      ) : (
        <p>{formatDate(value)}</p>
      )}
    </div>
  );
};

const PaymentField = ({ label, value, isEdit, onChange }) => {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-1">{label}</p>

      {isEdit && onChange ? (
        <input
          type="number"
          className="w-full border rounded-lg px-2 py-1"
          value={value || ""}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      ) : (
        <p>₹{value || 0}</p>
      )}
    </div>
  );
};

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [newImages, setNewImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [loading, setLoading] = useState(false);
  // ========== Date =================
  // Sometimes toISOString() gives yesterday (due to UTC shift).

  const fetchEvent = async () => {
    try {
      const res = await fetchSingleEventAPI(id);
      console.log(res);
      setEvent(res?.data); // adjust if needed → res.data.data
    } catch (error) {
      console.log(error);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    setNewImages(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setPreviewImages(previews);
  };

  const handleRemoveExistingImage = (index) => {
    const updated = event.eventImages.filter((_, i) => i !== index);
    setEvent({ ...event, eventImages: updated });
  };

  const handleRemoveNewImage = (index) => {
    const updatedFiles = newImages.filter((_, i) => i !== index);
    const updatedPreview = previewImages.filter((_, i) => i !== index);

    setNewImages(updatedFiles);
    setPreviewImages(updatedPreview);
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const formData = new FormData();

      // append text fields
      Object.keys(event).forEach((key) => {
        if (key !== "eventImages" && key !== "items" && key !== "payment") {
          formData.append(key, event[key]);
        }
      });

      //   payment
      formData.append("payment", JSON.stringify(event.payment)); // ✅
      // items
      formData.append("items", JSON.stringify(event.items));

      // existing images (after delete)
      formData.append("existingImages", JSON.stringify(event.eventImages));

      // new images
      newImages.forEach((file) => {
        formData.append("images", file);
      });

      const response = await updateEventAPI(event._id, formData);
      console.log(response);
      if (response?.data?.success) {
        alert("updated succesfully ✅");
      }
      setIsEdit(false);
      setNewImages([]);
      setPreviewImages([]);
    } catch (error) {
      console.log(error.response.data.message);
      const message = error.response?.data?.message || "Something went wrong";
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  if (!event) return <p>Loading...</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* CONTAINER */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white p-5 rounded-xl shadow-sm border flex justify-between items-center">
          {isEdit ? (
            <input
              className="text-2xl font-bold border rounded-lg px-3 py-2 w-full max-w-md focus:ring-2 focus:ring-blue-500 uppercase"
              value={event.event_name}
              onChange={(e) =>
                setEvent({ ...event, event_name: e.target.value })
              }
            />
          ) : (
            <h2 className="text-2xl font-bold text-gray-800 uppercase">
              {event.event_name}
            </h2>
          )}

          <div className="flex gap-2 ml-4">
            <button
              onClick={() => setIsEdit(!isEdit)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isEdit ? "Cancel" : "Edit"}
            </button>

            {isEdit && (
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </button>
            )}
          </div>
        </div>

        {/* CUSTOMER INFO */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Customer Details</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <InputField
              label="Customer"
              value={
                event.customer_name?.charAt(0).toUpperCase() +
                event.customer_name?.slice(1)
              }
              isEdit={isEdit}
              onChange={(val) => setEvent({ ...event, customer_name: val })}
            />

            <InputField
              label="Contact"
              value={event.contact_number}
              isEdit={isEdit}
              type="number"
              onChange={(val) => setEvent({ ...event, contact_number: val })}
            />

            <div className="md:col-span-2">
              <InputField
                label="Address"
                value={event.address}
                isEdit={isEdit}
                textarea
                onChange={(val) => setEvent({ ...event, address: val })}
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Event Status</h3>

          <div>
            <p className="text-xs text-gray-500 mb-1">Status</p>

            {isEdit ? (
              <select
                className="w-full md:w-48 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                value={event.status}
                onChange={(e) =>
                  setEvent({
                    ...event,
                    status: e.target.value,
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
              </select>
            ) : (
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  event.status === "completed"
                    ? "bg-gray-200 text-gray-700"
                    : event.status === "confirmed"
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-600"
                }`}
              >
                {event.status}
              </span>
            )}
          </div>
        </div>

        {/* DATES */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Timeline</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <DateField label="Booking" value={event.booking_date} />
            <DateField
              label="Work"
              value={event.work_date}
              isEdit={isEdit}
              onChange={(val) => setEvent({ ...event, work_date: val })}
              min={localeDate}
            />
            <DateField
              label="Function"
              min={event.work_date || localeDate}
              value={event.function_date}
              isEdit={isEdit}
              onChange={(val) => setEvent({ ...event, function_date: val })}
            />
            <DateField
              label="Packup"
              value={event.packup_date}
              isEdit={isEdit}
              onChange={(val) => setEvent({ ...event, packup_date: val })}
              min={event.function_date || event.work_date || localeDate}
            />
          </div>
        </div>

        {/* PAYMENT */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Payment</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <PaymentField
              label="Total"
              value={event.payment.total}
              isEdit={isEdit}
              onChange={(val) =>
                setEvent({
                  ...event,
                  payment: { ...event.payment, total: val },
                })
              }
            />
            <PaymentField
              label="Received"
              value={event.payment.advance}
              isEdit={isEdit}
              onChange={(val) =>
                setEvent({
                  ...event,
                  payment: { ...event.payment, advance: val },
                })
              }
            />
            <PaymentField label="Balance" value={event.payment.balance} />

            {/* STATUS BADGE */}
            <div>
              <p className="text-xs text-gray-500 mb-1">Status</p>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  event.payment.status === "paid"
                    ? "bg-green-100 text-green-600"
                    : "bg-yellow-100 text-yellow-600"
                }`}
              >
                {event.payment.status}
              </span>
            </div>
          </div>
        </div>

        {/* ITEMS */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Items</h3>

          {isEdit && (
            <button
              type="button"
              onClick={() => {
                const hasEmptyItem = event?.items?.some(
                  (item) => !item.name?.trim() && !item.description?.trim(),
                );

                if (hasEmptyItem) return; // 🚫 prevent adding

                setEvent({
                  ...event,
                  items: [
                    { name: "", qty: 0, description: "" },
                    ...event.items,
                  ],
                });
              }}
              className="mb-3 px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded"
            >
              + Add Item
            </button>
          )}

          <div className="space-y-2">
            {event.items.map((item, i) => (
              <div key={i} className="border p-3 rounded mb-2">
                {isEdit ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                    {/* NAME */}
                    <div className="md:col-span-3">
                      <label className="text-xs">item</label>
                      <input
                        className="input "
                        value={item.name}
                        onChange={(e) => {
                          const updated = [...event.items];
                          updated[i].name = e.target.value;
                          setEvent({ ...event, items: updated });
                        }}
                      />
                    </div>

                    {/* QTY */}
                    <div className="md:col-span-2">
                      <label className="text-xs">qty</label>

                      <input
                        type="number"
                        className="input "
                        value={item.qty}
                        onChange={(e) => {
                          const updated = [...event.items];
                          updated[i].qty = Number(e.target.value);
                          setEvent({ ...event, items: updated });
                        }}
                      />
                    </div>

                    {/* DESCRIPTION */}
                    <div className="md:col-span-5">
                      <label className="text-xs">description</label>

                      <input
                        className="input "
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...event.items];
                          updated[i].description = e.target.value;
                          setEvent({ ...event, items: updated });
                        }}
                      />
                    </div>

                    {/* REMOVE */}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = event.items.filter(
                          (_, index) => index !== i,
                        );
                        setEvent({ ...event, items: updated });
                      }}
                      className="text-red-500 text-sm md:col-span-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <p className="text-sm">
                    {item.name} ({item.qty}) - {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* IMAGES */}
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Images</h3>

          {/* EXISTING IMAGES */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {event?.eventImages?.map((img, i) => (
              <div key={i} className="relative group rounded overflow-hidden">
                <img
                  src={img}
                  alt="event"
                  onClick={() => setSelectedImage(img)}
                  className="w-full h-32 object-cover cursor-pointer transition group-hover:scale-105"
                />

                {isEdit && (
                  <button
                    onClick={() => handleRemoveExistingImage(i)} // ✅ fixed
                    className="absolute top-1 right-1 bg-red-500 text-white px-2 text-xs rounded opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* UPLOAD INPUT */}
          {isEdit && (
            <>
              <input
                type="file"
                multiple
                onChange={handleImageChange}
                className="mb-3"
              />

              {/* NEW IMAGE PREVIEW */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {previewImages.map((img, i) => (
                  <div
                    key={i}
                    className="relative group rounded overflow-hidden border"
                  >
                    <img
                      src={img}
                      alt="preview"
                      className="w-full h-32 object-cover"
                    />

                    <button
                      onClick={() => handleRemoveNewImage(i)}
                      className="absolute top-1 right-1 bg-red-500 text-white px-2 text-xs rounded opacity-0 group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* IMAGE MODAL */}
        {selectedImage && (
          <div
            className="fixed inset-0 bg-black/80 flex justify-center items-center z-50"
            onClick={() => setSelectedImage(null)}
          >
            <img
              src={selectedImage}
              className="max-h-[90%] max-w-[90%] rounded-lg"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
