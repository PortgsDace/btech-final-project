# 🗳️ DecentraVote — Blockchain-Based Decentralized Voting System

> **Revolutionising Democracy: A Decentralised Voting System Powered by Blockchain Technology**

A secure, transparent, and tamper-proof voting system built with Ethereum smart contracts, React.js, Node.js, and MongoDB.

---

## 📌 Project Objective

Develop a decentralized voting platform that:
- ✅ Eliminates centralized control
- ✅ Ensures one voter = one vote (enforced on-chain)
- ✅ Prevents vote manipulation (immutable blockchain storage)
- ✅ Provides publicly verifiable results
- ✅ Uses smart contracts for automation

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)             │
│   ┌──────────┐ ┌──────────┐ ┌────────┐ ┌───────────┐   │
│   │  Wallet  │ │ Election │ │ Voting │ │  Results  │   │
│   │ Connect  │ │   List   │ │ Booth  │ │   Chart   │   │
│   └────┬─────┘ └────┬─────┘ └───┬────┘ └─────┬─────┘   │
│        │             │           │             │         │
│        └─────────────┴─────┬─────┴─────────────┘         │
│                            │                             │
│                    ethers.js v6                           │
│                    MetaMask                               │
└────────────────────────────┬─────────────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
   ┌──────────▼──────────┐     ┌────────────▼────────────┐
   │   BLOCKCHAIN LAYER  │     │   BACKEND (Express.js)  │
   │                     │     │                         │
   │  Voting.sol         │     │  REST API               │
   │  - createElection() │     │  - /api/elections       │
   │  - addCandidate()   │     │  - /api/candidates      │
   │  - vote()           │     │                         │
   │  - getResults()     │     │  MongoDB (metadata)     │
   │                     │     │                         │
   │  Ethereum/Hardhat   │     │  Node.js + Express      │
   └─────────────────────┘     └─────────────────────────┘
```

### Data Flow
1. **Votes** → Stored on **Blockchain** (immutable, transparent)
2. **Metadata** (election names, descriptions) → Stored in **MongoDB** (fast queries)
3. **Authentication** → **MetaMask wallet** signature (no passwords)

---

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Smart Contract | Solidity ^0.8.20 | Vote logic, storage, validation |
| Blockchain Framework | Hardhat | Compile, test, deploy |
| Blockchain Library | ethers.js v6 | Frontend ↔ Blockchain |
| Backend | Node.js + Express | REST API, metadata |
| Database | MongoDB + Mongoose | Election/candidate metadata |
| Frontend | React 18 + Vite 5 | User interface |
| Auth | MetaMask | Wallet-based authentication |
| Styling | Vanilla CSS | Dark mode, glassmorphism |

---

## 📦 Project Structure

```
btech final Project/
├── blockchain/              # Smart contracts (Hardhat)
│   ├── contracts/Voting.sol # Main smart contract
│   ├── scripts/deploy.js    # Deployment script
│   ├── test/Voting.test.js  # 17 unit tests
│   └── hardhat.config.js
├── backend/                 # REST API (Express)
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API endpoints
│   ├── middleware/auth.js   # Wallet verification
│   └── server.js
├── frontend/                # UI (React + Vite)
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── context/         # Web3 context
│   │   └── utils/           # Contract helpers
│   └── index.html
└── README.md
```

---

## 🚀 Setup & Deployment Steps

### Prerequisites
- Node.js v18+ installed
- MetaMask browser extension
- MongoDB running locally (or Atlas URI)

### Step 1: Clone & Install

```bash
# Install blockchain dependencies
cd blockchain
npm install

# Install backend dependencies
cd ../backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Start Local Blockchain

```bash
cd blockchain
npx hardhat node
# This starts a local Ethereum node at http://127.0.0.1:8545
# It prints 20 test accounts with private keys
```

### Step 3: Deploy Smart Contract

```bash
# In a new terminal
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

### Step 4: Configure MetaMask

1. Open MetaMask → Settings → Networks → Add Network
2. Network Name: `Hardhat Local`
3. RPC URL: `http://127.0.0.1:8545`
4. Chain ID: `31337`
5. Currency: `ETH`
6. Import a test account using a private key from Step 2

### Step 5: Start Backend

```bash
cd backend
npm start
# Runs on http://localhost:5000
```

### Step 6: Start Frontend

```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

### Step 7: Use the App

1. Open `http://localhost:3000`
2. Click "Connect MetaMask Wallet"
3. Go to Admin → Create an election → Add candidates
4. Go to Elections → Select election → Vote
5. View Results

---

## ⚙️ Smart Contract Details

### Contract: `Voting.sol`

**Key Functions:**

| Function | Access | Description |
|----------|--------|-------------|
| `createElection(name, desc, start, end)` | Owner only | Create a new election |
| `addCandidate(electionId, name, party)` | Owner only | Add candidate to election |
| `vote(electionId, candidateId)` | Any wallet | Cast a vote |
| `hasVotedCheck(electionId, address)` | Public view | Check if address voted |
| `getResults(electionId)` | Public view | Get all candidate vote counts |
| `getElectionStatus(electionId)` | Public view | 0=Upcoming, 1=Active, 2=Ended |

**Security Features:**
- `onlyOwner` modifier for admin functions
- `electionActive` modifier checks time window
- `hasVoted` mapping prevents double voting
- All data stored on-chain (immutable)

---

## 📡 Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/elections` | List all elections |
| GET | `/api/elections/:id` | Get election + candidates |
| POST | `/api/elections` | Create election metadata |
| PUT | `/api/elections/:id` | Update election metadata |
| GET | `/api/candidates/:electionId` | Get candidates for election |
| POST | `/api/candidates` | Add candidate metadata |
| GET | `/api/health` | Server health check |

---

## 🧪 Testing

### Smart Contract Tests (17 tests — all passing)

```bash
cd blockchain
npx hardhat test
```

```
  Voting Contract
    Deployment
      ✓ Should set the correct owner
      ✓ Should initialize with zero elections and candidates
    Election Creation
      ✓ Should allow owner to create an election
      ✓ Should reject election creation from non-owner
      ✓ Should reject if endTime <= startTime
    Candidate Management
      ✓ Should allow owner to add candidates
      ✓ Should reject candidate addition from non-owner
      ✓ Should reject candidate addition to non-existent election
    Voting
      ✓ Should allow a voter to cast a vote
      ✓ Should PREVENT duplicate voting (one vote per wallet)
      ✓ Should allow different voters to vote
      ✓ Should reject vote for non-existent candidate
      ✓ Should reject vote for candidate in wrong election
    Election Timing
      ✓ Should reject voting before election starts
      ✓ Should reject voting after election ends
      ✓ Should return correct election status
    Results
      ✓ Should return accurate results

  17 passing
```

---

## 🧩 Database Schema (MongoDB)

### Election Collection
```json
{
  "name": "Student Council 2025",
  "description": "Annual student body election",
  "startTime": "2025-06-01T09:00:00Z",
  "endTime": "2025-06-01T18:00:00Z",
  "contractElectionId": 1,
  "status": "active"
}
```

### Candidate Collection
```json
{
  "name": "Alice Johnson",
  "party": "Progressive Party",
  "electionId": "ObjectId(...)",
  "contractCandidateId": 1,
  "contractElectionId": 1
}
```

> **Note:** Votes are NEVER stored in MongoDB. All votes are stored exclusively on the blockchain for immutability and transparency.

---

## 🎓 Viva Questions & Answers

### Q1: Why use blockchain for voting?
**A:** Blockchain provides immutability (votes cannot be changed), transparency (anyone can verify), and decentralization (no single point of failure). Traditional e-voting relies on trusting a central authority, but blockchain eliminates this need through cryptographic consensus.

### Q2: How do you prevent a user from voting twice?
**A:** The smart contract maintains a mapping `hasVoted[electionId][walletAddress] → bool`. Before recording any vote, the contract checks this mapping with `require(!hasVoted[_electionId][msg.sender])`. Since this logic runs on-chain, it cannot be bypassed.

### Q3: What is a smart contract?
**A:** A smart contract is a self-executing program stored on the blockchain. It automatically enforces rules (like "one vote per wallet") without needing a central authority. Once deployed, its code is immutable and transparent.

### Q4: How does MetaMask authentication work?
**A:** MetaMask is a browser wallet that stores the user's private key. When connecting, the DApp requests the user's wallet address via `eth_requestAccounts`. For sensitive operations, the user signs a message with their private key, and the backend verifies the signature using `ethers.verifyMessage()`.

### Q5: What is the difference between on-chain and off-chain storage?
**A:** On-chain (blockchain): Immutable, transparent, expensive. We store votes here. Off-chain (MongoDB): Mutable, fast, cheap. We store metadata (election names, descriptions) here. This hybrid approach balances security with performance.

### Q6: What is Hardhat?
**A:** Hardhat is a development framework for Ethereum. It provides a local blockchain for testing, compiles Solidity contracts, runs unit tests, and deploys contracts to networks. It's the industry standard for smart contract development.

### Q7: How does ethers.js connect the frontend to the blockchain?
**A:** ethers.js creates a `BrowserProvider` from MetaMask, gets a `Signer` (the user's wallet), and instantiates a `Contract` object with the ABI and address. The frontend calls contract functions through this object, which MetaMask signs and broadcasts.

### Q8: What are gas fees?
**A:** Gas is the computational cost of executing operations on Ethereum. Each transaction (like casting a vote) costs gas, paid in ETH. On our local Hardhat network, gas is free. On testnets/mainnet, users pay real gas fees.

### Q9: What is the EVM?
**A:** The Ethereum Virtual Machine (EVM) is the runtime environment for smart contracts. It executes bytecode compiled from Solidity. Every Ethereum node runs the EVM, ensuring all nodes reach the same state.

### Q10: How can this system be scaled?
**A:** Layer-2 solutions (Polygon, Optimism) reduce gas fees by processing transactions off the main chain. Other options include sidechains, state channels, and zk-rollups that batch many transactions into one on-chain proof.

### Q11: What is the role of MongoDB in this project?
**A:** MongoDB stores election metadata (names, descriptions, timestamps) for fast frontend queries. It does NOT store votes. This hybrid architecture lets us have rich election details without paying blockchain storage costs for non-critical data.

### Q12: How are results generated?
**A:** The `getResults()` function reads all candidates for an election from the blockchain and returns their vote counts. Since all votes are stored on-chain, results are always accurate and publicly verifiable by anyone.

### Q13: What security vulnerabilities should you be aware of?
**A:** Reentrancy attacks (mitigated by checks-effects-interactions pattern), integer overflow (Solidity 0.8+ has built-in protection), access control (onlyOwner modifier), and front-running (miners could theoretically reorder transactions).

### Q14: What is the difference between `view` and non-view functions?
**A:** `view` functions only read blockchain state — they're free and don't require a transaction. Non-view functions modify state (like `vote()`) — they require a transaction, gas fees, and must be signed by the user's wallet.

### Q15: What are events in Solidity?
**A:** Events are logs emitted by smart contracts during execution. They're stored in transaction receipts and can be listened to by frontends. We emit `VoteCast`, `ElectionCreated`, and `CandidateAdded` events for real-time UI updates.

---

## ✅ Advantages

- **Immutable** — Votes cannot be altered after recording
- **Transparent** — Anyone can verify results on the blockchain
- **Decentralized** — No single point of failure or control
- **Automated** — Smart contracts count votes automatically
- **Secure** — Cryptographic wallet authentication

## ⚠️ Limitations

- **Blockchain complexity** — Users need MetaMask & crypto knowledge
- **Gas fees** — Transactions cost ETH on mainnet
- **Scalability** — Ethereum processes ~15 transactions/second
- **Voter privacy** — Wallet addresses are pseudonymous, not fully anonymous

## 🚀 Future Scope

- **Biometric integration** — Link Aadhaar/fingerprint to wallet
- **Layer-2 scaling** — Deploy on Polygon for cheaper transactions
- **Mobile app** — React Native version
- **AI fraud detection** — Detect suspicious voting patterns
- **Zero-knowledge proofs** — Full voter privacy with ZKPs

---

## 🌍 Applications

- Student body elections
- Corporate board voting
- DAO governance
- Local government polls
- Online surveys & polls

---

## 📄 License

This project is developed as a B.Tech Final Year Project for academic purposes.
