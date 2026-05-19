import React, { useState, useEffect } from "react";
import { useWeb3 } from "../context/Web3Context.jsx";
import adminIcon from "../assets/admin-icon.svg";

const API_URL = "http://127.0.0.1:5000/api";

const Icons = {
  Election: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
  ),
  List: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
  ),
  UserPlus: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
  ),
  Plus: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
  ),
  Loader: () => (
    <svg className="spinner-small" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/></svg>
  ),
  Lock: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem', color: 'var(--accent)' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
  ),
  Alert: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  ),
  Check: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><polyline points="20 6 9 17 4 12"/></svg>
  )
};

export default function AdminPanel() {
  const { contract, account, owner } = useWeb3();
  const [electionForm, setElectionForm] = useState({ name: "", description: "", startTime: "", endTime: "" });
  const [candidateForm, setCandidateForm] = useState({ electionId: "", name: "", party: "" });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [processing, setProcessing] = useState(false);
  const [elections, setElections] = useState([]);
  const [pendingVoters, setPendingVoters] = useState([]);
  const [approvedVoters, setApprovedVoters] = useState([]);
  const [activeTab, setActiveTab] = useState("elections");
  const [voterSubTab, setVoterSubTab] = useState("pending");

  useEffect(() => {
    fetchElections();
    fetchVoters();
  }, [contract]);

  async function fetchElections() {
    if (!contract) return;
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
          status: Number(status),
        });
      }
      setElections(list.reverse()); // Show newest first
    } catch (err) {
      console.error("Error fetching elections:", err);
    }
  }

  function getStatusLabel(s) {
    if (s === 0) return { text: "Upcoming", className: "status-upcoming" };
    if (s === 1) return { text: "Active", className: "status-active" };
    return { text: "Ended", className: "status-ended" };
  }

  function showMsg(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  }

  async function createElection(e) {
    e.preventDefault();
    if (!contract) return showMsg("error", "Connect wallet and deploy contract first");
    setProcessing(true);
    try {
      const start = Math.floor(new Date(electionForm.startTime).getTime() / 1000);
      const end = Math.floor(new Date(electionForm.endTime).getTime() / 1000);
      const tx = await contract.createElection(electionForm.name, electionForm.description, start, end);
      const receipt = await tx.wait();
      const event = receipt.logs.find(l => {
        try { return contract.interface.parseLog(l)?.name === "ElectionCreated"; } catch { return false; }
      });
      const electionId = event ? Number(contract.interface.parseLog(event).args[0]) : null;

      // Save metadata to backend
      try {
        await fetch(`${API_URL}/elections`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: electionForm.name, description: electionForm.description, startTime: start, endTime: end, contractElectionId: electionId }),
        });
      } catch { /* backend optional */ }

      showMsg("success", `Election created! ID: ${electionId}`);
      setElectionForm({ name: "", description: "", startTime: "", endTime: "" });
      fetchElections(); // Refresh list
    } catch (err) {
      showMsg("error", err.reason || err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function addCandidate(e) {
    e.preventDefault();
    if (!contract) return showMsg("error", "Connect wallet and deploy contract first");
    setProcessing(true);
    try {
      const eid = parseInt(candidateForm.electionId);
      const tx = await contract.addCandidate(eid, candidateForm.name, candidateForm.party || "Independent");
      await tx.wait();
      showMsg("success", `Candidate "${candidateForm.name}" added!`);
      setCandidateForm({ electionId: candidateForm.electionId, name: "", party: "" });
    } catch (err) {
      showMsg("error", err.reason || err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function fetchVoters() {
    try {
      const pRes = await fetch(`${API_URL}/voters/pending`);
      if (pRes.ok) {
        const pData = await pRes.json();
        setPendingVoters(pData);
      }

      const aRes = await fetch(`${API_URL}/voters/approved`);
      if (aRes.ok) {
        const aData = await aRes.json();
        setApprovedVoters(aData);
      }
    } catch (err) {
      console.error("Error fetching voters:", err);
    }
  }

  async function approveVoter(id, walletAddress) {
    if (!contract) return showMsg("error", "Connect wallet first");
    setProcessing(true);
    try {
      const tx = await contract.authorizeVoter(walletAddress);
      await tx.wait();
      await fetch(`${API_URL}/voters/approve/${id}`, { method: "PUT" });
      showMsg("success", "Voter authorized successfully!");
      fetchVoters();
    } catch (err) {
      showMsg("error", err.reason || err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function revokeVoter(id, walletAddress) {
    if (!contract) return showMsg("error", "Connect wallet first");
    if (!window.confirm("Are you sure you want to DISAPPROVE this voter? This will block them on blockchain and delete their data.")) return;
    
    setProcessing(true);
    try {
      // 1. De-authorize on Blockchain
      const tx = await contract.deauthorizeVoter(walletAddress);
      await tx.wait();

      // 2. Delete from Database
      const res = await fetch(`${API_URL}/admin/revoke-voter/${id}`, { method: "DELETE" });
      const contentType = res.headers.get("content-type");
      
      if (res.ok && contentType && contentType.indexOf("application/json") !== -1) {
        const data = await res.json();
        showMsg("success", "Voter disapproved and removed successfully.");
        fetchVoters();
      } else {
        const text = await res.text();
        console.error("Server Error:", text);
        showMsg("error", "Server Error: " + res.status + " " + res.statusText);
      }
    } catch (err) {
      showMsg("error", err.reason || err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function rejectVoter(id) {
    setProcessing(true);
    try {
      await fetch(`${API_URL}/voters/reject/${id}`, { method: "PUT" });
      showMsg("success", "Voter request rejected.");
      fetchVoters();
    } catch (err) {
      showMsg("error", err.message);
    } finally {
      setProcessing(false);
    }
  }

  if (!account || !owner || account.toLowerCase() !== owner.toLowerCase()) {
    return (
      <div className="empty-state fade-in">
        <Icons.Lock />
        <h3>Access Denied</h3>
        <p>This panel is restricted to the contract owner only.</p>
      </div>
    );
  }

  return (
    <div className="admin-container fade-in">
      <div className="section-header">
        <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <img src={adminIcon} alt="Admin Shield" style={{ height: "40px" }} />
          Admin Panel
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
          Create elections and add candidates (Contract Owner: {owner?.slice(0, 6)}...{owner?.slice(-4)})
        </p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ display: 'flex', alignItems: 'center' }}>
          {message.type === "success" ? <Icons.Check /> : <Icons.Alert />}
          {message.text}
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-glass)' }}>
        <button 
          onClick={() => setActiveTab("elections")} 
          style={{ padding: '0.75rem 1.5rem', background: 'none', border: 'none', color: activeTab === 'elections' ? 'var(--accent)' : 'var(--text-secondary)', borderBottom: activeTab === 'elections' ? '2px solid var(--accent)' : 'none', cursor: 'pointer', fontWeight: '600' }}
        >
          Elections & Candidates
        </button>
        <button 
          onClick={() => { setActiveTab("voters"); fetchVoters(); }} 
          style={{ padding: '0.75rem 1.5rem', background: 'none', border: 'none', color: activeTab === 'voters' ? 'var(--accent)' : 'var(--text-secondary)', borderBottom: activeTab === 'voters' ? '2px solid var(--accent)' : 'none', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          Voter Requests {pendingVoters.length > 0 && <span style={{ background: 'var(--danger)', color: 'white', borderRadius: '50%', width: '20px', height: '20px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{pendingVoters.length}</span>}
        </button>
      </div>

      {activeTab === "elections" ? (
        <>
          <div className="admin-section glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center' }}><Icons.Election /> Create New Election</h3>
            <form onSubmit={createElection}>
              <div className="form-group">
                <label>Election Name</label>
                <input className="form-input" placeholder="e.g. Student Council 2025" value={electionForm.name} onChange={e => setElectionForm({ ...electionForm, name: e.target.value })} required id="election-name-input" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-textarea" placeholder="Brief description of the election" value={electionForm.description} onChange={e => setElectionForm({ ...electionForm, description: e.target.value })} id="election-desc-input" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Time</label>
                  <input className="form-input" type="datetime-local" value={electionForm.startTime} onChange={e => setElectionForm({ ...electionForm, startTime: e.target.value })} required id="election-start-input" />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input className="form-input" type="datetime-local" value={electionForm.endTime} onChange={e => setElectionForm({ ...electionForm, endTime: e.target.value })} required id="election-end-input" />
                </div>
              </div>
              <button className="btn btn-primary" type="submit" disabled={processing} id="create-election-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {processing ? <><Icons.Loader /> Processing...</> : <><Icons.Plus /> Create Election</>}
              </button>
            </form>
          </div>

          <div className="admin-section glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center' }}><Icons.List /> Election List</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", marginBottom: "15px" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
                    <th style={{ padding: "10px" }}>ID</th>
                    <th style={{ padding: "10px" }}>Name</th>
                    <th style={{ padding: "10px" }}>Status</th>
                    <th style={{ padding: "10px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {elections.map(e => {
                    const status = getStatusLabel(e.status);
                    return (
                      <tr key={e.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                        <td style={{ padding: "10px" }}>{e.id}</td>
                        <td style={{ padding: "10px" }}>{e.name}</td>
                        <td style={{ padding: "10px" }}><span className={`status-badge ${status.className}`} style={{ padding: "4px 8px", fontSize: "0.8em" }}>{status.text}</span></td>
                        <td style={{ padding: "10px" }}>
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: "5px 10px", fontSize: "0.85em" }}
                            onClick={(ev) => {
                              ev.preventDefault();
                              setCandidateForm(prev => ({ ...prev, electionId: e.id }));
                              setTimeout(() => {
                                const input = document.getElementById("candidate-name-input");
                                input?.focus();
                                input?.scrollIntoView({ behavior: "smooth", block: "center" });
                              }, 100);
                            }}
                          >
                            Add Candidate
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {elections.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ padding: "10px", textAlign: "center" }}>No elections found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-section glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center' }}><Icons.UserPlus /> Add Candidate</h3>
            <form onSubmit={addCandidate}>
              <div className="form-group">
                <label>Election ID (from blockchain)</label>
                <input className="form-input" type="number" min="1" placeholder="e.g. 1" value={candidateForm.electionId} onChange={e => setCandidateForm({ ...candidateForm, electionId: e.target.value })} required id="candidate-election-input" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Candidate Name</label>
                  <input className="form-input" placeholder="e.g. Alice Johnson" value={candidateForm.name} onChange={e => setCandidateForm({ ...candidateForm, name: e.target.value })} required id="candidate-name-input" />
                </div>
                <div className="form-group">
                  <label>Party / Affiliation</label>
                  <input className="form-input" placeholder="e.g. Progressive Party" value={candidateForm.party} onChange={e => setCandidateForm({ ...candidateForm, party: e.target.value })} id="candidate-party-input" />
                </div>
              </div>
              <button className="btn btn-success" type="submit" disabled={processing} id="add-candidate-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {processing ? <><Icons.Loader /> Processing...</> : <><Icons.UserPlus /> Add Candidate</>}
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="admin-section glass-card fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => { setVoterSubTab("pending"); fetchVoters(); }} 
                style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', color: voterSubTab === 'pending' ? 'var(--accent)' : 'var(--text-secondary)', borderBottom: voterSubTab === 'pending' ? '2px solid var(--accent)' : 'none', cursor: 'pointer', fontWeight: '600' }}
              >
                Pending ({pendingVoters.length})
              </button>
              <button 
                onClick={() => { setVoterSubTab("approved"); fetchVoters(); }} 
                style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', color: voterSubTab === 'approved' ? 'var(--accent)' : 'var(--text-secondary)', borderBottom: voterSubTab === 'approved' ? '2px solid var(--accent)' : 'none', cursor: 'pointer', fontWeight: '600' }}
              >
                Approved ({approvedVoters.length})
              </button>
            </div>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '4px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}
              onClick={fetchVoters}
              disabled={processing}
            >
              🔄 Sync List
            </button>
          </div>

          {voterSubTab === "pending" ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
                    <th style={{ padding: "12px" }}>Name</th>
                    <th style={{ padding: "12px" }}>Email</th>
                    <th style={{ padding: "12px" }}>Wallet Address</th>
                    <th style={{ padding: "12px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingVoters.map(v => (
                    <tr key={v._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                      <td style={{ padding: "12px" }}>{v.name}</td>
                      <td style={{ padding: "12px" }}>{v.email}</td>
                      <td style={{ padding: "12px", fontSize: "0.85em", color: "var(--accent-light)" }}>{v.walletAddress}</td>
                      <td style={{ padding: "12px", display: 'flex', gap: '8px' }}>
                        <button className="btn btn-success" style={{ padding: "5px 12px", fontSize: "0.85em" }} onClick={() => approveVoter(v._id, v.walletAddress)} disabled={processing}>Approve</button>
                        <button className="btn btn-danger" style={{ padding: "5px 12px", fontSize: "0.85em", background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' }} onClick={() => rejectVoter(v._id)} disabled={processing}>Reject</button>
                      </td>
                    </tr>
                  ))}
                  {pendingVoters.length === 0 && (
                    <tr><td colSpan="4" style={{ padding: "20px", textAlign: "center", color: 'var(--text-secondary)' }}>No pending authorization requests.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
                    <th style={{ padding: "10px 5px" }}>Name</th>
                    <th style={{ padding: "10px 5px" }}>Email</th>
                    <th style={{ padding: "10px 5px" }}>Wallet</th>
                    <th style={{ padding: "10px 5px" }}>Date</th>
                    <th style={{ padding: "10px 5px", textAlign: "center" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedVoters.map(v => (
                    <tr key={v._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                      <td style={{ padding: "8px 5px" }}><strong>{v.name}</strong></td>
                      <td style={{ padding: "8px 5px", fontSize: '0.8rem' }}>{v.email}</td>
                      <td style={{ padding: "8px 5px", fontSize: "0.75em", color: "var(--success)" }}>{v.walletAddress.slice(0,6)}...{v.walletAddress.slice(-4)}</td>
                      <td style={{ padding: "8px 5px", color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{v.approvalDate ? new Date(v.approvalDate).toLocaleDateString() : 'N/A'}</td>
                      <td style={{ padding: "8px 5px", textAlign: "center" }}>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: "4px 8px", fontSize: "0.7rem", minWidth: '80px' }}
                          onClick={() => revokeVoter(v._id, v.walletAddress)}
                          disabled={processing}
                        >
                          {processing ? "..." : "Revoke"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {approvedVoters.length === 0 && (
                    <tr><td colSpan="4" style={{ padding: "20px", textAlign: "center", color: 'var(--text-secondary)' }}>No approved voters yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
