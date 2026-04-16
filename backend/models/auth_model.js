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
    mobile: { type: String },
    password: { type: String },
    pin: { type: String },
    devices: [deviceSchema],
  },
  { timestamps: true },
);

// hash before save
userSchema.pre("save", async function () {
  // if (!this.isModified("password")) return;
  // this.password = await bcrypt.hash(this.password, 10);

  // hash password
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  if (this.isModified("pin")) {
    this.pin = await bcrypt.hash(this.pin, 10);
  }
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
