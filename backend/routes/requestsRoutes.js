const express = require("express");
const router = express.Router();
const Project = require("../models/Project");
const { protect } = require("../middleware/authMiddleware");

// GET all pending requests for projects the user owns
router.get("/", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all projects created by the logged-in user
    const projects = await Project.find({ createdBy: userId }).populate({
      path: "requests",           // populate requests array
      populate: {
        path: "senderId",          // populate senderId inside each request
        select: "name email skills" // include name, email, and skills
      }
    });

    // Map into a format suitable for frontend
    const pendingRequests = [];

    projects.forEach((project) => {
      project.requests.forEach((request) => {
        // Skip if sender was deleted or request is not valid
        if (!request.senderId) return;

        pendingRequests.push({
          projectId: project._id,
          projectName: project.name,
          senderId: request.senderId._id,
          senderName: request.senderId.name,
          senderEmail: request.senderId.email,
          senderSkills: request.senderId.skills || [], // array of skills
        });
      });
    });

    res.json(pendingRequests);
  } catch (err) {
    console.error("Error fetching requests:", err);
    res.status(500).json({ message: "Error fetching requests" });
  }
});

module.exports = router;
