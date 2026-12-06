import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

const app = express();
app.set("trust proxy", 1);
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map(x => x.trim()) : false,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "20kb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 120 }));

// These models point at the existing TripMate collections. No duplicate data is created.
const User = mongoose.model("AnalyticsUser", new mongoose.Schema({}, { strict: false, collection: "users" }));
const Trip = mongoose.model("AnalyticsTrip", new mongoose.Schema({}, { strict: false, collection: "trips" }));
const TravelMemory = mongoose.model("AnalyticsTravelMemory", new mongoose.Schema({}, { strict: false, collection: "travelmemories" }));
const ChatMessage = mongoose.model("AnalyticsChatMessage", new mongoose.Schema({}, { strict: false, collection: "chatmessages" }));

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const requireAdmin = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Admin login required" });
    const payload = jwt.verify(token, process.env.ANALYTICS_JWT_SECRET);
    if (payload.scope !== "analytics-admin") return res.status(403).json({ message: "Admin access required" });
    req.admin = payload.email;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
};

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "tripmate-analytics-api" }));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const expectedEmail = String(process.env.ANALYTICS_ADMIN_EMAIL || "").trim().toLowerCase();
  const expectedPassword = String(process.env.ANALYTICS_ADMIN_PASSWORD || "");
  if (!expectedEmail || !expectedPassword || !process.env.ANALYTICS_JWT_SECRET) {
    return res.status(503).json({ message: "Analytics admin credentials are not configured on the server." });
  }
  if (email !== expectedEmail || password !== expectedPassword) {
    return res.status(401).json({ message: "Invalid admin email or password." });
  }
  const token = jwt.sign({ email, scope: "analytics-admin" }, process.env.ANALYTICS_JWT_SECRET, { expiresIn: "8h" });
  res.json({ token, expiresIn: 28800 });
}));

app.get("/api/analytics/overview", requireAdmin, asyncRoute(async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [totalUsers, activeUsers, totalTrips, totalMemories, totalMessages, newUsers, newTrips] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ updatedAt: { $gte: since } }),
    Trip.countDocuments(),
    TravelMemory.countDocuments(),
    ChatMessage.countDocuments(),
    User.countDocuments({ createdAt: { $gte: since } }),
    Trip.countDocuments({ createdAt: { $gte: since } })
  ]);
  res.json({
    totalUsers, activeUsers30d: activeUsers, totalTrips, totalMemories, totalMessages,
    newUsers30d: newUsers, newTrips30d: newTrips,
    period: "last_30_days",
    generatedAt: new Date().toISOString()
  });
}));

app.get("/api/analytics/activity", requireAdmin, asyncRoute(async (req, res) => {
  const requestedDays = Number.parseInt(req.query.days, 10);
  const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 30;
  const since = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000);
  const [users, trips] = await Promise.all([
    User.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Trip.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
  ]);
  res.json({ users, trips, generatedAt: new Date().toISOString() });
}));

app.get("/api/analytics/features", requireAdmin, asyncRoute(async (_req, res) => {
  const [tripFeatures, memories, messages] = await Promise.all([
    Trip.aggregate([{ $project: {
      itinerary: { $size: { $ifNull: ["$itinerary", []] } },
      expenses: { $size: { $ifNull: ["$expenses", []] } },
      checklist: { $size: { $ifNull: ["$checklist", []] } },
      polls: { $size: { $ifNull: ["$polls", []] } }
    } }, { $group: {
      _id: null,
      tripsWithItinerary: { $sum: { $cond: [{ $gt: ["$itinerary", 0] }, 1, 0] } },
      tripsWithExpenses: { $sum: { $cond: [{ $gt: ["$expenses", 0] }, 1, 0] } },
      tripsWithChecklist: { $sum: { $cond: [{ $gt: ["$checklist", 0] }, 1, 0] } },
      tripsWithPolls: { $sum: { $cond: [{ $gt: ["$polls", 0] }, 1, 0] } },
      totalTrips: { $sum: 1 }
    } }]),
    TravelMemory.countDocuments(),
    ChatMessage.countDocuments()
  ]);
  const f = tripFeatures[0] || { totalTrips: 0, tripsWithItinerary: 0, tripsWithExpenses: 0, tripsWithChecklist: 0, tripsWithPolls: 0 };
  const pct = n => f.totalTrips ? Math.round(n / f.totalTrips * 100) : 0;
  res.json({
    totalTrips: f.totalTrips,
    features: [
      { name: "Itinerary", trips: f.tripsWithItinerary, adoption: pct(f.tripsWithItinerary) },
      { name: "Expense tracker", trips: f.tripsWithExpenses, adoption: pct(f.tripsWithExpenses) },
      { name: "Checklist", trips: f.tripsWithChecklist, adoption: pct(f.tripsWithChecklist) },
      { name: "Polls", trips: f.tripsWithPolls, adoption: pct(f.tripsWithPolls) },
      { name: "Travel memories", totalRecords: memories },
      { name: "Group chat", totalMessages: messages }
    ]
  });
}));

app.use((err, _req, res, _next) => {
  console.error("[analytics-api]", err);
  res.status(500).json({ message: "Analytics service error." });
});

const port = Number(process.env.PORT || 5100);
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is required. Set it in the analytics service environment.");
  process.exit(1);
}
if (!process.env.ANALYTICS_JWT_SECRET || process.env.ANALYTICS_JWT_SECRET.length < 32) {
  console.error("ANALYTICS_JWT_SECRET must be set and contain at least 32 characters.");
  process.exit(1);
}
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, "0.0.0.0", () => console.log(`TripMate Analytics API listening on ${port}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
