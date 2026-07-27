import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { ShieldAlert, Zap, Thermometer, CheckCircle, Activity, Settings } from 'lucide-react';
import axios from 'axios';

const Dashboard = ({ machines }) => {
  const [summary, setSummary] = useState({
    automation_success_rate: 99.4,
    total_logs: 0,
    completed_automations: 0
  });
  
  // Rolling historical buffer of average temperature to animate a live trend graph
  const [tempHistory, setTempHistory] = useState([
    { time: '10s ago', temp: 63.1 },
    { time: '8s ago', temp: 63.4 },
    { time: '6s ago', temp: 63.8 },
    { time: '4s ago', temp: 63.5 },
    { time: '2s ago', temp: 64.0 },
    { time: 'Now', temp: 63.8 }
  ]);

  // Fetch SQLite logs metrics on load
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axios.get('http://https://predictive-maintenance-backend-w17a.onrender.com/api/dashboard/summary');
        setSummary(res.data);
      } catch (err) {
        console.error("Error loading dashboard summary:", err);
      }
    };
    fetchSummary();
    const interval = setInterval(fetchSummary, 5000);
    return () => clearInterval(interval);
  }, []);

  // Update rolling temperature history as global telemetry fluctuates
  useEffect(() => {
    const avgTemp = Math.round((machines.reduce((acc, m) => acc + m.temp, 0) / machines.length) * 10) / 10;
    
    setTempHistory(prev => {
      const newHistory = [...prev.slice(1)];
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      newHistory.push({ time: now, temp: avgTemp });
      return newHistory;
    });
  }, [machines]);

  // Calculate live KPI metrics
  const totalCount = machines.length;
  const healthyCount = machines.filter(m => m.status === 'Healthy').length;
  const warningCount = machines.filter(m => m.status === 'Warning').length;
  const failureCount = machines.filter(m => m.status === 'Failure').length;
  const avgTempLive = Math.round((machines.reduce((acc, m) => acc + m.temp, 0) / totalCount) * 10) / 10;

  // Pie chart data
  const pieData = [
    { name: 'Healthy', value: healthyCount, color: '#00e676' },
    { name: 'Warning', value: warningCount, color: '#ffb300' },
    { name: 'Failure', value: failureCount, color: '#ff1744' }
  ].filter(d => d.value > 0);

  // Weekly failure trends (mock historical values)
  const failureTrendData = [
    { name: 'Week 1', failures: 2, warnings: 12 },
    { name: 'Week 2', failures: 4, warnings: 18 },
    { name: 'Week 3', failures: 1, warnings: 9 },
    { name: 'Week 4', failures: 3, warnings: 15 },
    { name: 'Week 5', failures: 5, warnings: 22 },
    { name: 'Week 6', failures: failureCount, warnings: warningCount + 5 }
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Operations Control Center</h1>
        <p className="page-subtitle">Real-time industrial telemetry monitoring and predictive maintenance analytics</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>Total Machines</span>
            <Activity className="kpi-icon" size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="kpi-val">{totalCount}</span>
        </div>

        <div className="kpi-card healthy">
          <div className="kpi-header">
            <span>Healthy</span>
            <CheckCircle className="kpi-icon" size={16} style={{ color: 'var(--healthy)' }} />
          </div>
          <span className="kpi-val">{healthyCount}</span>
        </div>

        <div className="kpi-card warning">
          <div className="kpi-header">
            <span>Warning Alert</span>
            <ShieldAlert className="kpi-icon" size={16} style={{ color: 'var(--warning)' }} />
          </div>
          <span className="kpi-val">{warningCount}</span>
        </div>

        <div className="kpi-card failure">
          <div className="kpi-header">
            <span>Critical Failure</span>
            <Zap className="kpi-icon" size={16} style={{ color: 'var(--failure)' }} />
          </div>
          <span className="kpi-val">{failureCount}</span>
        </div>

        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>RPA Success Rate</span>
            <CheckCircle className="kpi-icon" size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <span className="kpi-val">{summary.automation_success_rate}%</span>
        </div>

        <div className="kpi-card primary">
          <div className="kpi-header">
            <span>Avg Temperature</span>
            <Thermometer className="kpi-icon" size={16} style={{ color: '#ffb74d' }} />
          </div>
          <span className="kpi-val">{avgTempLive}°C</span>
        </div>
      </div>

      {/* Main Charts & Tables section */}
      <div className="chart-grid">
        {/* Machine Status Overview Table */}
        <div className="glass-panel" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Machine Status Overview</h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Machine Name</th>
                  <th>Status</th>
                  <th>Temperature</th>
                  <th>Vibration</th>
                  <th>Pressure</th>
                  <th>Last Inspection</th>
                </tr>
              </thead>
              <tbody>
                {machines.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: '600' }}>{m.name}</td>
                    <td>
                      <span className={`badge ${m.status.toLowerCase()}`}>
                        {m.status === 'Healthy' ? '🟢' : m.status === 'Warning' ? '🟡' : '🔴'} {m.status}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{m.temp}°C</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{m.vib} mm/s</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{m.pres} bar</td>
                    <td style={{ color: 'var(--text-muted)' }}>{m.lastInspection}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Health Distribution Pie Chart */}
        <div className="glass-panel" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Health Distribution</h3>
          <div style={{ flexGrow: 1, position: 'relative' }}>
            {pieData.length === 0 ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <span className="text-muted">No telemetry logs available.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" align="center" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Live Rolling Average Temperature Area Chart */}
        <div className="glass-panel" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Live Avg Temperature Trend</h3>
          <div style={{ flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tempHistory}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} domain={['auto', 'auto']} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="temp" stroke="var(--primary)" fillOpacity={1} fill="url(#colorTemp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Failure Trend Line Chart */}
        <div className="glass-panel" style={{ height: '350px', display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Weekly Alert & Failure Trend</h3>
          <div style={{ flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={failureTrendData}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="warnings" stroke="var(--warning)" strokeWidth={2} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="failures" stroke="var(--failure)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
