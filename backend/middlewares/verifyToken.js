import jwt from "jsonwebtoken";

// export const verifyToken = (req, res, next) => {
//   try {
//     // 🔹 1. Get access token from header

//     const authHeader = req.headers.authorization;
//     let token = null;
//     // console.log("1",authHeader);
//     if (authHeader && authHeader.startsWith("Bearer ")) {
//       token = authHeader.split(" ")[1];
//     }

//     // 🔹 2. No token → unauthorized
//     if (!token) {
//       return res.status(401).json({
//         message: "Access token missing",
//       });
//     }

//     // 🔹 3. Verify token
//     const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);

//     // 🔹 4. Attach user + device
//     req.user = decoded;
//     req.deviceId = req.headers["x-device-id"]; // from axios
//     next();
//   } catch (error) {
//     return res.sendStatus(403);
//   }
// };

export const verifyToken = (req, res, next) => {
  try {
    // 🔹 1. Get token from header
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    // 🔹 2. Token missing
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is missing",
      });
    }

    // 🔹 3. Verify token
    const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);

    // 🔹 4. Validate deviceId (important for multi-device login)
    const deviceId = req.headers["x-device-id"];
    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: "Device ID is missing",
      });
    }

    // 🔹 5. Attach to request
    req.user = decoded;
    req.deviceId = deviceId;

    next();
  } catch (error) {
    console.error("Token verification error:", error.message);

    // 🔹 Handle specific JWT errors
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(403).json({
        success: false,
        message: "Invalid token",
      });
    }

    // 🔹 Generic error
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const verifyTempToken = (req, res, next) => {
  try {
    // 1. Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token" });
    }
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No token provided",
      });
    }

    // 2. Extract token
    const token = authHeader.split(" ")[1];
    // 3. Verify token
    const decoded = jwt.verify(token, process.env.TEMP_JWT_SECRET);

    // 4. Attach decoded data to request
    console.log("decoded", decoded);
    req.user = decoded;

    // 5. Continue to next middleware/controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
