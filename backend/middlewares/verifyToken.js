import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    // 🔹 1. Get access token from header

    const authHeader = req.headers.authorization;
    let token = null;
    // console.log("1",authHeader);
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    // 🔹 2. No token → unauthorized
    if (!token) {
      return res.status(401).json({
        message: "Access token missing",
      });
    }

    // 🔹 3. Verify token
    const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);

    // 🔹 4. Attach user + device
    req.user = decoded;
    req.deviceId = req.headers["x-device-id"]; // from axios
    next();
  } catch (error) {
    return res.sendStatus(403);
  }
};
