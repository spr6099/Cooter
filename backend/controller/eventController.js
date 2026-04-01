import Event from "../models/eventModel.js";
import { createEventDTO } from "../dtos/createEvent.dto.js";
import mongoose from "mongoose";

function calculatePayment(payment) {
  const total = Number(payment.total);
  const advance = Number(payment.advance);

  if (isNaN(total) || isNaN(advance)) {
    throw new Error("Invalid payment values");
  }

  return {
    ...payment,
    total,
    advance,
    balance: Math.max(total - advance, 0),
    status: advance === 0 ? "pending" : advance < total ? "partial" : "paid",
  };
}

export const createEvent = async (req, res) => {
  try {
    let payment = {};
    let items = [];
    // 👉 Without nesting, everything becomes 500, which is wrong.
    try {
      payment = JSON.parse(req.body.payment || "{}");
      items = JSON.parse(req.body.items || "[]");
    } catch (error) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid json format" });
    }

    if (req.body.payment) {
      const total = Number(payment.total);
      const advance = Number(payment.advance);

      if (isNaN(total) || isNaN(advance)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment values",
        });
      }
    }

    const images = req.files?.map((file) => file.path) || []; // 🔥 path = URL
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
      images,
      status: req.body.status,
    };

    // ✅ Transform using DTO
    const eventData = createEventDTO(dtoInput);

    // ✅ Validation (basic)
    if (!eventData.customer_name || !eventData.event_name) {
      return res
        .status(400)
        .json({ success: false, message: "Required fields missing" });
    }

    // ✅ Calculate payment

    eventData.payment = calculatePayment(eventData.payment || {});
    // ✅ Save to DB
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
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

export const fetchEvent = async (req, res) => {
  try {
    const { search = "", type = "event", limit = 100 } = req.query;

    // ✅ Limit protection (VERY IMPORTANT)
    const limits = Math.min(parseInt(limit) || 100, 500);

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

    const today = new Date();
    // const events = await Event.find(query).limit(limits).lean();

    const events = await Event.aggregate([
      { $match: query },

      // ✅ Add priority field
      {
        $addFields: {
          isUpcoming: { $cond: [{ $gte: ["$work_date", today] }, 1, 0] },
        },
      },

      {
        $sort: {
          isUpcoming: -1, // 🔥 upcoming first
          work_date: 1, // 🔥 nearest date first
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

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("req.body", req.body);
    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    // 🔥 Get existing event
    const existingEvent = await Event.findById(id);

    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    let payment = {};
    let items = [];
    let existingImages = [];

    //  ✅ Safe JSON parsing👉 Without nesting, everything becomes 500, which is wrong.
    try {
      payment = JSON.parse(req.body.payment || "{}");
      items = JSON.parse(req.body.items || "[]");
      existingImages = JSON.parse(req.body.existingImages || "[]");
    } catch (error) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid json format" });
    }

    // ✅ Validate payment
    if (req.body.payment) {
      const total = Number(payment.total);
      const advance = Number(payment.advance);

      if (isNaN(total) || isNaN(advance)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment values",
        });
      }
    }

    // 🔥 New uploaded images (if any)
    const newImages = req.files?.map((file) => file.path) || [];

    // ✅ Merge old + new images (optional logic)

    const images =
      newImages.length > 0 ? [...existingImages, ...newImages] : existingImages;

    // ✅ Clean req.body (avoid empty overwrite)
    const cleanedBody = {};
    Object.keys(req.body).forEach((key) => {
      const value = req.body[key];

      if (value !== "" && value !== "null" && value !== "undefined") {
        cleanedBody[key] = value;
      }
    });

    // ✅ Prepare DTO input
    const dtoInput = {
      ...existingEvent.toObject(),
      ...cleanedBody,

      payment,
      items,
      images,
    };

    // ✅ Transform via DTO
    const updatedData = createEventDTO(dtoInput);
    console.log("updatedData", updatedData);

    // ✅ Reuse payment logic (🔥 important)
    updatedData.payment = calculatePayment(updatedData.payment || {});

    // ✅ Update in DB
    const updatedEvent = await Event.findByIdAndUpdate(id, updatedData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: updatedEvent,
    });
  } catch (error) {
    console.error("Update Event Error:", error.message);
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

    const events = await Event.find({}, "eventImages event_name work_date")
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
      })),
    );
    // console.log(images);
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
    // console.log(type);
    if (!type) {
      return res.status(400).json({
        success: false,
        message: "type is required",
      });
    }

    const today = new Date();

    let filter = {};

    if (type === "completed") {
      filter.work_date = { $lt: today };
    } else if (type === "upcoming") {
      filter.work_date = { $gte: today };
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid type",
      });
    }
    // console.log("filter", filter);
    // 🔥 Remove all images from matching events
    const result = await Event.updateMany(filter, {
      $set: { eventImages: [] },
    });
    // console.log(result)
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
    console.log(id);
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
