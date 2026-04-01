import { hashToken } from "../helpers/hash_token.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../helpers/jwt_token.js";
import User from "../models/auth_model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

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
