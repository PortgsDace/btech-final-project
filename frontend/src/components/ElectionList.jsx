import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { formatTimestamp } from "../utils/contract.js";

function CountdownTimer({ targetTime, label }) {
  const [timeLeft, setTimeLeft] = useState(targetTime - Math.floor(Date.now() / 1000));

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = targetTime - Math.floor(Date.now() / 1000);
      setTimeLeft(diff);
      if (diff <= 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [targetTime]);

  if (timeLeft <= 0) return null;

  const days = Math.floor(timeLeft / 86400);
  const hours = Math.floor((timeLeft % 86400) / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="countdown-container" style={{ 
      marginTop: '10px', 
      padding: '8px', 
      background: 'rgba(99, 102, 241, 0.1)', 
      borderRadius: '8px',
      border: '1px solid rgba(99, 102, 241, 0.2)',
      fontSize: '0.85rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{label}:</span>
      <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 'bold', fontSize: '1rem' }}>
        {days > 0 && `${days}d `}
        {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}

export default function ElectionList() {
  const { contract, account } = useWeb3();
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedElection, setSelectedElection] = useState(null);
  const [candidateList, setCandidateList] = useState([]);
  const [fetchingCandidates, setFetchingCandidates] = useState(false);

  useEffect(() => {
    fetchElections();
  }, [contract]);

  async function fetchElections() {
    if (!contract) { setLoading(false); return; }
    try {
      const count = await contract.getElectionCount();
      const n = Number(count);
      const list = [];
      for (let i = 1; i <= n; i++) {
        const e = await contract.getElection(i);
        const status = await contract.getElectionStatus(i);
        list.push({
          id: Number(e.id),
          name: e.name,
          description: e.description,
          startTime: Number(e.startTime),
          endTime: Number(e.endTime),
          candidateCount: e.candidateIds.length,
          status: Number(status),
        });
      }
      setElections(list);
    } catch (err) {
      console.error("Error fetching elections:", err);
    } finally {
      setLoading(false);
    }
  }

  async function viewCandidates(e, electionId) {
    e.stopPropagation();
    setSelectedElection(elections.find(el => el.id === electionId));
    setFetchingCandidates(true);
    setCandidateList([]);
    try {
      const eData = await contract.getElection(electionId);
      const ids = eData.candidateIds;
      
      const list = [];
      for (const cid of ids) {
        const c = await contract.getCandidate(Number(cid));
        const name = c[1];
        const party = c[2];
        if (name !== "NOTA") {
          list.push({ id: Number(c[0]), name: name, party: party });
        }
      }
      setCandidateList(list);
    } catch (err) {
      console.error("Error fetching candidates:", err);
    } finally {
      setFetchingCandidates(false);
    }
  }

  function getStatusLabel(s) {
    if (s === 0) return { text: "Upcoming", className: "status-upcoming" };
    if (s === 1) return { text: "Active", className: "status-active" };
    return { text: "Ended", className: "status-ended" };
  }

  if (!account) {
    return (
      <div className="empty-state fade-in">
        <div className="empty-state-icon">🔗</div>
        <h3 style={{ color: 'var(--text-primary)' }}>Connect Your Wallet</h3>
        <p style={{ color: 'var(--text-secondary)' }}>Please connect your MetaMask wallet to view elections.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div><p>Loading elections...</p></div>;
  }

  if (elections.length === 0) {
    return (
      <div className="empty-state fade-in">
        <div className="empty-state-icon">🗳️</div>
        <h3>No Elections Found</h3>
        <p>No elections have been created yet. Check back later or create one from the Admin panel.</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="section-header">
        <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" 
            alt="Emblem of India" 
            style={{ height: "35px", filter: "var(--logo-filter)" }} 
          />
          Elections
        </h2>
        <p>Select an election to cast your vote or view results</p>
      </div>
      
      <div className="election-grid">
        {elections.map((e) => {
          const status = getStatusLabel(e.status);
          return (
            <div
              key={e.id}
              className="glass-card election-card"
              onClick={() => navigate(e.status === 2 ? `/results/${e.id}` : `/vote/${e.id}`)}
              id={`election-card-${e.id}`}
            >
              <div className="election-card-header">
                <h3>{e.name}</h3>
                <span className={`status-badge ${status.className}`}>{status.text}</span>
              </div>
              <p>{e.description || "No description provided"}</p>
              
              {e.status === 0 && <CountdownTimer targetTime={e.startTime} label="Starts in" />}
              {e.status === 1 && <CountdownTimer targetTime={e.endTime} label="Ends in" />}
              
              <div className="election-meta" style={{ marginTop: '1rem' }}>
                <span>👥 {e.candidateCount} candidates</span>
                <span>🕐 {formatTimestamp(e.startTime)}</span>
              </div>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', marginTop: '1rem', fontSize: '0.85rem' }}
                onClick={(ev) => viewCandidates(ev, e.id)}
              >
                View Candidates
              </button>
            </div>
          );
        })}
      </div>

      {/* Candidate Drawer */}
      {selectedElection && (
        <div className="drawer-overlay" onClick={() => setSelectedElection(null)}>
          <div className="drawer-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0 }}>Candidates</h2>
              <button className="btn btn-secondary" style={{ padding: '5px 10px' }} onClick={() => setSelectedElection(null)}>✕ Close</button>
            </div>
            
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ color: 'var(--accent)', marginBottom: '0.5rem' }}>{selectedElection.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{selectedElection.description}</p>
            </div>

            {fetchingCandidates ? (
              <div className="loading-container"><div className="spinner"></div></div>
            ) : (
              <div className="candidate-list">
                {candidateList.map(c => (
                  <div key={c.id} className="candidate-item fade-in">
                    <div className="candidate-item-avatar">
                      {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="candidate-item-info">
                      <h4>{c.name}</h4>
                      <p>{c.party}</p>
                    </div>
                  </div>
                ))}
                {candidateList.length === 0 && <p>No candidates registered yet.</p>}
              </div>
            )}
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '2rem' }}
              onClick={() => {
                const e = selectedElection;
                setSelectedElection(null);
                navigate(e.status === 2 ? `/results/${e.id}` : `/vote/${e.id}`);
              }}
            >
              {selectedElection.status === 2 ? "View Results" : "Go to Voting Booth"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
