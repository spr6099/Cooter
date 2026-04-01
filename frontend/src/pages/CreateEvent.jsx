import React, { useState } from "react";
import { createEventAPI } from "../services/event_services";
import { useEffect } from "react";
import { validateForm } from "../validators/validateForm";
import ItemList from "../components/ItemList";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { localeDate } from "../utils/formatDate";
// -----i used
// useCallback
// React.memo

const CreateEvent = () => {
  const [loading, setLoading] = useState(false);
  const [eventImages, setEventImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]); // preview URLs
  const [formData, setFormData] = useState({
    customer_name: "",
    event_name: "",
    address: "",
    contact_number: "",
    booking_date: "",
    work_date: "",
    function_date: "",
    packup_date: "",
    work_description: "",
    total_amount: "",
    advance_amount: "",
  });

  const [items, setItems] = useState([]);

  const [item, setItem] = useState({
    name: "",
    qty: "",
    description: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];

    setFormData((prev) => ({
      ...prev,
      booking_date: today,
    }));
  }, []);

  // =========items===========
  const handleAddItem = useCallback(() => {
    if (!item.name) return;
    setItems((prev) => [item, ...prev]); // ✅ functional update
    setItem({ name: "", qty: "", description: "" });
  }, [item]);

  const handleRemove = useCallback((index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // ======== Image ==========

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setEventImages((prev) => [...prev, ...files]);
    const previews = files.map((file) => URL.createObjectURL(file));

    setPreviewImages((prev) => [...prev, ...previews]);
  };

  const handleRemoveImage = (index) => {
    setEventImages((prev) => prev.filter((_, i) => i !== index));

    setPreviewImages((prev) => {
      URL.revokeObjectURL(prev[index]); // 🔥 avoid memory leak
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(formData)) return;

    try {
      setLoading(true);
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      data.append("items", JSON.stringify(items));
      // ✅ send payment as JSON string
      data.append(
        "payment",
        JSON.stringify({
          total: formData.total_amount,
          advance: formData.advance_amount,
        }),
      );

      eventImages.forEach((file) => {
        data.append("images", file);
      });

      const response = await createEventAPI(data);
      // console.log(response.data.success);
      if (response?.data?.success) {
        alert("Event created successfully ✅");
        navigate("/events");
      }
    } catch (error) {
      console.log("a", error.response.data.message);
      const message = error.response?.data?.message || "Something went wrong";
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-3 md:p-6 flex justify-center">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-lg p-4 md:p-6 border">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-semibold">Create Work</h2>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`px-4 py-2 rounded text-white ${
              loading ? "bg-gray-400" : "bg-blue-500"
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Submitting...
              </span>
            ) : (
              "Submit"
            )}{" "}
          </button>
        </div>

        {/* Customer Details */}
        <h3 className="text-gray-500 text-sm mb-2">Customer Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-red-400 text-xs font-bold">
              customer name
            </label>
            <input
              className="input"
              placeholder="Customer Name"
              type="text"
              name="customer_name"
              value={formData.customer_name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="text-red-400 text-xs font-bold">event name</label>
            <input
              className="input"
              placeholder="Event Name"
              type="text"
              name="event_name"
              value={formData.event_name}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs font-semibold">
              address
            </label>
            <textarea
              className="input md:col-span-2"
              placeholder="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs font-semibold">
              contact
            </label>
            <input
              className="input"
              type="Number"
              placeholder="Contact"
              name="contact_number"
              value={formData.contact_number}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Dates */}
        <h3 className="text-gray-500 text-sm mb-2">Dates</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-red-400 text-xs font-bold">work date</label>
            <input
              type="date"
              className="input"
              name="work_date"
              value={formData.work_date}
              onChange={handleChange}
              min={localeDate}
              required
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs font-semibold">
              function date
            </label>
            <input
              type="date"
              className="input"
              name="function_date"
              value={formData.function_date}
              onChange={handleChange}
              min={formData.work_date || localeDate}
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs font-semibold">
              packup date
            </label>
            <input
              type="date"
              className="input"
              name="packup_date"
              value={formData.packup_date}
              onChange={handleChange}
              min={formData.function_date || formData.work_date || localeDate}
            />
          </div>
        </div>

        {/* Description */}
        <h3 className="text-gray-500 text-sm mb-2">Work Description</h3>
        <textarea
          className="input mb-4 h-24 resize-none"
          placeholder="Enter work description"
          name="work_description"
          value={formData.work_description}
          onChange={handleChange}
        />

        {/* Payment */}
        <h3 className="text-gray-500 text-sm mb-2">Payment</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-gray-400 text-xs font-semibold">total</label>
            <input
              type="number"
              className="input"
              placeholder="Total Amount"
              name="total_amount"
              value={formData.total_amount}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs font-semibold">
              advance
            </label>
            <input
              type="number"
              className="input"
              placeholder="Advance Amount"
              name="advance_amount"
              value={formData.advance_amount}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Work Items */}
        <h3 className="text-gray-500 text-sm mb-2">Work Items</h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4 items-end ">
          <div className="md:col-span-3">
            <label className="text-gray-400 text-xs font-semibold">item</label>
            <input
              type="text"
              className="input  w-full h-10 "
              placeholder="Item Name"
              value={item.name}
              onChange={(e) => setItem({ ...item, name: e.target.value })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-gray-400 text-xs font-semibold">qty</label>
            <input
              type="number"
              className="input  w-full h-10 "
              placeholder="Qty"
              value={item.qty}
              onChange={(e) => setItem({ ...item, qty: e.target.value })}
            />
          </div>

          <div className="md:col-span-5">
            <label className="text-gray-400 text-xs font-semibold">
              description
            </label>
            <input
              type="text"
              className="input w-full h-10  "
              placeholder="Description"
              value={item.description}
              onChange={(e) =>
                setItem({ ...item, description: e.target.value })
              }
            />
          </div>

          <div className=" md:col-span-2 flex">
            <button
              type="button"
              onClick={handleAddItem}
              className="w-full bg-green-600 hover:bg-green-700 text-white rounded-lg px-4 py-2 "
            >
              Add Item
            </button>
          </div>
        </div>

        {/* memoized Items List */}
        <ItemList items={items} onRemove={handleRemove} />
        {/* Image Upload */}
        <h3 className="text-gray-500 text-sm mb-2">Images</h3>

        <input
          type="file"
          className="input mb-4"
          multiple
          onChange={handleImageChange}
        />

        {/* Preview Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {previewImages.map((src, index) => (
            <div
              key={index}
              className="relative group rounded overflow-hidden shadow"
            >
              <img
                src={src}
                alt="preview"
                className="w-full h-32 object-cover"
              />

              {/* Remove Button */}
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
