import { hashToken } from "../helpers/hash_token.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateTempToken,
} from "../helpers/jwt_token.js";
import User from "../models/auth_model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import OTP from "../models/otpModel.js";
import { sendEmailOTP, sendSMSOTP } from "../utils/otpService.js";
import crypto from "crypto";

export const login = async (req, res) => {
  try {
    const { email, password, deviceId } = req.body;
    if (!deviceId)
      return res.status(400).json({ message: "Device ID Required" });

    // find user
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid Credentials " });

    // token
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id, deviceId);
    const hashedToken = hashToken(refreshToken);
    // handle device session
    const existingDevice = user.devices.find((d) => d.deviceId === deviceId);
    console.log(existingDevice);
    if (existingDevice) {
      existingDevice.refreshToken = hashedToken;
      existingDevice.lastLogin = new Date();
      existingDevice.isActive = true;
    } else {
      user.devices.push({
        deviceId,
        hashedToken,
        lastLogin: new Date(),
        isActive: true,
      });
    }

    // create refresh and access token

    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({ accessToken, message: "Login success" });
  } catch (error) {
    return res.status(500).json({ message: "Sever Error" });
  }
};

export const refreshToken = async (req, res) => {
  console.log("body",req.body)
  const { deviceId } = req.body;
  const refreshToken = req.cookies.refreshToken;
  const hashedToken = hashToken(refreshToken);

  if (!refreshToken)
    return res.status(401).json({ message: "No RefreshToken" });

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET_KEY);

    const user = await User.findById(decoded.userId);
    if (!user) return res.sendStatus(403);

    const device = user.devices.find((d) => d.deviceId === deviceId);
    // console.log(device);
    if (!device || device.refreshToken !== hashedToken) {
      return res.status(403).json({ message: "invalid device/session" });
    }

    const newAccessToken = await generateAccessToken(user._id);
    res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    return res.status(403).json({ msg: "Invalid refresh token" });
  }
};

export const logout = async (req, res) => {
  try {
    const { deviceId } = req.body;

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.sendStatus(204); // nothing to logout
    }

    // ✅ decode token to get userId (secure)
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET_KEY);

    const user = await User.findById(decoded.userId);
    if (!user) return res.sendStatus(204);

    // ✅ remove only this device session
    const device = user.devices.find((d) => d.deviceId === deviceId);

    if (device) {
      device.isActive = false; // ✅ mark inactive
      device.refreshToken = null; // optional (recommended)
    }

    await user.save();

    // ✅ clear cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "lax",
    });

    res.status(200).json({ message: "logged out from this device" });
  } catch (error) {
    return res.status(500).json({ message: "Sever Error" });
  }
};

// Rate limiting -  prevent spam (1 OTP per 60 sec)

export const send_otp = async (req, res) => {
  try {
    const { type, value, purpose, deviceId } = req.body;
    // console.log(type, value, purpose, deviceId);

    // ✅ 1. Validate input
    if (!type || !value || !purpose || !deviceId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["email", "mobile"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid type",
      });
    }

    if (
      !["forgot-password", "change-password", "change-pin"].includes(purpose)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid purpose",
      });
    }

    const user = await User.findOne({
      [type]: value,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const recentOTP = await OTP.findOne({
      deviceId,
      createdAt: { $gt: new Date(Date.now() - 60 * 1000) },
    });

    if (recentOTP) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP",
      });
    }

    // ✅ 3. Generate OTP (6 digit)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 🔐 Hash OTP
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    // ⏳ Expiry (5 minutes)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // ✅ 4. Save OTP (remove old first)
    await OTP.deleteMany();

    const newOTP = await OTP.create({
      deviceId: deviceId,
      type,
      value,
      otp: hashedOtp,
      purpose,
      attempts: 0,
      expiresAt,
      isVerified: false,
    });

    let sent = false;

    // ✅ 5. Send OTP
    if (type === "email") {
      sent = await sendEmailOTP(value, otp);
    } else {
      sent = await sendSMSOTP(value, otp);
    }

    if (!sent) {
      await OTP.deleteOne({ _id: newOTP._id }); // rollback
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP",
      });
    }

    const token = generateTempToken( deviceId, purpose );
    // ✅ 6. Response
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      tempToken: token,
    });
  } catch (error) {
    console.error("Send Otp Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Something  wrong on send OTP controller",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const verify_otp = async (req, res) => {
  try {
    const { otp } = req.body;
    const { deviceId, purpose } = req.user;
    // console.log("dd",otp, deviceId, purpose);

    // ✅ 1. Validate input
    if (!deviceId || !otp) {
      return res.status(400).json({
        success: false,
        message: "deviceId and otp required",
      });
    }
    // ✅ 2. Find OTP record
    const record = await OTP.findOne({ deviceId, purpose });
    // console.log("record", record);
    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    // ❌ Already used
    if (record.isVerified) {
      return res.status(400).json({
        success: false,
        message: "OTP already used",
      });
    }

    // ✅ 3. Check attempt limit FIRST
    if (record.attempts >= 5) {
      await OTP.deleteOne({ _id: record._id });

      return res.status(429).json({
        success: false,
        message: "Too many attempts. Request new OTP",
      });
    }

    // ✅ 4. Check expiry
    if (record.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: record._id });
      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    // ✅ 5. Compare OTP (hash)
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    if (hashedOtp !== record.otp) {
      // ❗ increment attempts on wrong OTP
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // ✅  Mark as verified (DO NOT DELETE HERE)
    record.isVerified = true;
    await record.save();

    // ✅ 9. Response
    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while verifying OTP",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const reset_password = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const { deviceId, purpose } = req.user;
    // ✅ 1. Validate input
    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password required",
      });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 4 characters",
      });
    }

    // ✅ find user
    const user = await User.findOne();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) {
      return res.status(400).json({
        success: false,
        message: "New password must be different",
      });
    }

    // ✅ update password
    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Reset password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while verifying OTP",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const change_pin = async (req, res) => {
  try {
    const { newPin } = req.body;

    // ✅ 1. Validate input
    if (!newPin) {
      return res.status(400).json({
        success: false,
        message: "New PIN is required",
      });
    }

    // ✅ PIN validation (4 digits example)
    if (!/^\d{4}$/.test(newPin)) {
      return res.status(400).json({
        success: false,
        message: "PIN must be exactly 4 digits",
      });
    }

    // ✅ 2. Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const token = authHeader.split(" ")[1];

    // ✅ 3. Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.TEMP_JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    // ✅ 4. Validate purpose
    if (decoded.purpose !== "change-pin") {
      return res.status(403).json({
        success: false,
        message: "Invalid operation",
      });
    }

    // ✅ 5. Find user
    const { value, type } = decoded;
    // ✅ find user
    const user = await User.findOne({ [type]: value });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ✅ 6. Prevent same PIN reuse
    if (user.pin) {
      const isSame = await bcrypt.compare(newPin, user.pin);
      if (isSame) {
        return res.status(400).json({
          success: false,
          message: "New PIN must be different",
        });
      }
    }

    // ✅ 7. Hash PIN
    // const hashedPin = await bcrypt.hash(newPin, 10);

    // ✅ 8. Save PIN
    user.pin = newPin;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "PIN updated successfully",
    });
  } catch (error) {
    console.error("Change PIN Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error updating PIN",
    });
  }
};
