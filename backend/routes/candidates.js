const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");

/**
 * @route   GET /api/candidates/:electionId
 * @desc    Get all candidates for a specific election (by contractElectionId)
 */
router.get("/:electionId", async (req, res) => {
  try {
    const candidates = await Candidate.find({
      contractElectionId: parseInt(req.params.electionId),
    }).sort({ contractCandidateId: 1 });

    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @route   POST /api/candidates
 * @desc    Add a new candidate (stores metadata in MongoDB)
 * @body    { name, party, description, electionId (mongo), contractCandidateId, contractElectionId }
 */
router.post("/", async (req, res) => {
  try {
    const {
      name,
      party,
      description,
      electionId,
      contractCandidateId,
      contractElectionId,
    } = req.body;

    if (!name || !electionId || !contractCandidateId || !contractElectionId) {
      return res.status(400).json({
        error:
          "name, electionId, contractCandidateId, and contractElectionId are required",
      });
    }

    const candidate = new Candidate({
      name,
      party: party || "Independent",
      description: description || "",
      electionId,
      contractCandidateId,
      contractElectionId,
    });

    await candidate.save();
    res.status(201).json(candidate);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ error: "Candidate with this contract ID already exists" });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
