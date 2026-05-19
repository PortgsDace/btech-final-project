const express = require("express");
const router = express.Router();
const Voter = require("../models/Voter");

/**
 * @route   POST /api/voters/register
 * @desc    Submit a registration request
 */
router.post("/register", async (req, res) => {
  try {
    const { name, email, walletAddress } = req.body;

    // Check if already exists
    let voter = await Voter.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (voter) {
      return res.status(400).json({ error: "Registration already exists for this wallet" });
    }

    voter = new Voter({
      name,
      email,
      walletAddress: walletAddress.toLowerCase(),
    });

    await voter.save();
    res.status(201).json({ message: "Registration request submitted successfully", voter });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   GET /api/voters/status/:walletAddress
 * @desc    Check registration status
 */
router.get("/status/:walletAddress", async (req, res) => {
  try {
    const voter = await Voter.findOne({ walletAddress: req.params.walletAddress.toLowerCase() });
    if (!voter) {
      return res.status(404).json({ message: "Not registered" });
    }
    res.json(voter);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   GET /api/voters/approved
 * @desc    Get all approved voters (Admin only)
 */
router.get("/approved", async (req, res) => {
  try {
    console.log("🔍 Fetching approved voters list...");
    const voters = await Voter.find({ status: "approved" }).sort({ approvalDate: -1 });
    console.log(`✅ Found ${voters.length} approved voters.`);
    res.json(voters);
  } catch (err) {
    console.error("❌ Error fetching approved voters:", err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   GET /api/voters/pending
 * @desc    Get all pending registration requests (Admin only)
 */
router.get("/pending", async (req, res) => {
  try {
    const voters = await Voter.find({ status: "pending" }).sort({ registrationDate: 1 });
    res.json(voters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const { sendApprovalEmail } = require("../utils/emailService");

/**
 * @route   PUT /api/voters/approve/:id
 * @desc    Approve a registration request
 */
router.put("/approve/:id", async (req, res) => {
  try {
    const voter = await Voter.findByIdAndUpdate(
      req.params.id,
      { status: "approved", approvalDate: new Date() },
      { new: true }
    );

    // Send automated email notification
    if (voter && voter.email) {
      // We don't await this so the response is fast, 
      // but you can await if you want to ensure it sent.
      sendApprovalEmail(voter.email, voter.name).catch(err => console.error("Email notification failed:", err));
    }

    res.json({ message: "Voter approved and notified", voter });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   PUT /api/voters/reject/:id
 * @desc    Reject a registration request
 */
router.put("/reject/:id", async (req, res) => {
  try {
    const voter = await Voter.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );
    res.json({ message: "Voter rejected", voter });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   DELETE /api/voters/revoke/:id
 * @desc    Delete a voter registration (Disapprove)
 */
router.delete("/revoke/:id", async (req, res) => {
  try {
    console.log(`🗑️ Request to delete voter ID: ${req.params.id}`);
    const deletedVoter = await Voter.findByIdAndDelete(req.params.id);
    if (deletedVoter) {
      console.log("✅ Voter deleted from database.");
      res.json({ message: "Voter deleted from database successfully" });
    } else {
      console.log("⚠️ Voter ID not found in database.");
      res.status(404).json({ error: "Voter not found" });
    }
  } catch (err) {
    console.error("❌ Error deleting voter:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
