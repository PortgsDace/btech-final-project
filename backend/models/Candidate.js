const mongoose = require("mongoose");

const CandidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Candidate name is required"],
      trim: true,
    },
    party: {
      type: String,
      default: "Independent",
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    contractCandidateId: {
      type: Number,
      required: true,
      unique: true,
    },
    contractElectionId: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Candidate", CandidateSchema);
