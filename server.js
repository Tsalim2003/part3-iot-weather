const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const HOUR = 60 * 60 * 1000;

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", readingRoutes);
app.get("/health", (req, res) => res.send("ok"));

async function fetchAndStore() {
  try {
    const reading = await Reading.create(await fetchWeather());
    console.log(`Stored: ${reading.temperature} °C, ${reading.humidity} %`);
  } catch (err) {
    console.error("Automatic collection failed:", err.message);
  }
}

async function start() {
  await mongoose.connect(MONGODB_URI, { dbName: "WeatherDB" });
  console.log("Connected to MongoDB");

  // After a restart, collect immediately if the latest reading is over an hour old
  const latest = await Reading.findOne().sort({ timestamp: -1 });
  if (!latest || Date.now() - latest.timestamp >= HOUR) await fetchAndStore();

  setInterval(fetchAndStore, HOUR);
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
