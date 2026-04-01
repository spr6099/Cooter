import mongoose from "mongoose";
import bcrypt from "bcrypt";

const deviceSchema = new mongoose.Schema({
  deviceId: String,
  refreshToken: String,
  lastLogin: Date,
  deviceName: String,
  isActive: { type: Boolean, default: true },
});

const userSchema = new mongoose.Schema(
  {
    email: { type: String },
    phone: { type: String },
    password: { type: String },
    pin: { type: String },
    otp: { code: String, expiresAt: Date },
    devices: [deviceSchema],
  },
  { timestamps: true },
);

// hash before save
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
