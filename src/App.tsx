import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Connect to the GridSim backend
const socket = io('http://localhost:4000');

interface GridData {
  timestamp: string;
  sectors: { residential: number; commercial: number; industrial: number };
  aiRiskScore: string;
  status: string;
}

function App() {
  const [dataStream, setDataStream] = useState<any[]>([]);
  const [currentStatus, setCurrentStatus] = useState("CONNECTING...");
  const [currentRisk, setCurrentRisk] = useState("0");

  useEffect(() => {
    socket.on('grid_telemetry', (data: GridData) => {
      // Format the data for the chart
      const chartPoint = {
        time: new Date(data.timestamp).toLocaleTimeString(),
        Residential: data.sectors.residential,
        Commercial: data.sectors.commercial,
        Industrial: data.sectors.industrial,
        RiskScore: parseFloat(data.aiRiskScore),
      };

      setCurrentStatus(data.status);
      setCurrentRisk(data.aiRiskScore);

      // Keep only the last 20 data points for a smooth rolling chart
      setDataStream((prev) => [...prev.slice(-19), chartPoint]);
    });

    return () => { socket.off('grid_telemetry'); };
  }, []);

  // Dynamic styling based on AI danger level
  const isDanger = parseFloat(currentRisk) > 80;
  const headerColor = isDanger ? 'bg-red-600' : 'bg-gray-800';

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', backgroundColor: '#111', color: '#fff', minHeight: '100vh' }}>
      
      <div style={{ padding: '20px', borderRadius: '8px', marginBottom: '20px', backgroundColor: isDanger ? '#7f1d1d' : '#1f2937', transition: 'background-color 0.5s' }}>
        <h1>⚡ Regional Grid Control Room</h1>
        <div style={{ display: 'flex', gap: '40px' }}>
          <h2>Status: <span style={{ color: isDanger ? '#fca5a5' : '#86efac' }}>{currentStatus}</span></h2>
          <h2>AI Prediction Risk: <span style={{ color: isDanger ? '#fca5a5' : '#86efac' }}>{currentRisk}%</span></h2>
        </div>
      </div>

      <div style={{ height: '500px', backgroundColor: '#1f2937', padding: '20px', borderRadius: '8px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dataStream}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="time" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip contentStyle={{ backgroundColor: '#111', border: 'none' }} />
            <Legend />
            {/* The Power Lines */}
            <Line type="monotone" dataKey="Residential" stroke="#60a5fa" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Commercial" stroke="#f472b6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Industrial" stroke="#facc15" strokeWidth={2} dot={false} />
            {/* The AI Risk Line */}
            <Line type="monotone" dataKey="RiskScore" stroke="#ef4444" strokeWidth={4} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default App;