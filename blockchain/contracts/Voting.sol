// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Voting
 * @author B.Tech Final Year Project
 * @notice A decentralized voting smart contract that ensures transparent,
 *         tamper-proof elections with one-vote-per-wallet enforcement.
 * @dev Deployed on Ethereum/Polygon. All vote data is stored on-chain.
 */
contract Voting {
    // ──────────────────────────────────────────────
    //  State Variables
    // ──────────────────────────────────────────────
    address public owner;
    uint256 public electionCount;
    uint256 public candidateCount;

    // ──────────────────────────────────────────────
    //  Structs
    // ──────────────────────────────────────────────
    struct Election {
        uint256 id;
        string name;
        string description;
        uint256 startTime;
        uint256 endTime;
        bool exists;
        uint256[] candidateIds;
    }

    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 electionId;
        uint256 voteCount;
        bool exists;
    }

    // ──────────────────────────────────────────────
    //  Mappings
    // ──────────────────────────────────────────────
    mapping(uint256 => Election) public elections;
    mapping(uint256 => Candidate) public candidates;
    // hasVoted[electionId][voterAddress] => true/false
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    // Whitelist of approved voters
    mapping(address => bool) public isWhitelisted;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────
    event ElectionCreated(
        uint256 indexed electionId,
        string name,
        uint256 startTime,
        uint256 endTime
    );

    event CandidateAdded(
        uint256 indexed candidateId,
        uint256 indexed electionId,
        string name
    );

    event VoteCast(
        uint256 indexed electionId,
        uint256 indexed candidateId,
        address indexed voter
    );
    event VoterAuthorized(address indexed voter);

    // ──────────────────────────────────────────────
    //  Modifiers
    // ──────────────────────────────────────────────
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier electionExists(uint256 _electionId) {
        require(elections[_electionId].exists, "Election does not exist");
        _;
    }

    modifier electionActive(uint256 _electionId) {
        require(elections[_electionId].exists, "Election does not exist");
        require(
            block.timestamp >= elections[_electionId].startTime,
            "Election has not started yet"
        );
        require(
            block.timestamp <= elections[_electionId].endTime,
            "Election has ended"
        );
        _;
    }

    modifier onlyWhitelisted() {
        require(isWhitelisted[msg.sender] || msg.sender == owner, "Not an authorized voter. Please register and wait for approval.");
        _;
    }

    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────
    constructor() {
        owner = msg.sender;
        electionCount = 0;
        candidateCount = 0;
    }

    // ──────────────────────────────────────────────
    //  Admin Functions
    // ──────────────────────────────────────────────

    function createElection(
        string memory _name,
        string memory _description,
        uint256 _startTime,
        uint256 _endTime
    ) public onlyOwner returns (uint256) {
        require(_endTime > _startTime, "End time must be after start time");

        electionCount++;
        uint256 electionId = electionCount;

        Election storage newElection = elections[electionId];
        newElection.id = electionId;
        newElection.name = _name;
        newElection.description = _description;
        newElection.startTime = _startTime;
        newElection.endTime = _endTime;
        newElection.exists = true;

        emit ElectionCreated(electionId, _name, _startTime, _endTime);

        // Automatically add NOTA candidate
        addCandidate(electionId, "NOTA", "None Of The Above");

        return electionId;
    }

    /**
     * @notice Authorize a voter address (Whitelist).
     */
    function authorizeVoter(address _voter) public onlyOwner {
        isWhitelisted[_voter] = true;
        emit VoterAuthorized(_voter);
    }
    
    /**
     * @notice De-authorize a voter address.
     */
    function deauthorizeVoter(address _voter) public onlyOwner {
        isWhitelisted[_voter] = false;
    }

    /**
     * @notice Add a candidate to an existing election.
     * @param _electionId The election to add the candidate to
     * @param _name       Candidate's name
     * @param _party      Candidate's party/affiliation
     * @return candidateId The ID of the newly added candidate
     */
    function addCandidate(
        uint256 _electionId,
        string memory _name,
        string memory _party
    ) public onlyOwner electionExists(_electionId) returns (uint256) {
        candidateCount++;
        uint256 candidateId = candidateCount;

        candidates[candidateId] = Candidate({
            id: candidateId,
            name: _name,
            party: _party,
            electionId: _electionId,
            voteCount: 0,
            exists: true
        });

        elections[_electionId].candidateIds.push(candidateId);

        emit CandidateAdded(candidateId, _electionId, _name);
        return candidateId;
    }

    // ──────────────────────────────────────────────
    //  Voting Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Cast a vote for a candidate in an active election.
     * @dev Enforces one-vote-per-wallet. Reverts if already voted or election inactive.
     * @param _electionId  The election to vote in
     * @param _candidateId The candidate to vote for
     */
    function vote(
        uint256 _electionId,
        uint256 _candidateId
    ) public electionActive(_electionId) onlyWhitelisted {
        require(
            !hasVoted[_electionId][msg.sender],
            "You have already voted in this election"
        );
        require(
            candidates[_candidateId].exists,
            "Candidate does not exist"
        );
        require(
            candidates[_candidateId].electionId == _electionId,
            "Candidate does not belong to this election"
        );

        hasVoted[_electionId][msg.sender] = true;
        candidates[_candidateId].voteCount++;

        emit VoteCast(_electionId, _candidateId, msg.sender);
    }

    // ──────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Get full details of an election.
     */
    function getElection(
        uint256 _electionId
    )
        public
        view
        electionExists(_electionId)
        returns (
            uint256 id,
            string memory name,
            string memory description,
            uint256 startTime,
            uint256 endTime,
            uint256[] memory candidateIds
        )
    {
        Election storage e = elections[_electionId];
        return (
            e.id,
            e.name,
            e.description,
            e.startTime,
            e.endTime,
            e.candidateIds
        );
    }

    /**
     * @notice Get full details of a candidate.
     */
    function getCandidate(
        uint256 _candidateId
    )
        public
        view
        returns (
            uint256 id,
            string memory name,
            string memory party,
            uint256 electionId,
            uint256 voteCount
        )
    {
        require(candidates[_candidateId].exists, "Candidate does not exist");
        Candidate storage c = candidates[_candidateId];
        return (c.id, c.name, c.party, c.electionId, c.voteCount);
    }

    /**
     * @notice Check if an address has voted in a specific election.
     */
    function hasVotedCheck(
        uint256 _electionId,
        address _voter
    ) public view returns (bool) {
        return hasVoted[_electionId][_voter];
    }

    /**
     * @notice Get results for all candidates in an election.
     * @return ids         Array of candidate IDs
     * @return names       Array of candidate names
     * @return parties     Array of candidate parties
     * @return voteCounts  Array of vote counts
     */
    function getResults(
        uint256 _electionId
    )
        public
        view
        electionExists(_electionId)
        returns (
            uint256[] memory ids,
            string[] memory names,
            string[] memory parties,
            uint256[] memory voteCounts
        )
    {
        uint256[] memory cIds = elections[_electionId].candidateIds;
        uint256 len = cIds.length;

        ids = new uint256[](len);
        names = new string[](len);
        parties = new string[](len);
        voteCounts = new uint256[](len);

        for (uint256 i = 0; i < len; i++) {
            Candidate storage c = candidates[cIds[i]];
            ids[i] = c.id;
            names[i] = c.name;
            parties[i] = c.party;
            voteCounts[i] = c.voteCount;
        }

        return (ids, names, parties, voteCounts);
    }

    /**
     * @notice Get total number of elections.
     */
    function getElectionCount() public view returns (uint256) {
        return electionCount;
    }

    /**
     * @notice Get total number of candidates across all elections.
     */
    function getCandidateCount() public view returns (uint256) {
        return candidateCount;
    }

    /**
     * @notice Get the election status.
     * @return 0 = Upcoming, 1 = Active, 2 = Ended
     */
    function getElectionStatus(
        uint256 _electionId
    ) public view electionExists(_electionId) returns (uint8) {
        Election storage e = elections[_electionId];
        if (block.timestamp < e.startTime) return 0; // Upcoming
        if (block.timestamp <= e.endTime) return 1; // Active
        return 2; // Ended
    }
}
