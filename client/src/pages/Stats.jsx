import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { HiTrophy, HiClock, HiBookOpen, HiArrowTrendingUp } from 'react-icons/hi2';
import SpeedGauge from '../components/SpeedGauge';
import { fetchResults } from '../hooks/useApi';

export default function Stats() {
  const [results, setResults] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchResults()
      .then(data => setResults(Array.isArray(data) ? data : []))
      .catch(() => setLoadError(true));
  }, []);

  if (loadError) {
    return (
      <div className="stats-page">
        <div className="stats-empty">
          <h2>Could not load results</h2>
          <p>Make sure the server is running and try again.</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="stats-page">
        <motion.div className="stats-empty" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <HiBookOpen className="empty-icon" />
          <h2>No Results Yet</h2>
          <p>Take your first reading speed test to see your stats here.</p>
          <motion.div
            className="btn btn-primary btn-lg"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/test')}
            onKeyDown={e => e.key === 'Enter' && navigate('/test')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Your First Test
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const avgWpm = Math.round(results.reduce((s, r) => s + (r.wpm || 0), 0) / results.length);
  const bestWpm = Math.max(...results.map(r => r.wpm || 0));

  // Separate comprehension (silent with quiz) from voice accuracy
  const silentWithQuiz = results.filter(r => r.mode === 'silent' && r.comprehensionScore != null && r.totalQuestions > 0);
  const avgComprehension = silentWithQuiz.length > 0
    ? Math.round(silentWithQuiz.reduce((s, r) => s + r.comprehensionScore, 0) / silentWithQuiz.length)
    : null;

  const totalTests = results.length;

  const chartData = [...results].reverse().map((r, i) => ({
    test: `#${i + 1}`,
    wpm: r.wpm || 0,
    adjustedWpm: r.adjustedWpm || 0,
  }));

  const categoryData = results.reduce((acc, r) => {
    const cat = r.category || 'Other';
    const existing = acc.find(c => c.category === cat);
    if (existing) {
      existing.count++;
      existing.avgWpm = Math.round((existing.avgWpm * (existing.count - 1) + (r.wpm || 0)) / existing.count);
    } else {
      acc.push({ category: cat, count: 1, avgWpm: r.wpm || 0 });
    }
    return acc;
  }, []);

  return (
    <div className="stats-page">
      <h1 className="page-title">Your Stats</h1>
      <p className="page-subtitle">Track your reading speed progress over time</p>

      <div className="stats-summary">
        {[
          { icon: HiArrowTrendingUp, label: 'Average WPM', value: avgWpm, color: '#3b82f6' },
          { icon: HiTrophy, label: 'Best WPM', value: bestWpm, color: '#eab308' },
          { icon: HiBookOpen, label: 'Avg Comprehension', value: avgComprehension != null ? `${avgComprehension}%` : 'N/A', color: '#22c55e' },
          { icon: HiClock, label: 'Tests Taken', value: totalTests, color: '#8b5cf6' },
        ].map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={label} className="summary-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Icon className="summary-icon" style={{ color }} />
            <div className="summary-info">
              <span className="summary-value">{value}</span>
              <span className="summary-label">{label}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div className="stats-gauge-section" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="section-subtitle">Your Best Speed</h2>
        <SpeedGauge wpm={bestWpm} />
      </motion.div>

      <motion.div className="stats-chart-section" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="section-subtitle">WPM Over Time</h2>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="test" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ background: '#1e1b2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
              <Line type="monotone" dataKey="wpm" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} />
              <Line type="monotone" dataKey="adjustedWpm" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#8b5cf6', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <span><span className="legend-dot" style={{ background: '#3b82f6' }} /> Raw WPM</span>
            <span><span className="legend-dot" style={{ background: '#8b5cf6' }} /> Adjusted WPM</span>
          </div>
        </div>
      </motion.div>

      {categoryData.length > 1 && (
        <motion.div className="stats-chart-section" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="section-subtitle">Performance by Category</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="category" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip contentStyle={{ background: '#1e1b2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                <Bar dataKey="avgWpm" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      <motion.div className="stats-history" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <h2 className="section-subtitle">Test History</h2>
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Passage</th>
                <th className="hide-mobile">Mode</th>
                <th>WPM</th>
                <th>Score</th>
                <th className="hide-sm">Adj. WPM</th>
                <th className="hide-sm">Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.id}>
                  <td>{r.passageTitle || '-'}</td>
                  <td className="hide-mobile">
                    <span className={`mode-badge mode-${r.mode}`}>{r.mode === 'voice' ? 'Voice' : 'Silent'}</span>
                  </td>
                  <td className="td-wpm">{r.wpm || 0}</td>
                  <td>
                    {r.mode === 'voice'
                      ? `${r.accuracy ?? 0}% acc`
                      : r.comprehensionScore != null
                        ? `${r.comprehensionScore}%`
                        : '-'}
                  </td>
                  <td className="td-adjusted hide-sm">{r.adjustedWpm || 0}</td>
                  <td className="td-date hide-sm">{r.timestamp ? new Date(r.timestamp).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
