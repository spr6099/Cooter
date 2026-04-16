import React, { useState } from "react";
import { createEventAPI } from "../services/event_services";
import { useEffect } from "react";
import { validateForm } from "../validators/validateForm";
import ItemList from "../components/ItemList";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { localeDate } from "../utils/formatDate";
import CateringTable from "../components/CateringTable";
import { calculateTotal } from "../utils/calculateTotal";
import { useItemForm } from "../hooks/useItemForm";
import WorkItems from "../components/WorkItems";
import StatusSelect from "../components/StatusSelect";
import ExtraExpense from "../components/ExtraExpense";
// -----i used
// useCallback
// React.memo

const CreateEvent = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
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
    // total_amount: "",
    advance_amount: "",
    status: "",
  });
  const [items, setItems] = useState([]);
  console.log({ ...items });
  const { item, inputHandleChange, setItem } = useItemForm({
    name: "",
    description: "",
    days: "",
    qty: "",
    rate: "",
    total: "",
  });

  const [extraExpenses, setExtraExpenses] = useState([
    { title: "", description: "", amount: "" },
  ]);

  const [cateringData, setCateringData] = useState([]);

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

  const handleUpdate = (index, updatedItem) => {
    const updatedList = [...items];
    updatedList[index] = updatedItem;
    setItems(updatedList);
  };

  // =====total=========
  const itemsTotal = items.reduce((sum, item) => {
    return sum + Number(item.total || 0);
  }, 0);

  const cateringTotal = cateringData.reduce((sum, catering) => {
    const total =
      catering.amountType === "perPerson"
        ? Number(catering.amount || 0) * Number(catering.pax || 0)
        : Number(catering.amount || 0);

    return sum + total;
  }, 0);

  const extraTotal = extraExpenses.reduce((sum, exp) => {
    return sum + Number(exp.amount || 0);
  }, 0);
  console.log("extratotal", extraTotal);
  const grandTotal = itemsTotal + cateringTotal + extraTotal;
  console.log("grandtotal", grandTotal);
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

      // ✅ send payment as JSON string
      data.append(
        "payment",
        JSON.stringify({
          advance: Number(formData.advance_amount),
        }),
      );
      data.append("items", JSON.stringify(items));
      data.append("catering", JSON.stringify(cateringData));
      data.append("extraExpenses", JSON.stringify(extraExpenses));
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
      console.log("Full error:", error.response);

      const message =
        error.response?.data?.error || // 🔥 dev error
        error.response?.data?.message || // 🔥 fallback
        "Something went wrong";
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-3 md:p-6 flex justify-center">
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-lg p-4 md:p-6 border">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          {/* LEFT SIDE */}
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-gray-800">Create Work</h2>

            {/* STATUS */}
            <div className="flex items-center gap-2">
              <StatusSelect
                value={formData.status}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, status: val }))
                }
              />
            </div>
          </div>

          {/* RIGHT SIDE BUTTON */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`px-5 py-2 rounded-lg text-white font-semibold shadow-sm transition ${
              loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Submitting...
              </span>
            ) : (
              "Submit"
            )}
          </button>
        </div>
        {/* Customer Details */}
        <h3 className="text-gray-500 text-sm mb-2">Customer Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {/* Event name */}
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
          {/* Customer */}
          <div>
            <label className="text-red-400 text-xs font-bold">
              Customer name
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
              placeholder="Enter 10 digit mobile number"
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
        {/* Extra expense */}

        {/* Payment */}
        <h3 className="text-gray-500 text-sm mb-2">Payment</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-gray-400 text-xs font-semibold">total</label>
            <input
              type="number"
              className="input bg-gray-100"
              value={grandTotal}
              readOnly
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
        <WorkItems
          item={item}
          setItem={setItem}
          items={items}
          handleAddItem={handleAddItem}
          handleRemove={handleRemove}
          handleUpdate={handleUpdate}
          inputHandleChange={inputHandleChange}
        />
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
        {/* Food */}
        <div className="mb-4">
          <CateringTable onChange={setCateringData} />
        </div>
        <ExtraExpense expenses={extraExpenses} onChange={setExtraExpenses} />
      </div>
    </div>
  );
};

export default CreateEvent;
