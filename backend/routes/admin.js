const express = require("express");
const router = express.Router();
const Voter = require("../models/Voter");

/**
 * @route   DELETE /api/admin/revoke-voter/:id
 * @desc    Revoke a voter's authorization and delete from DB
 */
router.delete("/revoke-voter/:id", async (req, res) => {
  try {
    console.log(`🗑️ Admin revoking voter ID: ${req.params.id}`);
    const voter = await Voter.findByIdAndDelete(req.params.id);
    if (voter) {
      console.log("✅ Voter successfully removed from database.");
      res.json({ success: true, message: "Voter revoked and deleted." });
    } else {
      res.status(404).json({ success: false, error: "Voter not found." });
    }
  } catch (err) {
    console.error("❌ Revoke error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
