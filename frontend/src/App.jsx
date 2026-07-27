import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  BarChart3, 
  ClipboardList, 
  Activity 
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Predictor from './pages/Predictor';
import Analytics from './pages/Analytics';
import MaintenanceLogs from './pages/MaintenanceLogs';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Shared global state for machines telemetry to simulate live PLC/SCADA feeds
  const [machines, setMachines] = useState([
    { id: 'M101', name: 'Blast Furnace Pump M101', status: 'Healthy', temp: 62.1, vib: 3.1, pres: 11.8, hours: 1450.0, current: 8.1, humidity: 44.5, lastInspection: '2 days ago' },
    { id: 'M102', name: 'Rolling Mill Motor M102', status: 'Warning', temp: 76.5, vib: 4.2, pres: 13.6, hours: 2100.0, current: 10.9, humidity: 48.0, lastInspection: 'Today' },
    { id: 'M103', name: 'Sinter Fan Exhauster M103', status: 'Failure', temp: 85.3, vib: 5.2, pres: 15.4, hours: 2850.0, current: 13.2, humidity: 46.5, lastInspection: 'Pending' },
    { id: 'M104', name: 'Casting Ladle Crane M104', status: 'Healthy', temp: 64.5, vib: 2.8, pres: 12.1, hours: 850.0, current: 7.6, humidity: 42.0, lastInspection: '3 days ago' },
    { id: 'M105', name: 'Coke Oven Gas Booster M105', status: 'Healthy', temp: 59.8, vib: 3.0, pres: 11.2, hours: 1200.0, current: 8.3, humidity: 45.1, lastInspection: 'Yesterday' }
  ]);

  // Simulation of live PLC telemetry fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setMachines(prevMachines => 
        prevMachines.map(m => {
          // Do not fluctuate if status is Failure (representing an active tripped state)
          if (m.status === 'Failure') return m;
          
          // Small random fluctuations for sensor parameters
          const tempDelta = (Math.random() - 0.5) * 0.6;
          const vibDelta = (Math.random() - 0.5) * 0.08;
          const presDelta = (Math.random() - 0.5) * 0.15;
          const currDelta = (Math.random() - 0.5) * 0.12;
          const humDelta = (Math.random() - 0.5) * 0.2;
          
          const newTemp = Math.round((m.temp + tempDelta) * 10) / 10;
          const newVib = Math.round((m.vib + vibDelta) * 100) / 100;
          const newPres = Math.round((m.pres + presDelta) * 100) / 100;
          const newCurr = Math.round((m.current + currDelta) * 100) / 100;
          const newHum = Math.round((m.humidity + humDelta) * 100) / 100;
          
          // Re-evaluate thresholds for dynamic warning/trips in live feed
          let liveStatus = m.status;
          if (newTemp > 83.0 || newVib > 5.0 || newPres > 15.0 || newCurr > 12.8) {
            liveStatus = 'Failure';
          } else if (newTemp > 74.0 || newVib > 4.0 || newPres > 13.4 || newCurr > 10.5) {
            liveStatus = 'Warning';
          } else {
            liveStatus = 'Healthy';
          }
          
          return {
            ...m,
            temp: newTemp,
            vib: newVib,
            pres: newPres,
            current: newCurr,
            humidity: newHum,
            status: liveStatus
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const updateMachineData = (machineId, updatedFields) => {
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, ...updatedFields } : m));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard machines={machines} />;
      case 'predictor':
        return <Predictor machines={machines} updateMachineData={updateMachineData} setActiveTab={setActiveTab} />;
      case 'analytics':
        return <Analytics />;
      case 'logs':
        return <MaintenanceLogs />;
      default:
        return <Dashboard machines={machines} />;
    }
  };

  return (
    <div className="app-container">
      {/* Navigation Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Activity size={24} className="sidebar-logo" />
          <span className="sidebar-title">Arjas Steel PM</span>
        </div>
        
        <nav>
          <ul className="sidebar-menu">
            <li 
              className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </li>
            <li 
              className={`sidebar-item ${activeTab === 'predictor' ? 'active' : ''}`}
              onClick={() => setActiveTab('predictor')}
            >
              <Cpu size={18} />
              <span>ML Predictor</span>
            </li>
            <li 
              className={`sidebar-item ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 size={18} />
              <span>Analytics</span>
            </li>
            <li 
              className={`sidebar-item ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              <ClipboardList size={18} />
              <span>Maintenance Logs</span>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
