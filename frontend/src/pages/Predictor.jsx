import React, { useState, useEffect } from 'react';
import { Play, Activity, Cpu, Sparkles, Send, CheckCircle2, ShieldAlert } from 'lucide-react';
import axios from 'axios';

const Predictor = ({ machines, updateMachineData }) => {
  const [selectedMachineId, setSelectedMachineId] = useState('M101');
  const [temp, setTemp] = useState(62.0);
  const [vib, setVib] = useState(3.1);
  const [pres, setPres] = useState(11.8);
  const [hours, setHours] = useState(1450);
  const [current, setCurrent] = useState(8.1);
  const [humidity, setHumidity] = useState(44.5);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // RPA Simulation state
  const [rpaActive, setRpaActive] = useState(false);
  const [rpaSteps, setRpaSteps] = useState([]);
  const [rpaCompleted, setRpaCompleted] = useState(false);
  const [rpaLogId, setRpaLogId] = useState(null);

  // Sync inputs with selected machine's live values from global state on change
  useEffect(() => {
    const selectedMachine = machines.find(m => m.id === selectedMachineId);
    if (selectedMachine) {
      setTemp(selectedMachine.temp);
      setVib(selectedMachine.vib);
      setPres(selectedMachine.pres);
      setHours(selectedMachine.hours);
      setCurrent(selectedMachine.current);
      setHumidity(selectedMachine.humidity);
    }
  }, [selectedMachineId]);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setRpaActive(false);
    setRpaCompleted(false);
    setRpaSteps([]);
    
    try {
      const response = await axios.post('http://https://predictive-maintenance-backend-w17a.onrender.com/api/predict', {
        machine_id: selectedMachineId,
        temperature: parseFloat(temp),
        vibration: parseFloat(vib),
        pressure: parseFloat(pres),
        running_hours: parseFloat(hours),
        current: parseFloat(current),
        humidity: parseFloat(humidity)
      });
      
      setResult(response.data);
      
      // Update global state of the machine locally based on the prediction
      updateMachineData(selectedMachineId, {
        status: response.data.prediction,
        temp: parseFloat(temp),
        vib: parseFloat(vib),
        pres: parseFloat(pres),
        hours: parseFloat(hours),
        current: parseFloat(current),
        humidity: parseFloat(humidity),
        lastInspection: response.data.prediction === 'Failure' ? 'Pending Inspection' : 'Today'
      });
    } catch (err) {
      console.error(err);
      alert("Inference failed. Verify backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const runRpaAutomation = async () => {
    if (!result) return;
    setRpaActive(true);
    setRpaCompleted(false);
    
    try {
      // Trigger RPA run in backend
      const res = await axios.post('http://https://predictive-maintenance-backend-w17a.onrender.com/api/rpa/run', {
        machine: selectedMachineId,
        prediction: result.prediction,
        recommendation: result.recommendation,
        priority: result.priority
      });
      
      const { log_id, steps } = res.data;
      setRpaLogId(log_id);
      
      // Initialize steps as pending in UI
      const formattedSteps = steps.map(s => ({
        ...s,
        status: 'pending',
        timestamp: ''
      }));
      setRpaSteps(formattedSteps);

      // Animate steps one-by-one with delays
      steps.forEach((step, idx) => {
        setTimeout(() => {
          setRpaSteps(prev => 
            prev.map(p => {
              if (p.step === step.step) {
                const now = new Date();
                const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + `.${String(now.getMilliseconds()).padStart(3, '0')}`;
                return { ...p, status: 'completed', timestamp: timeStr };
              }
              // Mark next step as active
              if (p.step === step.step + 1) {
                return { ...p, status: 'active' };
              }
              return p;
            })
          );

          // If last step, finalize the log entry status in database
          if (idx === steps.length - 1) {
            setTimeout(async () => {
              try {
                await axios.put(`http://https://predictive-maintenance-backend-w17a.onrender.com/api/logs/${log_id}`, { status: 'Completed' });
                setRpaCompleted(true);
              } catch (err) {
                console.error("Error updating log status:", err);
              }
            }, 300);
          }
        }, step.delay_ms);
      });
      
    } catch (err) {
      console.error(err);
      alert("Failed to initialize RPA automation workflow.");
      setRpaActive(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Machine Health Predictor</h1>
        <p className="page-subtitle">Configure operational parameters to evaluate current failure risks and trigger RPA dispatches</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
        {/* Input sliders panel */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', display: 'flex', items: 'center', gap: '8px' }}>
            <Cpu size={18} style={{ color: 'var(--primary)' }} /> Telemetry Configuration
          </h3>
          
          <form onSubmit={handlePredict}>
            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label>Select Machine Unit</label>
              <select 
                value={selectedMachineId} 
                onChange={(e) => setSelectedMachineId(e.target.value)}
                className="form-control"
              >
                {machines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                ))}
              </select>
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Temperature (°C)</span>
                <span className="slider-val">{temp}°C</span>
              </div>
              <input 
                type="range" min="30" max="110" step="0.5"
                value={temp} onChange={(e) => setTemp(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Vibration (mm/s)</span>
                <span className="slider-val">{vib} mm/s</span>
              </div>
              <input 
                type="range" min="0.5" max="9.0" step="0.1"
                value={vib} onChange={(e) => setVib(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Pressure (bar)</span>
                <span className="slider-val">{pres} bar</span>
              </div>
              <input 
                type="range" min="5" max="22" step="0.1"
                value={pres} onChange={(e) => setPres(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Running Hours</span>
                <span className="slider-val">{hours} hrs</span>
              </div>
              <input 
                type="range" min="100" max="4000" step="10"
                value={hours} onChange={(e) => setHours(parseInt(e.target.value))}
                className="slider-input"
              />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Current Draw (A)</span>
                <span className="slider-val">{current} A</span>
              </div>
              <input 
                type="range" min="1.0" max="22.0" step="0.1"
                value={current} onChange={(e) => setCurrent(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <div className="slider-container">
              <div className="slider-header">
                <span>Humidity (%)</span>
                <span className="slider-val">{humidity}%</span>
              </div>
              <input 
                type="range" min="10" max="90" step="0.5"
                value={humidity} onChange={(e) => setHumidity(parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
              disabled={loading}
            >
              <Sparkles size={16} />
              {loading ? 'Evaluating Model...' : 'Predict Machine Status'}
            </button>
          </form>
        </div>

        {/* Prediction Results and RPA Panel */}
        <div>
          {result ? (
            <div className="glass-panel result-card">
              <div className="result-header">
                <span className="result-title">Model Diagnostics</span>
                <span className={`badge ${result.prediction.toLowerCase()} result-badge`}>
                  {result.prediction === 'Healthy' ? '🟢' : result.prediction === 'Warning' ? '🟡' : '🔴'} {result.prediction}
                </span>
              </div>

              <div className="result-detail-grid">
                <div className="result-metric">
                  <span className="result-metric-label">Model Confidence</span>
                  <span className="result-metric-val">{result.confidence}%</span>
                </div>
                <div className="result-metric">
                  <span className="result-metric-label">Machine Risk Score</span>
                  <span className="result-metric-val" style={{ color: result.risk_score > 75 ? 'var(--failure)' : result.risk_score > 35 ? 'var(--warning)' : 'var(--healthy)' }}>
                    {result.risk_score} / 100
                  </span>
                </div>
              </div>

              <div className="result-rec">
                <strong style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>AI Recommended Action</strong>
                {result.recommendation}
              </div>

              {result.prediction === 'Failure' && (
                <div className="rpa-section">
                  <h4 className="rpa-title">
                    <Activity size={16} className="sidebar-logo" />
                    RPA Ticket Dispatcher
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    A critical machine failure risk is identified. Trigger RPA automation to log a work order, send warning notifications, and coordinate inspections.
                  </p>
                  
                  {!rpaActive ? (
                    <button 
                      onClick={runRpaAutomation}
                      className="btn-primary" 
                      style={{ background: 'var(--failure)', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 0 15px rgba(255, 23, 68, 0.2)' }}
                    >
                      <Play size={14} fill="#fff" />
                      Run RPA Dispatcher
                    </button>
                  ) : (
                    <div className="rpa-steps-container">
                      {rpaSteps.map(s => (
                        <div key={s.step} className={`rpa-step-row ${s.status}`}>
                          <div className="rpa-step-left">
                            <div className="rpa-dot">
                              {s.status === 'completed' && <span style={{ fontSize: '10px', color: '#000' }}>✓</span>}
                            </div>
                            <span className="rpa-step-name">{s.name}</span>
                          </div>
                          {s.timestamp && (
                            <span className="rpa-timestamp">{s.timestamp}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {rpaCompleted && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--healthy)', fontSize: '14px', marginTop: '16px', animation: 'fadeIn 0.3s ease' }}>
                      <CheckCircle2 size={16} />
                      <strong>RPA Completed. Logs registered.</strong>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', padding: '40px' }}>
              <Cpu size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <p style={{ textAlign: 'center', fontSize: '14px' }}>Configure the telemetry parameters on the left and run inference to inspect equipment health status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Predictor;
