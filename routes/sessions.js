import express from "express";
import QRCode from "qrcode";
import Session from "../models/Session.js";
import { isDbConnected } from "../config/db.js";
import { localStore } from "../services/localStore.js";

const router = express.Router();

// GET active session
router.get("/active", async (req, res) => {
  try {
    if (!isDbConnected()) {
      const active = localStore.getActiveSession();
      return res.json(active || {});
    }
    const activeSession = await Session.findOne({ is_active: true }).sort({ createdAt: -1 });
    res.json(activeSession || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all sessions
router.get("/", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json(localStore.getAllSessions());
    }
    const sessions = await Session.find().sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new session
router.post("/", async (req, res) => {
  try {
    const submittedName = req.body?.name || req.body?.sessionName;
    const name = typeof submittedName === "string" ? submittedName.trim() : "";
    if (!name) {
      return res.status(400).json({ error: "Session name is required" });
    }

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    if (!isDbConnected()) {
      const newSession = await localStore.createSession(name, frontendUrl);
      return res.status(201).json(newSession);
    }

    // Deactivate all previous sessions
    await Session.updateMany({}, { is_active: false });

    // Create new session
    const newSession = new Session({ name, is_active: true });
    await newSession.save();

    // Generate QR code pointing to the frontend attendance page
    const qrData = `${frontendUrl}/attend/${newSession._id}`;
    const qrCodeImage = await QRCode.toDataURL(qrData);

    newSession.qrData = qrData;
    await newSession.save();

    res.status(201).json({ ...newSession.toObject(), qrCodeImage });
  } catch (err) {
    console.error("❌ Session creation error:", err.message);
    res.status(400).json({ error: err.message });
  }
});

// GET session by id
router.get("/:id", async (req, res) => {
  try {
    if (!isDbConnected()) {
      const session = localStore.getSessionById(req.params.id);
      if (!session) return res.status(404).json({ error: "Session not found" });
      return res.json(session);
    }
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
