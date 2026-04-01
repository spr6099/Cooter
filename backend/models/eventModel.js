import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    qty: { type: Number, default: 1 },
    description: { type: String },
  },
  { _id: false },
);

export const eventSchema = new mongoose.Schema(
  {
    customer_name: { type: String, required: true },
    event_name: { type: String, required: true },

    address: { type: String },
    contact_number: { type: String },

    // 📅 Dates
    booking_date: { type: Date, required: true },
    work_date: { type: Date, required: true },
    function_date: { type: Date },
    packup_date: { type: Date },

    // 📝 Description
    work_description: { type: String },

    // 💰 Payment (FIXED)
    payment: {
      total: { type: Number, required: true },
      advance: { type: Number, default: 0 },
      balance: { type: Number },
      status: {
        type: String,
        enum: ["pending", "partial", "paid"],
        default: "pending",
      },
    },

    // 🖼 Images
    eventImages: [{ type: String }],

    // 🧾 Items
    items: [itemSchema],

    // 🔥 Optional but useful
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

eventSchema.index({ status: 1, work_date: 1 });

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
export default Event;
