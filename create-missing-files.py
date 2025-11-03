#!/usr/bin/env python3
"""
Crea archivos faltantes para HRMind AI
"""

import os
from pathlib import Path

base_path = Path(".")

files = {
    "backend/src/api/middlewares/errorHandler.js": """export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Error interno del servidor',
      status: err.status || 500
    }
  });
};
""",

    "backend/src/config/redis.js": """import Redis from 'ioredis';
import { logger } from '../utils/logger.js';

let redis;

export async function initializeRedis() {
  try {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    
    redis.on('connect', () => {
      logger.info('✅ Redis conectado');
    });
    
    redis.on('error', (err) => {
      logger.warn('⚠️ Redis no disponible (opcional):', err.message);
    });
    
    return redis;
  } catch (error) {
    logger.warn('⚠️ Redis no inicializado (modo degradado)');
  }
}

export { redis };
""",

    "backend/src/config/socket.js": """import { logger } from '../utils/logger.js';

export function initializeSocketIO(io) {
  io.on('connection', (socket) => {
    logger.info(`🔌 Cliente conectado: ${socket.id}`);
    
    socket.on('disconnect', () => {
      logger.info(`🔌 Cliente desconectado: ${socket.id}`);
    });
    
    socket.on('join-room', (room) => {
      socket.join(room);
      logger.info(`Usuario ${socket.id} se unió a sala: ${room}`);
    });
  });
  
  logger.info('✅ Socket.IO inicializado');
}
""",

    "backend/src/api/routes/auth.routes.js": """import express from 'express';

const router = express.Router();

router.post('/login', (req, res) => {
  res.json({ 
    message: 'Login endpoint',
    token: 'demo-token-12345',
    user: { id: '1', email: 'demo@hrmind.ai', role: 'ADMIN' }
  });
});

router.post('/register', (req, res) => {
  res.json({ message: 'Usuario registrado exitosamente' });
});

router.get('/me', (req, res) => {
  res.json({ id: '1', email: 'demo@hrmind.ai', firstName: 'Demo', role: 'ADMIN' });
});

export default router;
""",

    "backend/src/api/routes/evaluation.routes.js": """import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ 
    data: [],
    active: 5,
    message: 'Evaluaciones endpoint' 
  });
});

router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, status: 'PENDING' });
});

export default router;
""",

    "backend/src/api/routes/climate.routes.js": """import express from 'express';

const router = express.Router();

router.get('/analytics', (req, res) => {
  res.json({ 
    averageScore: 7.8,
    totalEmployees: 150,
    participationRate: 0.85,
    sentimentTrends: [
      { date: '2024-01', score: 7.5 },
      { date: '2024-02', score: 7.8 },
      { date: '2024-03', score: 8.0 }
    ]
  });
});

router.get('/surveys', (req, res) => {
  res.json({ data: [] });
});

export default router;
""",

    "backend/src/api/routes/burnout.routes.js": """import express from 'express';

const router = express.Router();

router.get('/team-overview', (req, res) => {
  res.json({ 
    highRiskCount: 5,
    timeline: [
      { month: 'Ene', riskScore: 45 },
      { month: 'Feb', riskScore: 52 },
      { month: 'Mar', riskScore: 48 }
    ]
  });
});

router.get('/metrics/:userId', (req, res) => {
  res.json({ userId: req.params.userId, riskScore: 45, riskLevel: 'MEDIUM' });
});

export default router;
""",

    "backend/src/api/routes/ai.routes.js": """import express from 'express';

const router = express.Router();

router.post('/chat', (req, res) => {
  res.json({ 
    message: 'Soy tu asistente de RRHH con IA. ¿En qué puedo ayudarte?',
    suggestions: ['Crear evaluación', 'Analizar clima', 'Generar reporte']
  });
});

router.post('/generate-questions', (req, res) => {
  res.json({ questions: ['Pregunta 1', 'Pregunta 2'] });
});

export default router;
""",

    "frontend/src/components/Common/ProtectedRoute.jsx": """import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}
""",

    "frontend/src/pages/Login.jsx": """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('demo@hrmind.ai');
  const [password, setPassword] = useState('demo123');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('token', 'demo-token-12345');
    toast.success('¡Bienvenido a HRMind AI!');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-2xl">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">🧠 HRMind AI</h2>
          <p className="mt-2 text-center text-gray-600">Plataforma de RRHH con IA</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Iniciar Sesión
          </button>
          <p className="text-xs text-center text-gray-500">
            Demo: demo@hrmind.ai / demo123
          </p>
        </form>
      </div>
    </div>
  );
}
""",

    "frontend/src/pages/Evaluations.jsx": """export default function Evaluations() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900">📋 Evaluaciones Psicológicas</h1>
      <p className="mt-4 text-gray-600">Módulo de evaluaciones con IA en desarrollo...</p>
    </div>
  );
}
""",

    "frontend/src/pages/Climate.jsx": """export default function Climate() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900">🌤️ Clima Laboral</h1>
      <p className="mt-4 text-gray-600">Dashboard de clima organizacional en desarrollo...</p>
    </div>
  );
}
""",

    "frontend/src/pages/Burnout.jsx": """export default function Burnout() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900">🔥 Prevención de Burnout</h1>
      <p className="mt-4 text-gray-600">Sistema de predicción y prevención en desarrollo...</p>
    </div>
  );
}
""",

    "frontend/src/pages/Reports.jsx": """export default function Reports() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900">📊 Reportes</h1>
      <p className="mt-4 text-gray-600">Generación de reportes con IA en desarrollo...</p>
    </div>
  );
}
""",

    "frontend/src/components/Dashboard/BurnoutChart.jsx": """import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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
""",

    "frontend/src/components/Dashboard/SentimentChart.jsx": """import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SentimentChart({ data = [] }) {
  const mockData = data.length ? data : [
    { date: '2024-01', score: 7.5 },
    { date: '2024-02', score: 7.8 },
    { date: '2024-03', score: 8.0 },
    { date: '2024-04', score: 7.6 }
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Clima Laboral</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, 10]} />
          <Tooltip />
          <Bar dataKey="score" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
""",

    "backend/src/utils/README.md": """# Utils
Utilidades y helpers del backend
""",

    "frontend/postcss.config.js": """export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
"""
}

print("🚀 Creando archivos faltantes...\n")

for file_path, content in files.items():
    full_path = base_path / file_path
    os.makedirs(full_path.parent, exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ Creado: {file_path}")

print("\n✅ ¡Todos los archivos creados exitosamente!")
print("\n📝 Próximos pasos:")
print("1. Configurar DATABASE_URL en .env")
print("2. cd backend && npx prisma migrate dev --name init")
print("3. npm run dev")