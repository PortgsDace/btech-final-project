import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context.jsx";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Results() {
  const { id } = useParams();
  const { contract, account } = useWeb3();
  const [election, setElection] = useState(null);
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { if (contract) fetchResults(); }, [contract, id]);

  async function fetchResults() {
    try {
      const e = await contract.getElection(parseInt(id));
      setElection({ name: e.name, description: e.description });

      const r = await contract.getResults(parseInt(id));
      const list = [];
      let total = 0;
      for (let i = 0; i < r.ids.length; i++) {
        const votes = Number(r.voteCounts[i]);
        list.push({ id: Number(r.ids[i]), name: r.names[i], party: r.parties[i], votes });
        total += votes;
      }
      list.sort((a, b) => b.votes - a.votes);
      setResults(list);
      setTotalVotes(total);
    } catch (err) {
      setError("Failed to load results: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!account) return <div className="empty-state fade-in"><div className="empty-state-icon">🔗</div><h3>Connect Your Wallet</h3><p>Connect your wallet to view results.</p></div>;
  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading results...</p></div>;
  if (error) return <div className="alert alert-error">⚠️ {error}</div>;

  const winner = results.length > 0 && totalVotes > 0 ? results[0] : null;

  // Chart Data Configuration
  const chartColors = [
    'rgba(99, 102, 241, 0.8)',  // Indigo
    'rgba(16, 185, 129, 0.8)',  // Emerald
    'rgba(245, 158, 11, 0.8)',  // Amber
    'rgba(239, 68, 68, 0.8)',   // Rose
    'rgba(6, 182, 212, 0.8)',   // Cyan
    'rgba(139, 92, 246, 0.8)',  // Violet
  ];

  const chartBorderColors = chartColors.map(c => c.replace('0.8', '1'));

  const barData = {
    labels: results.map(r => r.name),
    datasets: [
      {
        label: 'Votes',
        data: results.map(r => r.votes),
        backgroundColor: chartColors,
        borderColor: chartBorderColors,
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: results.map(r => r.name),
    datasets: [
      {
        data: results.map(r => r.votes),
        backgroundColor: chartColors,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 2,
        hoverOffset: 20,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13 },
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: 'rgba(148, 163, 184, 0.8)', font: { size: 11 } },
        grid: { color: 'rgba(148, 163, 184, 0.1)' }
      },
      x: {
        ticks: { color: 'rgba(148, 163, 184, 0.8)', font: { size: 11 } },
        grid: { display: false }
      }
    }
  };

  return (
    <div className="results-container fade-in">
      <Link to="/elections" className="back-link">← Back to Elections</Link>

      <div className="section-header" style={{ textAlign: "center", marginBottom: '2rem' }}>
        <h2>📊 {election?.name} — Results</h2>
        <p>{election?.description}</p>
      </div>

      {winner && winner.votes > 0 && (
        <div className="winner-banner glass-card" style={{ border: '1px solid var(--success)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.1))' }}>
          <div className="trophy" style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏆</div>
          <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--success)', letterSpacing: '2px' }}>Election Winner</span>
          <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{winner.name}</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: '1.1rem' }}>{winner.party} — <strong>{winner.votes} votes</strong> ({totalVotes > 0 ? Math.round((winner.votes / totalVotes) * 100) : 0}%)</p>
        </div>
      )}

      {totalVotes > 0 ? (
        <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem', minHeight: '350px' }}>
            <h4 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Vote Distribution</h4>
            <div style={{ height: '250px' }}>
              <Bar data={barData} options={chartOptions} />
            </div>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', minHeight: '350px' }}>
            <h4 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Market Share</h4>
            <div style={{ height: '250px', display: 'flex', justifyContent: 'center' }}>
              <Doughnut data={doughnutData} options={{ ...chartOptions, scales: null, plugins: { ...chartOptions.plugins, legend: { display: true, position: 'bottom', labels: { color: 'rgba(148, 163, 184, 0.8)', usePointStyle: true, padding: 20 } } } }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem' }}>🗳️</div>
          <h3>No votes yet</h3>
          <p>The charts will appear here as soon as the first vote is cast.</p>
        </div>
      )}

      <div className="section-header" style={{ marginTop: '3rem', marginBottom: '1.5rem' }}>
        <h3>Detailed Breakdown</h3>
      </div>

      <div className="glass-card" style={{ padding: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
              <th style={{ padding: '1rem' }}>Candidate</th>
              <th style={{ padding: '1rem' }}>Party</th>
              <th style={{ padding: '1rem' }}>Votes</th>
              <th style={{ padding: '1rem' }}>Share</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => {
              const pct = totalVotes > 0 ? (r.votes / totalVotes) * 100 : 0;
              return (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem' }}><strong>{r.name}</strong></td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{r.party}</td>
                  <td style={{ padding: '1rem' }}>{r.votes}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ flex: 1, height: '8px', background: 'var(--bg-glass)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: chartColors[i % chartColors.length], borderRadius: '4px' }}></div>
                      </div>
                      <span style={{ fontSize: '0.85rem', minWidth: '45px' }}>{pct.toFixed(1)}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="result-total glass-card" style={{ marginTop: '2rem', textAlign: 'center', padding: '1.5rem' }}>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Total Votes Cast Across All Candidates</p>
        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', background: 'var(--gradient-1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{totalVotes}</span>
      </div>
    </div>
  );
}
