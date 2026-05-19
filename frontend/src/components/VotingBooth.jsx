import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";

export default function VotingBooth() {
  const { id } = useParams();
  const { contract, account } = useWeb3();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [txStatus, setTxStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (contract && account) fetchData(); }, [contract, account, id]);

  async function fetchData() {
    try {
      const e = await contract.getElection(parseInt(id));
      setElection({ id: Number(e.id), name: e.name, description: e.description, startTime: Number(e.startTime), endTime: Number(e.endTime), candidateIds: e.candidateIds.map(Number) });

      const candidateList = [];
      for (const cId of e.candidateIds) {
        const c = await contract.getCandidate(Number(cId));
        candidateList.push({ id: Number(c.id), name: c.name, party: c.party, voteCount: Number(c.voteCount) });
      }
      setCandidates(candidateList);

      const voted = await contract.hasVotedCheck(parseInt(id), account);
      setHasVoted(voted);
    } catch (err) {
      setError("Failed to load election data: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function castVote() {
    if (!selectedCandidate) return;
    setVoting(true);
    setTxStatus("Submitting transaction...");
    setError("");
    try {
      const tx = await contract.vote(parseInt(id), selectedCandidate);
      setTxStatus("Waiting for confirmation...");
      await tx.wait();
      setTxStatus("Vote recorded on blockchain! ✅");
      setHasVoted(true);
      await fetchData();
    } catch (err) {
      const msg = err.reason || err.message || "Transaction failed";
      setError(msg);
      setTxStatus("");
    } finally {
      setVoting(false);
    }
  }

  if (!account) return <div className="empty-state fade-in"><div className="empty-state-icon">🔗</div><h3>Connect Your Wallet</h3><p>Please connect your MetaMask wallet to vote.</p></div>;
  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading voting booth...</p></div>;
  if (error && !election) return <div className="alert alert-error">⚠️ {error}</div>;

  return (
    <div className="fade-in">
      <Link to="/elections" className="back-link">← Back to Elections</Link>

      <div className="voting-booth-header">
        <h2>{election?.name}</h2>
        <p style={{ color: "var(--text-secondary)" }}>{election?.description}</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {txStatus && <div className="alert alert-info">🔗 {txStatus}</div>}

      {hasVoted && (
        <div className="alert alert-success" style={{ justifyContent: "center" }}>
          ✅ You have already voted in this election.
          <Link to={`/results/${id}`} style={{ color: "var(--success)", marginLeft: "1rem", fontWeight: 600 }}>View Results →</Link>
        </div>
      )}

      <div className="candidate-grid">
        {candidates.map((c) => (
          <div
            key={c.id}
            className={`glass-card candidate-card ${selectedCandidate === c.id ? "selected" : ""} ${hasVoted ? "voted" : ""}`}
            onClick={() => !hasVoted && !voting && setSelectedCandidate(c.id)}
            style={{ cursor: hasVoted ? "default" : "pointer" }}
            id={`candidate-${c.id}`}
          >
            <div className={`candidate-avatar ${c.name === "NOTA" ? "nota-avatar" : ""}`}>
              {c.name === "NOTA" ? "🚫" : c.name.charAt(0)}
            </div>
            <h3>{c.name}</h3>
            <p className="candidate-party">{c.party}</p>
            {hasVoted && <p className="vote-count-display">📊 {c.voteCount} votes</p>}
          </div>
        ))}
      </div>

      {!hasVoted && (
        <div style={{ textAlign: "center", marginTop: "1rem" }}>
          <button className="btn btn-primary btn-lg" onClick={castVote} disabled={!selectedCandidate || voting} id="cast-vote-btn">
            {voting ? "⏳ Processing..." : "🗳️ Cast Your Vote"}
          </button>
        </div>
      )}
    </div>
  );
}
