const mongoose = require("mongoose");

const VoterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  registrationDate: {
    type: Date,
    default: Date.now,
  },
  approvalDate: {
    type: Date,
  },
});

module.exports = mongoose.model("Voter", VoterSchema);
