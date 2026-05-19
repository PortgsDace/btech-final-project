import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { formatAddress } from "../utils/contract.js";

export default function Navbar() {
  const { account, connectWallet, disconnectWallet, isConnecting, owner } = useWeb3();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" 
          alt="Emblem of India" 
          style={{ height: "40px", marginRight: "10px", filter: "var(--logo-filter)" }} 
        />
        <span className="navbar-title">Vote Setu : Bridging Every Voice</span>
      </Link>

      <ul className="navbar-links">
        <li><Link to="/" className={isActive("/")}>Home</Link></li>
        <li><Link to="/elections" className={isActive("/elections")}>Elections</Link></li>
        {account && owner && account === owner && (
          <li><Link to="/admin" className={isActive("/admin")}>Admin</Link></li>
        )}
        <li>
          {account ? (
            <div className="wallet-badge" onClick={disconnectWallet} style={{ cursor: "pointer" }} title="Click to disconnect">
              <span className="wallet-dot"></span>
              {formatAddress(account)}
            </div>
          ) : (
            <button className="btn btn-primary" onClick={connectWallet} disabled={isConnecting} id="nav-connect-btn">
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </li>
        <li>
          <button 
            className="theme-toggle" 
            onClick={toggleTheme} 
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </li>
      </ul>
    </nav>
  );
}
