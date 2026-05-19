import React, { useState, useEffect } from "react";
import { useWeb3 } from "../context/Web3Context.jsx";

const API_URL = "http://localhost:5000/api";

export default function Registration() {
  const { account, owner, isWhitelisted } = useWeb3();
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [status, setStatus] = useState(null); // 'pending', 'rejected', 'none'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (account) fetchStatus();
  }, [account]);

  async function fetchStatus() {
    try {
      const res = await fetch(`${API_URL}/voters/status/${account}`);
      if (res.ok) {
        const data = await res.json();
        setStatus(data.status);
      } else {
        setStatus("none");
      }
    } catch (err) {
      console.error("Error fetching status:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/voters/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, walletAddress: account }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Registration request submitted! Please wait for admin approval.");
        setStatus("pending");
      } else {
        setMessage(data.error || "Failed to register");
      }
    } catch (err) {
      setMessage("Error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!account) return <div className="empty-state"><h3>Connect Wallet</h3><p>Please connect your wallet to register.</p></div>;
  if (isWhitelisted || account === owner) return <div className="empty-state"><h3>Already Authorized</h3><p>You are already authorized to vote.</p></div>;
  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Checking registration status...</p></div>;

  if (status === "pending") {
    return (
      <div className="glass-card fade-in" style={{ maxWidth: "500px", margin: "2rem auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⏳</div>
        <h3>Approval Pending</h3>
        <p>Your registration request for <strong>{account.slice(0, 6)}...{account.slice(-4)}</strong> has been received.</p>
        <p style={{ color: "var(--text-secondary)", marginTop: "1rem" }}>The administrator will review and authorize your wallet soon.</p>
        <button className="btn btn-secondary" onClick={fetchStatus} style={{ marginTop: "1.5rem" }}>Refresh Status</button>
      </div>
    );
  }

  if (status === "approved") {
    return (
      <div className="glass-card fade-in" style={{ maxWidth: "500px", margin: "2rem auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
        <h3>Registration Approved!</h3>
        <p>Your wallet has been authorized on our database.</p>
        <p style={{ color: "var(--text-secondary)", marginTop: "1rem" }}>Click below to sync with the blockchain and enter the election.</p>
        
        <div style={{ marginTop: "2rem", display: "flex", flexDirection: "column", gap: "10px" }}>
          <button 
            className="btn btn-primary" 
            onClick={async () => {
              setSubmitting(true);
              const ok = await refreshWhitelisted();
              if (ok) window.location.href = "/elections";
              else setMessage("Blockchain still syncing... please wait a moment.");
              setSubmitting(false);
            }}
            disabled={submitting}
            style={{ width: "100%" }}
          >
            {submitting ? "Syncing..." : "Sync & Enter Election"}
          </button>
          <button className="btn btn-secondary" onClick={fetchStatus} style={{ width: "100%" }}>Refresh Profile</button>
        </div>
        {message && <p style={{ marginTop: "1rem", color: "var(--warning)", fontSize: "0.85rem" }}>{message}</p>}
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="glass-card fade-in" style={{ maxWidth: "500px", margin: "2rem auto", textAlign: "center", borderColor: "var(--danger)" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>❌</div>
        <h3>Request Rejected</h3>
        <p>Your registration was not approved. Please contact the administrator for more details.</p>
      </div>
    );
  }

  return (
    <div className="glass-card fade-in" style={{ maxWidth: "500px", margin: "2rem auto" }}>
      <div className="section-header">
        <h2>Voter Registration</h2>
        <p>Complete your profile to get authorized for voting on the blockchain.</p>
      </div>

      {message && <div className={`alert ${message.includes("Error") || message.includes("Failed") ? "alert-error" : "alert-success"}`}>{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input 
            className="form-input" 
            placeholder="Enter your legal name" 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input 
            className="form-input" 
            type="email" 
            placeholder="Enter your email" 
            value={formData.email} 
            onChange={e => setFormData({ ...formData, email: e.target.value })} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Wallet Address</label>
          <input className="form-input" value={account} disabled style={{ opacity: 0.7 }} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: "100%" }}>
          {submitting ? "Submitting..." : "Request Authorization"}
        </button>
      </form>
    </div>
  );
}
