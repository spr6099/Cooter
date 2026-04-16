import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    deviceId: { type: String },
    type: String, // email or mobile
    value: String, // email or mobile
    otp: String, // hashed
    purpose: String,
    attempts: { type: Number, default: 0 },
    expiresAt: Date,
  },
  { timestamps: true },
);

otpSchema.index({ deviceId: 1, value: 1, purpose: 1 });

const OTP = mongoose.models.OTP || mongoose.model("OTP", otpSchema);
export default OTP;

// const deviceId = localStorage.getItem("deviceId") || uuidv4();
// localStorage.setItem("deviceId", deviceId);
