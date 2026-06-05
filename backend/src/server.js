import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { analyzerRouter } from "./routes/analyzer.js";
import { authRouter } from "./routes/auth.js";
import { connectDatabase } from "./db/mongoose.js";
import { firstAidRouter } from "./routes/firstAid.js";
import { reportRouter } from "./routes/report.js";
import { loadDatasets } from "./services/datasetService.js";
import { userRouter } from "./routes/user.js";
import { chatRouter } from "./routes/chat.js";
import { reminderRouter } from "./routes/reminder.js";
import { dashboardRouter } from "./routes/dashboard.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin(origin, callback) {
      const allowed = [
        process.env.FRONTEND_ORIGIN || "http://localhost:5173",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
      ];
      const isLocalhostPort = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(
        String(origin || "")
      );
      if (!origin || allowed.includes(origin) || isLocalhostPort) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS origin not allowed."));
    },
    credentials: true,
  })
);
app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "MedSimplify AI API" });
});

app.use("/api/auth", authRouter);
app.use("/auth", authRouter);
app.use("/api/prescription", analyzerRouter);
app.use("/api/report", reportRouter);
app.use("/api/first-aid", firstAidRouter);
app.use("/api/user", userRouter);
app.use("/api/chat", chatRouter);
app.use("/api/reminders", reminderRouter);
app.use("/api/dashboard", dashboardRouter);

app.use("/api/analyze-prescription", analyzerRouter);
app.use("/api/analyze-report", reportRouter);
app.use("/analyze-prescription", analyzerRouter);
app.use("/analyze-report", reportRouter);
app.use("/first-aid", firstAidRouter);
app.use("/user", userRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Unexpected server error.",
  });
});

Promise.all([
  connectDatabase(),
  loadDatasets().catch((error) => {
    console.warn("Dataset loading warning:", error.message);
  }),
])
  .then(() => {
    app.listen(PORT, () => {
      console.log(`MedSimplify AI backend running on ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Startup failed:", error.message);
    process.exit(1);
  });
