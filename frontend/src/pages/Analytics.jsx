import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { ShieldCheck, BarChart3, TrendingUp, Grid } from 'lucide-react';
import axios from 'axios';

const Analytics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get('http://https://predictive-maintenance-backend-w17a.onrender.com/api/analytics');
        setMetrics(res.data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', color: 'var(--text-muted)' }}>
        <span>Analyzing ML validation registry...</span>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
        <span>Failed to load analytics. Verify backend server is active.</span>
      </div>
    );
  }

  // Format feature importances for Recharts bar chart
  const importanceData = Object.keys(metrics.feature_importances).map(key => ({
    name: key,
    importance: Math.round(metrics.feature_importances[key] * 1000) / 10
  }));

  const cmLabels = metrics.confusion_matrix.labels;
  const cmMatrix = metrics.confusion_matrix.matrix;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Model Analytics & Registry</h1>
        <p className="page-subtitle">Inspect Random Forest training metrics, feature importances, and validation diagnostics</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>Validation Accuracy</span>
            <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="kpi-val">{(metrics.accuracy * 100).toFixed(1)}%</span>
        </div>

        <div className="kpi-card healthy">
          <div className="kpi-header">
            <span>F1-Score (Weighted)</span>
            <ShieldCheck size={16} style={{ color: 'var(--healthy)' }} />
          </div>
          <span className="kpi-val">{(metrics.f1_score * 100).toFixed(1)}%</span>
        </div>

        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>Precision</span>
            <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="kpi-val">{(metrics.precision * 100).toFixed(1)}%</span>
        </div>

        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>Recall</span>
            <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="kpi-val">{(metrics.recall * 100).toFixed(1)}%</span>
        </div>
      </div>

      <div className="chart-grid">
        {/* Feature Importance Vertical Bar Chart */}
        <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={16} style={{ color: 'var(--primary)' }} /> Feature Significance Weight
          </h3>
          <div style={{ flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={importanceData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickFormatter={(val) => `${val}%`} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value) => [`${value}%`, 'Significance']}
                />
                <Bar dataKey="importance" fill="var(--primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3x3 Confusion Matrix Grid */}
        <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Grid size={16} style={{ color: 'var(--primary)' }} /> Confusion Matrix (Actual vs Predicted)
          </h3>
          
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
            <div className="cm-grid">
              {/* Corner Empty Header */}
              <div className="cm-cell cm-header-cell">Actual \ Pred</div>
              {cmLabels.map(label => (
                <div key={label} className="cm-cell cm-header-cell">{label}</div>
              ))}

              {/* Matrix Rows */}
              {cmMatrix.map((row, rIdx) => (
                <React.Fragment key={rIdx}>
                  <div className="cm-cell cm-header-cell">{cmLabels[rIdx]}</div>
                  {row.map((val, cIdx) => {
                    const isDiagonal = rIdx === cIdx;
                    return (
                      <div 
                        key={cIdx} 
                        className={`cm-cell ${isDiagonal ? 'cm-diag-cell' : 'cm-value-cell'}`}
                      >
                        <span className="cm-val">{val}</span>
                        <span className="cm-label">{isDiagonal ? 'Correct' : 'Miss'}</span>
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly alert trends bar chart */}
        <div className="glass-panel" style={{ height: '350px', display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} style={{ color: 'var(--primary)' }} /> Monthly Alert History
          </h3>
          <div style={{ flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="warnings" name="Warnings" fill="var(--warning)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failures" name="Failures" fill="var(--failure)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
