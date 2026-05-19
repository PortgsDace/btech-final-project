const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Voting Contract", function () {
  let voting;
  let owner;
  let voter1;
  let voter2;
  let voter3;

  // Helpers for creating time windows
  const ONE_HOUR = 3600;
  const ONE_DAY = 86400;

  beforeEach(async function () {
    [owner, voter1, voter2, voter3] = await ethers.getSigners();

    const Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy();
    await voting.waitForDeployment();
  });

  // ─────────────────────────────────────────────
  //  Deployment Tests
  // ─────────────────────────────────────────────
  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await voting.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero elections and candidates", async function () {
      expect(await voting.getElectionCount()).to.equal(0);
      expect(await voting.getCandidateCount()).to.equal(0);
    });
  });

  // ─────────────────────────────────────────────
  //  Election Creation Tests
  // ─────────────────────────────────────────────
  describe("Election Creation", function () {
    it("Should allow owner to create an election", async function () {
      const now = await time.latest();
      const start = now + ONE_HOUR;
      const end = start + ONE_DAY;

      await expect(
        voting.createElection("Student Council 2025", "Annual student body election", start, end)
      )
        .to.emit(voting, "ElectionCreated")
        .withArgs(1, "Student Council 2025", start, end);

      expect(await voting.getElectionCount()).to.equal(1);

      const election = await voting.getElection(1);
      expect(election.name).to.equal("Student Council 2025");
      expect(election.description).to.equal("Annual student body election");
    });

    it("Should reject election creation from non-owner", async function () {
      const now = await time.latest();
      await expect(
        voting.connect(voter1).createElection("Hack", "desc", now + 100, now + 200)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should reject if endTime <= startTime", async function () {
      const now = await time.latest();
      await expect(
        voting.createElection("Bad Election", "desc", now + 200, now + 100)
      ).to.be.revertedWith("End time must be after start time");
    });
  });

  // ─────────────────────────────────────────────
  //  Candidate Management Tests
  // ─────────────────────────────────────────────
  describe("Candidate Management", function () {
    beforeEach(async function () {
      const now = await time.latest();
      await voting.createElection("Test Election", "desc", now + ONE_HOUR, now + ONE_DAY);
    });

    it("Should allow owner to add candidates", async function () {
      await expect(voting.addCandidate(1, "Alice Johnson", "Progressive Party"))
        .to.emit(voting, "CandidateAdded")
        .withArgs(1, 1, "Alice Johnson");

      await voting.addCandidate(1, "Bob Smith", "Democratic Party");

      expect(await voting.getCandidateCount()).to.equal(2);

      const candidate = await voting.getCandidate(1);
      expect(candidate.name).to.equal("Alice Johnson");
      expect(candidate.party).to.equal("Progressive Party");
      expect(candidate.voteCount).to.equal(0);
    });

    it("Should reject candidate addition from non-owner", async function () {
      await expect(
        voting.connect(voter1).addCandidate(1, "Hacker", "Bad Party")
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should reject candidate addition to non-existent election", async function () {
      await expect(
        voting.addCandidate(999, "Nobody", "No Party")
      ).to.be.revertedWith("Election does not exist");
    });
  });

  // ─────────────────────────────────────────────
  //  Voting Tests
  // ─────────────────────────────────────────────
  describe("Voting", function () {
    beforeEach(async function () {
      const now = await time.latest();
      // Create election that starts immediately
      await voting.createElection("Active Election", "desc", now, now + ONE_DAY);
      await voting.addCandidate(1, "Alice", "Party A");
      await voting.addCandidate(1, "Bob", "Party B");
    });

    it("Should allow a voter to cast a vote", async function () {
      await expect(voting.connect(voter1).vote(1, 1))
        .to.emit(voting, "VoteCast")
        .withArgs(1, 1, voter1.address);

      const candidate = await voting.getCandidate(1);
      expect(candidate.voteCount).to.equal(1);
      expect(await voting.hasVotedCheck(1, voter1.address)).to.be.true;
    });

    it("Should PREVENT duplicate voting (one vote per wallet)", async function () {
      await voting.connect(voter1).vote(1, 1);

      await expect(
        voting.connect(voter1).vote(1, 2)
      ).to.be.revertedWith("You have already voted in this election");
    });

    it("Should allow different voters to vote", async function () {
      await voting.connect(voter1).vote(1, 1); // voter1 votes for Alice
      await voting.connect(voter2).vote(1, 2); // voter2 votes for Bob
      await voting.connect(voter3).vote(1, 1); // voter3 votes for Alice

      const alice = await voting.getCandidate(1);
      const bob = await voting.getCandidate(2);
      expect(alice.voteCount).to.equal(2);
      expect(bob.voteCount).to.equal(1);
    });

    it("Should reject vote for non-existent candidate", async function () {
      await expect(
        voting.connect(voter1).vote(1, 999)
      ).to.be.revertedWith("Candidate does not exist");
    });

    it("Should reject vote for candidate in wrong election", async function () {
      const now = await time.latest();
      await voting.createElection("Other Election", "desc", now, now + ONE_DAY);
      await voting.addCandidate(2, "Charlie", "Party C"); // candidateId = 3, electionId = 2

      await expect(
        voting.connect(voter1).vote(1, 3) // Trying to vote candidate 3 in election 1
      ).to.be.revertedWith("Candidate does not belong to this election");
    });
  });

  // ─────────────────────────────────────────────
  //  Election Timing Tests
  // ─────────────────────────────────────────────
  describe("Election Timing", function () {
    it("Should reject voting before election starts", async function () {
      const now = await time.latest();
      await voting.createElection("Future Election", "desc", now + ONE_DAY, now + 2 * ONE_DAY);
      await voting.addCandidate(1, "Alice", "Party A");

      await expect(
        voting.connect(voter1).vote(1, 1)
      ).to.be.revertedWith("Election has not started yet");
    });

    it("Should reject voting after election ends", async function () {
      const now = await time.latest();
      await voting.createElection("Past Election", "desc", now, now + ONE_HOUR);
      await voting.addCandidate(1, "Alice", "Party A");

      // Fast-forward past end time
      await time.increase(ONE_HOUR + 1);

      await expect(
        voting.connect(voter1).vote(1, 1)
      ).to.be.revertedWith("Election has ended");
    });

    it("Should return correct election status", async function () {
      const now = await time.latest();
      await voting.createElection("Timed Election", "desc", now + ONE_HOUR, now + ONE_DAY);

      // Before start = Upcoming (0)
      expect(await voting.getElectionStatus(1)).to.equal(0);

      // During = Active (1)
      await time.increase(ONE_HOUR);
      expect(await voting.getElectionStatus(1)).to.equal(1);

      // After end = Ended (2)
      await time.increase(ONE_DAY);
      expect(await voting.getElectionStatus(1)).to.equal(2);
    });
  });

  // ─────────────────────────────────────────────
  //  Results Tests
  // ─────────────────────────────────────────────
  describe("Results", function () {
    it("Should return accurate results", async function () {
      const now = await time.latest();
      await voting.createElection("Results Test", "desc", now, now + ONE_DAY);
      await voting.addCandidate(1, "Alice", "Party A");
      await voting.addCandidate(1, "Bob", "Party B");
      await voting.addCandidate(1, "Charlie", "Party C");

      await voting.connect(voter1).vote(1, 1); // Alice
      await voting.connect(voter2).vote(1, 1); // Alice
      await voting.connect(voter3).vote(1, 2); // Bob

      const results = await voting.getResults(1);

      expect(results.ids.length).to.equal(3);
      expect(results.names[0]).to.equal("Alice");
      expect(results.voteCounts[0]).to.equal(2); // Alice: 2 votes
      expect(results.voteCounts[1]).to.equal(1); // Bob: 1 vote
      expect(results.voteCounts[2]).to.equal(0); // Charlie: 0 votes
    });
  });
});
