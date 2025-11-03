import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function BurnoutChart({ data = [] }) {
  const mockData = data.length ? data : [
    { month: 'Ene', riskScore: 45 },
    { month: 'Feb', riskScore: 52 },
    { month: 'Mar', riskScore: 48 },
    { month: 'Abr', riskScore: 55 },
    { month: 'May', riskScore: 50 }
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Tendencia de Burnout</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="riskScore" stroke="#ef4444" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
