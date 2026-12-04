import { Router } from "express";
import mongoose from "mongoose";
import { Trip, TravelMemory } from "../models.js";
import { protect } from "../middleware.js";

const r = Router();
r.use(protect);

const memberRole = (trip, userId) =>
  trip.members.find(m => String(m.user?._id || m.user) === String(userId))?.role;
const canView = (trip, userId) => !!memberRole(trip, userId);
const canEdit = (trip, userId) => ["owner", "editor"].includes(memberRole(trip, userId));

r.get("/trip/:tripId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.tripId)) return res.status(400).json({ message: "Invalid trip." });
    const trip = await Trip.findById(req.params.tripId).select("members");
    if (!trip || !canView(trip, req.user._id)) return res.status(404).json({ message: "Trip unavailable." });
    const memories = await TravelMemory.find({ trip: trip._id }).sort({ capturedAt: -1 }).select("-__v");
    res.json(memories);
  } catch (error) { next(error); }
});

r.post("/", async (req, res, next) => {
  try {
    const { tripId, imageData, caption, latitude, longitude, accuracy, capturedAt } = req.body;
    if (!mongoose.isValidObjectId(tripId)) return res.status(400).json({ message: "Choose a valid trip." });
    const trip = await Trip.findById(tripId).select("members");
    if (!trip || !canEdit(trip, req.user._id)) return res.status(403).json({ message: "Editor access to this trip is required." });
    if (typeof imageData !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(imageData)) {
      return res.status(400).json({ message: "Please capture a valid photo." });
    }
    if (imageData.length > 1300000) return res.status(413).json({ message: "Photo is too large. Please capture it again." });
    const hasGeo = Number.isFinite(latitude) && Number.isFinite(longitude) &&
      latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
    const memory = await TravelMemory.create({
      trip: trip._id, owner: req.user._id, imageData,
      caption: String(caption || "").slice(0, 160),
      ...(hasGeo ? { latitude, longitude, accuracy: Number.isFinite(accuracy) ? accuracy : undefined } : {}),
      capturedAt: capturedAt && !Number.isNaN(Date.parse(capturedAt)) ? new Date(capturedAt) : new Date()
    });
    res.status(201).json(memory);
  } catch (error) { next(error); }
});

r.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid memory." });
    const memory = await TravelMemory.findById(req.params.id);
    if (!memory) return res.status(404).json({ message: "Memory not found." });
    const trip = await Trip.findById(memory.trip).select("members");
    if (!trip || !canEdit(trip, req.user._id)) return res.status(403).json({ message: "Editor access to this trip is required." });
    await memory.deleteOne();
    res.json({ message: "Travel memory deleted." });
  } catch (error) { next(error); }
});

export default r;
