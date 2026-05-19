const mongoose = require("mongoose");

const ElectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Election name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    startTime: {
      type: Date,
      required: [true, "Start time is required"],
    },
    endTime: {
      type: Date,
      required: [true, "End time is required"],
    },
    contractElectionId: {
      type: Number,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["upcoming", "active", "ended"],
      default: "upcoming",
    },
  },
  {
    timestamps: true,
  }
);

// Virtual to compute current status
ElectionSchema.methods.computeStatus = function () {
  const now = new Date();
  if (now < this.startTime) return "upcoming";
  if (now <= this.endTime) return "active";
  return "ended";
};

module.exports = mongoose.model("Election", ElectionSchema);
