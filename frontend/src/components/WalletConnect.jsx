import React from "react";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";

import eciLogo from "../assets/eci_logo.png";

export default function WalletConnect() {
  const { account, connectWallet, isConnecting, error } = useWeb3();
  const navigate = useNavigate();

  return (
    <section className="hero">
      <div className="marquee-container">
        <span className="marquee-text">मेरा भारत महान</span>
      </div>
      <div className="hero-content fade-in">
        <h1>
          Revolutionising Democracy with{" "}
          <span className="gradient-text">Blockchain Voting</span>
        </h1>
        <p>
          A secure, transparent, and tamper-proof decentralized voting system.
          Connect your wallet to participate in elections that no one can manipulate.
        </p>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {!account ? (
          <button
            className="btn btn-primary btn-lg"
            onClick={connectWallet}
            disabled={isConnecting}
            id="hero-connect-btn"
          >
            {isConnecting ? (
              <>⏳ Connecting to MetaMask...</>
            ) : (
              <>🦊 Connect MetaMask Wallet</>
            )}
          </button>
        ) : (
          <div>
            <div className="alert alert-success" style={{ justifyContent: "center" }}>
              ✅ Wallet Connected Successfully
            </div>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate("/elections")}
              id="view-elections-btn"
            >
              🗳️ View Elections
            </button>
          </div>
        )}

        <div className="hero-features">
          <div className="hero-feature">
            <span className="hero-feature-icon">🔒</span>
            <span className="hero-feature-label">Tamper-Proof</span>
          </div>
          <div className="hero-feature">
            <span className="hero-feature-icon">👁️</span>
            <span className="hero-feature-label">Transparent</span>
          </div>
          <div className="hero-feature">
            <span className="hero-feature-icon">🌐</span>
            <span className="hero-feature-label">Decentralized</span>
          </div>
          <div className="hero-feature">
            <span className="hero-feature-icon">⚡</span>
            <span className="hero-feature-label">Automated</span>
          </div>
        </div>

        <div className="eci-reference-section fade-in" style={{ marginTop: '3rem', width: '100%', maxWidth: '600px', marginInline: 'auto' }}>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', cursor: 'pointer', transition: 'transform 0.3s ease', border: '1px solid rgba(255,215,0,0.3)' }} onClick={() => window.open('https://results.eci.gov.in/ResultAcGenMay2026/index.htm', '_blank')}>
            <img src={eciLogo} alt="ECI" style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover', border: '2px solid rgba(255,215,0,0.5)' }} />
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>Official Reference</span>
              <h3 style={{ margin: '5px 0', fontSize: '1.2rem', color: 'var(--text-primary)' }}>Election Commission of India</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Check real-time assembly election results directly from the official government portal.</p>
            </div>
            <div style={{ marginLeft: 'auto', fontSize: '1.5rem', color: 'var(--accent)' }}>↗</div>
          </div>
        </div>
      </div>
    </section>
  );
}
