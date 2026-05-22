import mongoose from "mongoose";
import applyCalculations from "../utils/applyCalculations.js";
import { updateEventStatusByDate } from "../utils/updateEventStatusByDate.js";

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    qty: { type: Number, min: 0, default: 0 },
    days: { type: Number, min: 0, default: 1 },
    rate: { type: Number, min: 0, default: 0 },

    total: { type: Number, min: 0, default: 0 },
    description: { type: String, trim: true, maxLength: 500 },
  },
  { _id: false },
);
// const cateringSchema = new mongoose.Schema(
//   {
//     title: { type: String, trim: true },
//     pax: { type: Number, min: 0, default: 0 },
//     staff: { type: Number, min: 0, default: 0 },
//     amount: { type: Number, min: 0, default: 0 },
//     amountType: {
//       type: String,
//       enum: ["total", "perPerson"],
//       default: "total",
//     },
//     serving: { type: String, trim: true },
//     customServing: { type: String, trim: true },

//     description: { type: String, trim: true, maxlength: 500 },

//     menus: {
//       type: [
//         {
//           type: { type: String, trim: true },
//           items: [{ type: String, trim: true }],
//         },
//       ],
//       default: [],
//     },
//   },
//   { _id: false },
// );

const cateringSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    pax: { type: Number, min: 0, default: 0 },
    staff: { type: Number, min: 0, default: 0 },
    amount: { type: Number, min: 0, default: 0 },
    total: { type: Number },
    amountType: {
      type: String,
      enum: ["total", "perPerson"],
      default: "total",
    },
    serving: { type: String, trim: true },
    customServing: { type: String, trim: true },

    description: { type: String, trim: true, maxlength: 500 },

    menus: {
      type: [
        {
          type: { type: String, trim: true },
          items: [{ type: String, trim: true }],
        },
      ],
      default: [],
    },
  },
  { _id: false },
);

const extraExpenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,

      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    amount: {
      type: Number,

      min: 0,
    },
  },
  { _id: false }, // optional (prevents auto _id for each expense)
);

export const eventSchema = new mongoose.Schema(
  {
    customer_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    event_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    address: { type: String, trim: true },
    contact_number: {
      type: String,
      trim: true,
      match: [/^\+?\d{10,}$/, "Enter valid number (min 10 digits, optional +)"],
    },

    // 📅 Dates
    booking_date: { type: Date, required: true },
    work_date: { type: Date, required: true, index: true },
    function_date: { type: Date, required: true },
    packup_date: { type: Date, required: true },

    // 📝 Description
    work_description: { type: String, trim: true, maxlength: 1000 },

    // 💰 Payment (FIXED)
    payment: {
      total: { type: Number, min: 0 },
      advance: { type: Number, default: 0, min: 0 },
      balance: { type: Number, min: 0 },

      status: {
        type: String,
        enum: ["pending", "partial", "paid"],
        default: "pending",
      },
    },

    // 🖼 Images
    eventImages: {
      type: [String],
      default: [],
    },
    // 🧾 Items
    items: { type: [itemSchema], default: [] },

    catering: { type: [cateringSchema], default: [] },
    cateringTotal: { type: Number, default: 0 },
    extraExpenses: { type: [extraExpenseSchema], default: [] },
    total: { type: Number, default: 0 },
    // 🔥 Optional but useful
    status: {
      type: String,
      enum: [
        "enquiry",
        "confirmed",
        "highpriority",
        "inprogress",
        "completed",
        "cancelled",
      ],
      default: "enquiry",
      index: true,
    },
  },
  { timestamps: true },
);

eventSchema.pre("save", function () {
  applyCalculations(this);
  // 🔥 auto status update
  updateEventStatusByDate(this);
});
eventSchema.index({ status: 1, work_date: 1 });

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
export default Event;
