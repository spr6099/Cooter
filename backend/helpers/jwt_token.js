import jwt from "jsonwebtoken";

export const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.ACCESS_SECRET_KEY, {
    expiresIn: "1d",
  });
};

export const generateRefreshToken = (userId, deviceId) => {
  return jwt.sign({ userId, deviceId }, process.env.REFRESH_SECRET_KEY, {
    expiresIn: "7d",
  });
};

export const generateTempToken = (deviceId, purpose) => {
  return jwt.sign(
    { deviceId, purpose },
    process.env.TEMP_JWT_SECRET,
    { expiresIn: "10m" }, // short expiry
  );
};
