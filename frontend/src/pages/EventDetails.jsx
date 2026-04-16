import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  fetchSingleEventAPI,
  updateEventAPI,
} from "../services/event_services";
import { formatDate, localeDate } from "../utils/formatDate";
import CateringTable from "../components/CateringTable";
import WorkItems from "../components/WorkItems";
import { useItemForm } from "../hooks/useItemForm";
import StatusSelect from "../components/StatusSelect";
import { statusMap } from "../helper/statusMap";
import ExtraExpense from "../components/ExtraExpense";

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
  // console.log("local",localeDate)
  // console.log("work",formatDate(event.work_date))
  // =============== items ============
  const [items, setItems] = useState([]);
  // const [extraExpenses, setExtraExpenses] = useState([]);
  const { item, inputHandleChange, setItem } = useItemForm({
    name: "",
    description: "",
    days: "",
    qty: "",
    rate: "",
    total: "",
  });
  console.log("events.advance", event?.payment.advance);
  useEffect(() => {
    if (event?.items) {
      setItems(event.items);
    }
  }, [event]);

  const handleAddItem = () => {
    if (!item.name && !item.description) return;

    setItems([...items, item]);

    setItem({
      name: "",
      description: "",
      qty: "",
      days: "",
      rate: "",
      total: "",
    });
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleUpdateItem = (index, updatedItem) => {
    const updated = [...items];
    updated[index] = updatedItem;
    setItems(updated);
  };

  const fetchEvent = async () => {
    try {
      const res = await fetchSingleEventAPI(id);
      console.log(res.data);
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
  // console.log(JSON.stringify(event.catering));
  const handleUpdate = async () => {
    try {
      console.log("event,extraexpenses", event.extraExpenses);
      setLoading(true);
      const formData = new FormData();

      // append text fields
      Object.keys(event).forEach((key) => {
        if (
          key !== "eventImages" &&
          key !== "items" &&
          key !== "payment" &&
          key !== "catering" &&
          key !== "extraExpenses"
        ) {
          formData.append(key, event[key]);
        }
      });

      //   payment
      formData.append("payment", JSON.stringify(event.payment)); // ✅
      // items
      formData.append("items", JSON.stringify(event.items));
      formData.append("catering", JSON.stringify(event.catering));
      formData.append("extraExpenses", JSON.stringify(event.extraExpenses));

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
      console.log(error.response);

      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Something went wrong";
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
        <div className=" p-5 rounded-xl shadow-sm border dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* LEFT: Event Title */}
            <div className="flex-1">
              {isEdit ? (
                <input
                  className="text-2xl font-bold border rounded-lg px-3 py-2 w-full max-w-md focus:ring-2 focus:ring-blue-500 uppercase bg-transparent"
                  value={event.event_name}
                  onChange={(e) =>
                    setEvent({ ...event, event_name: e.target.value })
                  }
                />
              ) : (
                <h2
                  className="text-2xl font-bold text-gray-800  uppercase border
        +"
                >
                  {event.event_name || "Event Name"}
                </h2>
              )}
            </div>

            {/* CENTER: Status */}
            <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg border dark:border-gray-600">
              <span className="text-xs text-gray-500 dark:text-gray-300">
                Status:
              </span>

              {isEdit ? (
                <StatusSelect
                  value={event.status}
                  onChange={(val) =>
                    setEvent((prev) => ({
                      ...prev,
                      status: val,
                    }))
                  }
                />
              ) : (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    statusMap[event.status]?.className
                  }`}
                >
                  {statusMap[event.status]?.label || event.status}
                </span>
              )}
            </div>

            {/* RIGHT: Actions */}
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setIsEdit(!isEdit)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
              >
                {isEdit ? "Cancel" : "Edit"}
              </button>

              {isEdit && (
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium flex items-center gap-2 transition"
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
              value={event.function_date}
              isEdit={isEdit}
              onChange={(val) => setEvent({ ...event, function_date: val })}
              min={localeDate}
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

        <WorkItems
          item={item}
          setItem={setItem}
          items={items}
          handleAddItem={handleAddItem}
          handleRemove={handleRemoveItem}
          handleUpdate={handleUpdateItem}
          inputHandleChange={inputHandleChange}
        />

        {/* CATERING */}
        {/* <div className="bg-white p-5 rounded-xl shadow-sm border">
          <h3 className="font-semibold text-gray-700 mb-4">Catering</h3>

          {isEdit ? (
            <CateringTable
              value={event.catering || []}
              onChange={(updated) => setEvent({ ...event, catering: updated })}
            />
          ) : (
            <div className="space-y-4">
              {event?.catering?.map((cat, i) => (
                <div key={i} className="border p-4 rounded-lg">
                  <p className="font-semibold">{cat.title}</p>
                  <p>Pax: {cat.pax}</p>
                  <p>Amount: ₹{cat.amount}</p>

                  {cat.menus.map((menu, j) => (
                    <div key={j} className="ml-3 mt-2">
                      <p className="font-medium">{menu.type}</p>
                      <ul className="list-disc ml-5">
                        {menu.items.map((item, k) => (
                          <li key={k}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div> */}

        <CateringTable
          value={event.catering || []}
          onChange={(updated) => setEvent({ ...event, catering: updated })}
        />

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

        <ExtraExpense
          expenses={event.extraExpenses || []}
          onChange={(updated) => setEvent({ ...event, extraExpenses: updated })}
        />
      </div>
    </div>
  );
};

export default EventDetails;
