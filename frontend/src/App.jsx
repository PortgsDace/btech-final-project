import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import WalletConnect from "./components/WalletConnect.jsx";
import ElectionList from "./components/ElectionList.jsx";
import VotingBooth from "./components/VotingBooth.jsx";
import Results from "./components/Results.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import Registration from "./components/Registration.jsx";
import { useWeb3 } from "./context/Web3Context.jsx";

function App() {
  const { account, owner, isWhitelisted } = useWeb3();

  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<WalletConnect />} />
            <Route path="/results/:id" element={<Results />} />
            <Route path="/register" element={<Registration />} />
            
            {/* Protected Routes */}
            <Route 
              path="/elections" 
              element={
                account && !isWhitelisted && account !== owner 
                  ? <Registration /> 
                  : <ElectionList />
              } 
            />
            <Route 
              path="/vote/:id" 
              element={
                account && !isWhitelisted && account !== owner 
                  ? <Registration /> 
                  : <VotingBooth />
              } 
            />
            {account && owner && account === owner && (
              <Route path="/admin" element={<AdminPanel />} />
            )}
            <Route path="*" element={<div className="empty-state"><h3>404 - Not Found</h3><p>Page not found or access denied.</p></div>} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="footer-content">
            <p>
              🔗 Vote Setu : Bridging Every Voice — Powered by Blockchain
            </p>
            <p className="footer-sub">
              Transparent • Immutable • Decentralized
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
