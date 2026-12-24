const express = require("express");
const mongoose = require("mongoose");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

router.post("/readings/fetch-now", async (req, res) => {
  try {
    const reading = await Reading.create(await fetchWeather());
    res.status(201).json(reading);
  } catch (err) {
    console.error("fetch-now failed:", err.message);
    res.status(502).json({ error: "Could not collect a new reading" });
  }
});

router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    if (!reading) return res.status(404).json({ error: "No readings yet" });
    res.json(reading);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.get("/readings/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    res.json(await Reading.find({ timestamp: { $gte: since } }).sort({ timestamp: -1 }));
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.get("/readings", async (req, res) => {
  try {
    res.json(await Reading.find().sort({ timestamp: -1 }));
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.delete("/readings/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  try {
    const deleted = await Reading.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Reading not found" });
    res.json({ message: "Reading deleted" });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
