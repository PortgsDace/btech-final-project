const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── Connect to MongoDB ──
connectDB();

// ── Routes ──
app.use("/api/elections", require("./routes/elections"));
app.use("/api/candidates", require("./routes/candidates"));
app.use("/api/voters", require("./routes/voters"));
app.use("/api/admin", require("./routes/admin"));

// ── Health Check ──
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Voting System Backend is running",
    timestamp: new Date().toISOString(),
  });
});

// ── Start Server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 API Health: http://localhost:${PORT}/api/health\n`);
});
