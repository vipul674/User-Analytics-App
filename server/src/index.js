require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const mongoose = require("mongoose");
const connectDB = require("./db");
const eventRoutes = require("./routes/events");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:8080",
  "null" // Allow local file paths (which send Origin: null)
];

if (process.env.CLIENT_ORIGIN) {
  if (process.env.CLIENT_ORIGIN.includes(",")) {
    allowedOrigins.push(...process.env.CLIENT_ORIGIN.split(",").map(o => o.trim()));
  } else {
    allowedOrigins.push(process.env.CLIENT_ORIGIN);
  }
}

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      
      // In local development, check if it's localhost or 127.0.0.1
      const isLocal = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
      if (isLocal) {
        return callback(null, true);
      }
      
      return callback(new Error("Not allowed by CORS"));
    }
  })
);

app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  const status = dbState === 1 ? "ok" : "error";
  res.status(dbState === 1 ? 200 : 503).json({
    status,
    database: dbState === 1 ? "connected" : "disconnected",
    timestamp: new Date()
  });
});

app.use("/api", eventRoutes);

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Endpoint ${req.originalUrl} not found` });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error occurred"
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
