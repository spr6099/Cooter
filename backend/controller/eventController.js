import Event from "../models/eventModel.js";
import { createEventDTO } from "../dtos/createEvent.dto.js";
import mongoose from "mongoose";
import applyCalculations from "../utils/applyCalculations.js";
import { updateEventStatusByDate } from "../utils/updateEventStatusByDate.js";

const safeParse = (data, fallback) => {
  try {
    if (!data) return fallback;
    // If array (FormData multiple values)
    if (Array.isArray(data)) {
      const valid = data.find(
        (item) => typeof item === "string" && item.trim().startsWith("["),
      );
      return valid ? JSON.parse(valid) : fallback;
    }

    if (typeof data === "string") {
      return JSON.parse(data);
    }

    return fallback;
  } catch {
    return fallback;
  }
};

// const sanitizeNumber = (val) => (isNaN(Number(val)) ? 0 : Number(val));

export const createEvent = async (req, res) => {
  try {
    const payment = safeParse(req.body.payment, {});
    const items = safeParse(req.body.items, []);
    const catering = safeParse(req.body.catering, []);
    const extraExpenses = safeParse(req.body.extraExpenses, []);

    if (payment && typeof payment === "object") {
      const advance = Number(payment.advance || 0);

      if (isNaN(advance)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment values",
        });
      }
    }
    if (!req.body.customer_name || !req.body.event_name) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    if (
      req.body.items &&
      typeof req.body.items === "string" &&
      !req.body.items.trim().startsWith("[")
    ) {
      return res.status(400).json({
        success: false,
        message: "Items must be a valid JSON array",
      });
    }

    const eventImages = req.files?.map((file) => file.path) || []; // 🔥 path = URL
    // ✅ Prepare DTO input
    const dtoInput = {
      customer_name: req.body.customer_name,
      event_name: req.body.event_name,
      address: req.body.address,
      contact_number: req.body.contact_number,

      booking_date: req.body.booking_date,
      work_date: req.body.work_date,
      function_date: req.body.function_date,
      packup_date: req.body.packup_date,
      work_description: req.body.work_description,

      payment,
      items,
      catering,
      extraExpenses,
      eventImages,
      status: req.body.status,
    };

    // ✅ Transform using DTO
    const eventData = createEventDTO(dtoInput);
    // console.log("eventData", eventData);
    const event = await Event.create(eventData);

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Create Event Error:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    // console.log("req.bodyyyy", req.body);
    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    // 🔥 Get existing event
    const existingEvent = await Event.findById(id);
    const existingImages = existingEvent.eventImages || [];

    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    const payment = safeParse(req.body.payment, {});
    const items = safeParse(req.body.items, []);
    const extraExpenses = safeParse(req.body.extraExpenses, []);
    const clientImages = safeParse(req.body.existingImages, existingImages);

    // console.log("expenseParse", extraExpenses);
    let catering;

    if (Array.isArray(req.body.catering)) {
      catering = safeParse(req.body.catering[req.body.catering.length - 1], []);
    } else {
      catering = safeParse(req.body.catering, []);
    }

    // console.log("catering", catering);
    // ✅ Validate payment
    if (payment && typeof payment === "object") {
      const advance = Number(payment.advance || 0);

      if (isNaN(advance)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment values",
        });
      }
    }

    // 🔥 New uploaded images (if any)
    // const newImages = req.files?.map((file) => file.path) || [];
    const newImages =
      req.files
        ?.filter((file) => file.mimetype.startsWith("image/"))
        .map((file) => file.path) || [];
    // ✅ Merge old + new images (optional logic)

    const eventImages = [
      ...clientImages, // images user kept
      ...newImages, // newly uploaded
    ];

    // // ✅ Clean req.body (avoid empty overwrite)

    const cleanedBody = {};
    Object.keys(req.body).forEach((key) => {
      const value = req.body[key];

      if (
        value !== "" &&
        value !== "null" &&
        value !== "undefined" &&
        value !== null &&
        value !== undefined
      ) {
        cleanedBody[key] = value;
      }
    });

    // ✅ Prepare DTO input
    const dtoInput = {
      ...existingEvent.toObject(),
      ...cleanedBody,
    };
    if (req.body.payment) {
      dtoInput.payment = {
        ...existingEvent.payment?.toObject?.(),
        ...payment,
      };
    }
    if (req.body.items) dtoInput.items = items;
    if (req.body.catering) dtoInput.catering = catering;
    if (req.body.extraExpenses !== "undefined")
      dtoInput.extraExpenses = extraExpenses;

    dtoInput.eventImages = eventImages;

    // ✅ Transform via DTO
    const updatedData = createEventDTO(dtoInput);
    // console.log("updatedDatass", updatedData);

    const event = existingEvent;
    // ✅ merge updated data

    Object.keys(updatedData).forEach((key) => {
      event[key] = updatedData[key];
    });

    // Object.assign(existingEvent, updatedData);

    await event.save();

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Update Event Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const updateEventStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    // ✅ Validate status
    const allowedStatus = [
      "enquiry",
      "confirmed",
      "highpriority",
      "inprogress",
      "completed",
      "cancelled",
    ];

    if (!status || !allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    // 🔥 Update only status
    const event = await Event.findByIdAndUpdate(id, { status }, { new: true });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Status updated successfully",
      data: event,
    });
  } catch (error) {
    console.error("Update Status Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const fetchEvent = async (req, res) => {
  try {
    const {
      search = "",
      type = "customer",
      limit = 100,
      status = "",
    } = req.query;

    // ✅ Limit protection (VERY IMPORTANT)
    const limits = Math.min(parseInt(limit) || 100, 500);

    if (typeof search !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid search" });
    }

    let query = {};

    // ✅ Flexible search
    if (search) {
      if (type === "event") {
        query.event_name = { $regex: search, $options: "i" };
      } else if (type === "customer") {
        query.customer_name = { $regex: search, $options: "i" };
      } else {
        // 🔥 fallback (search both fields)
        query.$or = [
          { event_name: { $regex: search, $options: "i" } },
          { customer_name: { $regex: search, $options: "i" } },
        ];
      }
    }

    // ✅ STATUS FILTER (🔥 MAIN PART)
    if (status) {
      const allowedStatuses = [
        "enquiry",
        "confirmed",
        "highpriority",
        "inprogress",
        "completed",
        "cancelled",
      ];

      const statusArray = status
        .split(",")
        .map((s) => s.trim()) // remove spaces
        .filter(Boolean) // remove empty
        .map((s) => s.toLowerCase()) // normalize
        .filter((s) => allowedStatuses.includes(s)); // validate

      if (statusArray.length > 0) {
        query.status = { $in: [...new Set(statusArray)] }; // remove duplicates
      }
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const events = await Event.aggregate([
      { $match: query },

      {
        $addFields: {
          priority: {
            $cond: [
              {
                $and: [
                  { $gte: ["$work_date", today] },
                  { $lt: ["$work_date", tomorrow] },
                ],
              },
              3, // ✅ TODAY (highest)
              {
                $cond: [
                  { $gt: ["$work_date", today] },
                  2, // ✅ FUTURE
                  1, // ✅ PAST
                ],
              },
            ],
          },

          // for proper sorting inside groups
          sortDate: {
            $cond: [
              { $lt: ["$work_date", today] },
              { $multiply: [-1, { $toLong: "$work_date" }] }, // past → latest first
              { $toLong: "$work_date" }, // today + future → nearest first
            ],
          },
        },
      },

      {
        $sort: {
          priority: -1, // ✅ TODAY → FUTURE → PAST
          sortDate: 1, // ✅ correct ordering inside groups
        },
      },

      { $limit: limits },
    ]);

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

//  ID validation
//  handling for “event not found”
//  .lean() optimization
//  proper error logging
//  consistent response structure

export const fetchSingleEvent = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id).lean();

    // ✅ Handle not found
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Fetch Single Event Error:", error);

    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

// .lean() , pagination , input validation
export const getAllEventImages = async (req, res) => {
  try {
    // ✅ Pagination params
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const events = await Event.find(
      {},
      "eventImages event_name work_date packup_date",
    )
      .sort({ packup_date: -1 }) // latest first
      .skip(skip)
      .limit(limit)
      .lean();

    const images = events.flatMap((event) =>
      (event.eventImages || []).map((img) => ({
        url: img,
        eventId: event._id,
        event_name: event.event_name,
        work_date: event.work_date,
        packup_date: event.packup_date,
      })),
    );
    res.status(200).json({
      success: true,
      message: "Event images fetched successfully",
      meta: {
        page,
        limit,
        count: images.length,
      },
      data: images,
    });
  } catch (error) {
    console.error("GET_ALL_EVENT_IMAGES_ERROR:", {
      message: error.message,
      stack: error.stack,
    });
    return res.status(500).json({
      success: false,
      message: "Failed to fetch event images",
    });
  }
};

export const deleteEventImage = async (req, res) => {
  try {
    const { eventId, imageUrl } = req.body;

    if (!eventId || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: "eventId and imageUrl required",
      });
    }

    // ✅ Atomic update (no race condition)
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        eventImages: imageUrl, // ensures image exists
      },
      {
        $pull: { eventImages: imageUrl }, // remove image
      },
      {
        new: true,
        projection: { eventImages: 1 }, // return minimal data
      },
    ).lean();
    // ✅ If event OR image not found
    if (!updatedEvent) {
      return res.status(404).json({
        success: false,
        message: "Event or image not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      data: {
        eventId,
        imageUrl,
        remainingImages: updatedEvent.eventImages.length,
      },
    });
  } catch (error) {
    console.error("Delete Image Error:", error.message);
    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

export const deleteImagesByCategory = async (req, res) => {
  try {
    const { type } = req.body; // "completed" | "upcoming"
    if (!type) {
      return res.status(400).json({
        success: false,
        message: "type is required",
      });
    }

    const today = new Date();

    let filter = {};

    if (type === "completed") {
      filter.packup_date = { $lt: today };
    } else if (type === "upcoming") {
      filter.packup_date = { $gte: today };
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid type",
      });
    }
    // 🔥 Remove all images from matching events
    const result = await Event.updateMany(filter, {
      $set: { eventImages: [] },
    });
    return res.status(200).json({
      success: true,
      message: "All category images deleted",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("DELETE_CATEGORY_IMAGES_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category images",
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete Event Error:", error.message);

    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};
