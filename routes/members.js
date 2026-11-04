import express from "express";
import Member from "../models/Member.js";
import Attendance from "../models/AttendanceRecord.js";
import { isDbConnected } from "../config/db.js";
import { localStore } from "../services/localStore.js";

const router = express.Router();

// 📌 Get all members
router.get("/", async (req, res) => {
  try {
    if (!isDbConnected()) {
      const members = localStore.getAllMembers();
      return res.json({ members });
    }
    const members = await Member.find().sort({ createdAt: -1 });
    res.json({ members });
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ error: "Error fetching members" });
  }
});

// 📌 Register a new member and mark as PRESENT in today's session
router.post("/", async (req, res) => {
  try {
    const { sessionId, name, email, phone, address } = req.body;

    if (!sessionId || !name) {
      return res.status(400).json({ error: "Session ID and name are required" });
    }

    if (!isDbConnected()) {
      const newMember = localStore.createMember({ name, email, phone, address });
      const attendance = localStore.markAttendance({
        sessionId,
        email: newMember.email,
        name: newMember.name,
        phone: newMember.phone
      });
      return res.status(201).json({
        message: "Member registered and marked present",
        member: newMember,
        attendance: attendance.attendance || attendance
      });
    }

    // 1. Create the new member
    const newMember = await Member.create({
      name,
      email,
      phone,
      address
    });

    // 2. Immediately mark as PRESENT in the attendance table
    const attendance = await Attendance.create({
      sessionId,
      memberId: newMember._id,
      status: "present",
    });

    res.status(201).json({
      message: "Member registered and marked present",
      member: newMember,
      attendance,
    });
  } catch (error) {
    console.error("Error registering member:", error);
    res.status(500).json({ error: "Error registering member" });
  }
});

// 📌 Delete member
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const ok = localStore.deleteMember(id);
      if (!ok) return res.status(404).json({ error: "Member not found" });
      return res.json({ message: "Member deleted successfully" });
    }

    const deleted = await Member.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Member not found" });
    }

    await Attendance.deleteMany({ memberId: id });
    res.json({ message: "Member deleted successfully" });
  } catch (error) {
    console.error("Error deleting member:", error);
    res.status(500).json({ error: "Error deleting member" });
  }
});

export default router;
