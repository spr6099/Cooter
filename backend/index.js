import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./config/db.js";
import eventRouter from "./router/eventRoute.js";
import auth_Router from "./router/authRoute.js";
// import { createDefaultUser } from "./seed/seedUser.js";
import cookieParser from "cookie-parser";
const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",");
const PORT = process.env.PORT || 3000;
const app = express();

app.use(cookieParser());
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (mobile apps, postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.json());
connectDB();
// connectDB().then(() => {
//   createDefaultUser();
// });

app.use("/api/auth", auth_Router);
app.use("/api/event", eventRouter);

app.get("/", (req, res) => {
  res.send("APi connected");
});

app.listen(PORT, "0.0.0.0", () => console.log(`backend connected on ${PORT}`));
