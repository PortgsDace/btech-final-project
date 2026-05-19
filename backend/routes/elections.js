const express = require("express");
const router = express.Router();
const Election = require("../models/Election");
const Candidate = require("../models/Candidate");

/**
 * @route   GET /api/elections
 * @desc    Get all elections with computed status
 */
router.get("/", async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });

    // Compute live status for each election
    const electionsWithStatus = elections.map((election) => {
      const obj = election.toObject();
      obj.status = election.computeStatus();
      return obj;
    });

    res.json(electionsWithStatus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @route   GET /api/elections/:id
 * @desc    Get a single election by its contract election ID
 */
router.get("/:id", async (req, res) => {
  try {
    const election = await Election.findOne({
      contractElectionId: parseInt(req.params.id),
    });

    if (!election) {
      return res.status(404).json({ error: "Election not found" });
    }

    const candidates = await Candidate.find({
      contractElectionId: parseInt(req.params.id),
    });

    const obj = election.toObject();
    obj.status = election.computeStatus();
    obj.candidates = candidates;

    res.json(obj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @route   POST /api/elections
 * @desc    Create a new election (stores metadata in MongoDB)
 * @body    { name, description, startTime, endTime, contractElectionId }
 */
router.post("/", async (req, res) => {
  try {
    const { name, description, startTime, endTime, contractElectionId } =
      req.body;

    if (!name || !startTime || !endTime || !contractElectionId) {
      return res.status(400).json({
        error: "name, startTime, endTime, and contractElectionId are required",
      });
    }

    const election = new Election({
      name,
      description: description || "",
      startTime: new Date(startTime * 1000), // Convert Unix timestamp
      endTime: new Date(endTime * 1000),
      contractElectionId,
    });

    await election.save();
    res.status(201).json(election);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ error: "Election with this contract ID already exists" });
    }
    res.status(500).json({ error: error.message });
  }
});

/**
 * @route   PUT /api/elections/:id
 * @desc    Update election metadata
 */
router.put("/:id", async (req, res) => {
  try {
    const election = await Election.findOneAndUpdate(
      { contractElectionId: parseInt(req.params.id) },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!election) {
      return res.status(404).json({ error: "Election not found" });
    }

    res.json(election);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
