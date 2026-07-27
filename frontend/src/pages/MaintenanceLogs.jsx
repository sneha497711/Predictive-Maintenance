import React, { useState, useEffect } from 'react';
import { Search, FileSpreadsheet, RefreshCw, AlertCircle, Plus, X } from 'lucide-react';
import axios from 'axios';

const MaintenanceLogs = () => {
  const [logs, setLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal form states
  const [showModal, setShowModal] = useState(false);
  const [machine, setMachine] = useState('M101');
  const [prediction, setPrediction] = useState('Healthy');
  const [recommendation, setRecommendation] = useState('');
  const [priority, setPriority] = useState('Low');
  const [status, setStatus] = useState('Pending');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const machineList = [
    { id: 'M101', name: 'Blast Furnace Pump M101' },
    { id: 'M102', name: 'Rolling Mill Motor M102' },
    { id: 'M103', name: 'Sinter Fan Exhauster M103' },
    { id: 'M104', name: 'Casting Ladle Crane M104' },
    { id: 'M105', name: 'Coke Oven Gas Booster M105' }
  ];

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://https://predictive-maintenance-backend-w17a.onrender.com/api/logs${searchQuery ? `?search=${searchQuery}` : ''}`);
      setLogs(res.data);
    } catch (err) {
      console.error("Error loading logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [searchQuery]);

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    
    const headers = ['Machine ID', 'Health Condition', 'Recommended Action', 'Priority Level', 'Logged Date', 'Automation Status'];
    const rows = logs.map(l => [
      l.machine,
      l.prediction,
      `"${l.recommendation.replace(/"/g, '""')}"`,
      l.priority,
      l.date,
      l.status
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Arjas_Steel_Maintenance_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmitManualWO = async (e) => {
    e.preventDefault();
    if (!recommendation.trim()) {
      alert("Please provide a recommended action / action description.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post('http://https://predictive-maintenance-backend-w17a.onrender.com/api/logs', {
        machine,
        prediction,
        recommendation,
        priority,
        status,
        date
      });
      
      // Reset form and close modal
      setRecommendation('');
      setMachine('M101');
      setPrediction('Healthy');
      setPriority('Low');
      setStatus('Pending');
      setDate(new Date().toISOString().split('T')[0]);
      setShowModal(false);
      
      // Refresh logs list
      fetchLogs();
    } catch (err) {
      console.error("Error creating manual log:", err);
      alert("Failed to raise manual work order. Verify backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '4px' }}>Maintenance Logs</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Chronological history of AI-evaluated telemetry logs and RPA automation tickets</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={fetchLogs} 
            className="btn-primary" 
            style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: 'none' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button 
            onClick={handleExportCSV} 
            className="btn-primary" 
            style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: 'none' }}
            disabled={logs.length === 0}
          >
            <FileSpreadsheet size={14} />
            Export CSV
          </button>
          <button 
            onClick={() => setShowModal(true)} 
            className="btn-gradient"
          >
            <Plus size={14} />
            Raise Manual WO
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        {/* Search Input Bar */}
        <div style={{ position: 'relative', marginBottom: '20px', maxWidth: '400px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by Machine name, status, or actions..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control"
            style={{ width: '100%', paddingLeft: '38px' }}
          />
        </div>

        {/* Logs Table */}
        <div className="table-container">
          {logs.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <AlertCircle size={32} style={{ opacity: 0.3, marginBottom: '12px' }} />
              <p>No maintenance logs matching current search filters.</p>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Machine Unit</th>
                  <th>Health Status</th>
                  <th>Recommendation</th>
                  <th>Priority</th>
                  <th>Logged Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>#{log.id}</td>
                    <td style={{ fontWeight: '600' }}>{log.machine}</td>
                    <td>
                      <span className={`badge ${log.prediction.toLowerCase()}`}>
                        {log.prediction}
                      </span>
                    </td>
                    <td>{log.recommendation}</td>
                    <td>
                      <span style={{ 
                        fontSize: '11px', 
                        fontWeight: '600', 
                        color: log.priority === 'High' ? 'var(--failure)' : log.priority === 'Medium' ? 'var(--warning)' : 'var(--healthy)' 
                      }}>
                        {log.priority}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{log.date}</td>
                    <td>
                      <span className={`badge`} style={{ 
                        background: log.status === 'Completed' 
                          ? 'rgba(0, 230, 118, 0.1)' 
                          : log.status === 'In Progress'
                            ? 'rgba(0, 229, 255, 0.1)'
                            : 'rgba(255, 179, 0, 0.1)',
                        color: log.status === 'Completed' 
                          ? 'var(--healthy)' 
                          : log.status === 'In Progress'
                            ? 'var(--primary)'
                            : 'var(--warning)',
                        border: log.status === 'Completed' 
                          ? '1px solid var(--healthy-glow)' 
                          : log.status === 'In Progress'
                            ? '1px solid var(--primary-glow)'
                            : '1px solid var(--warning-glow)'
                      }}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Premium Glassmorphic Modal overlay */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Raise Manual Work Order</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmitManualWO}>
              <div className="form-group">
                <label>Machine Unit</label>
                <select 
                  className="form-control" 
                  value={machine} 
                  onChange={(e) => setMachine(e.target.value)}
                >
                  {machineList.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.id})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Health Status</label>
                  <select 
                    className="form-control" 
                    value={prediction} 
                    onChange={(e) => setPrediction(e.target.value)}
                  >
                    <option value="Healthy">Healthy</option>
                    <option value="Warning">Warning</option>
                    <option value="Failure">Failure</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Priority Level</label>
                  <select 
                    className="form-control" 
                    value={priority} 
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Action / Recommendation</label>
                <textarea 
                  className="form-control" 
                  style={{ minHeight: '80px', resize: 'vertical', fontFamily: 'inherit' }}
                  placeholder="e.g. Schedule visual inspection of bearing block..."
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Work Status</label>
                  <select 
                    className="form-control" 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Logged Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-gradient" 
                  disabled={submitting}
                >
                  {submitting ? 'Raising WO...' : 'Raise Work Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceLogs;
