#!/usr/bin/env python3
"""
HRMind AI - Generador Automático de Proyecto
Crea estructura completa para plataforma de RRHH con IA
"""

import os
import json
from pathlib import Path

def create_file(path, content=""):
    """Crea un archivo con contenido"""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ Creado: {path}")

def create_directory(path):
    """Crea un directorio"""
    os.makedirs(path, exist_ok=True)
    print(f"📁 Directorio: {path}")

# Estructura base del proyecto
project_name = "hrmind-ai-platform"
base_path = Path(project_name)

# Crear estructura de carpetas
folders = [
    # Backend
    "backend/src/api/controllers",
    "backend/src/api/routes",
    "backend/src/api/middlewares",
    "backend/src/services/ai",
    "backend/src/services/evaluations",
    "backend/src/services/climate",
    "backend/src/services/burnout",
    "backend/src/services/legal",
    "backend/src/models",
    "backend/src/utils",
    "backend/src/config",
    "backend/tests",
    
    # Frontend
    "frontend/src/components/Dashboard",
    "frontend/src/components/Evaluations",
    "frontend/src/components/Climate",
    "frontend/src/components/Burnout",
    "frontend/src/components/Reports",
    "frontend/src/components/Common",
    "frontend/src/pages",
    "frontend/src/hooks",
    "frontend/src/services",
    "frontend/src/utils",
    "frontend/src/styles",
    "frontend/src/assets",
    "frontend/public",
    
    # AI/ML
    "ai-models/src/nlp",
    "ai-models/src/prediction",
    "ai-models/src/sentiment",
    "ai-models/notebooks",
    "ai-models/data",
    "ai-models/trained-models",
    
    # Documentación
    "docs/api",
    "docs/architecture",
    "docs/legal",
    
    # Scripts
    "scripts/migrations",
    "scripts/seeders",
    
    # Deploy
    "deploy/docker",
    "deploy/kubernetes",
]

print("🚀 Iniciando creación del proyecto HRMind AI...\n")

for folder in folders:
    create_directory(base_path / folder)

# ===== ARCHIVOS ROOT =====

# package.json (root - monorepo)
package_json_root = {
    "name": "hrmind-ai-platform",
    "version": "1.0.0",
    "description": "Plataforma integral de RRHH con IA predictiva",
    "private": True,
    "workspaces": [
        "backend",
        "frontend",
        "ai-models"
    ],
    "scripts": {
        "install-all": "npm install && cd backend && npm install && cd ../frontend && npm install",
        "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
        "dev:backend": "cd backend && npm run dev",
        "dev:frontend": "cd frontend && npm run dev",
        "build": "npm run build:backend && npm run build:frontend",
        "build:backend": "cd backend && npm run build",
        "build:frontend": "cd frontend && npm run build",
        "test": "npm run test:backend && npm run test:frontend",
        "test:backend": "cd backend && npm test",
        "test:frontend": "cd frontend && npm test"
    },
    "devDependencies": {
        "concurrently": "^8.2.2"
    }
}
create_file(base_path / "package.json", json.dumps(package_json_root, indent=2))

# .env.example
env_example = """# Database
DATABASE_URL=postgresql://user:password@localhost:5432/hrmind_db
REDIS_URL=redis://localhost:6379

# AI Services
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
HUGGINGFACE_TOKEN=hf_your-token

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your-refresh-token-secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Frontend
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000

# S3/Storage
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=hrmind-documents

# Payment
STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Analytics
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX

# Environment
NODE_ENV=development
PORT=3000
"""
create_file(base_path / ".env.example", env_example)

# .gitignore
gitignore = """# Dependencies
node_modules/
package-lock.json
yarn.lock

# Environment
.env
.env.local
.env.production

# Build
dist/
build/
*.log

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# AI Models
ai-models/trained-models/*.pkl
ai-models/trained-models/*.h5
ai-models/data/*.csv
ai-models/data/*.json

# Test coverage
coverage/
.nyc_output/

# Python
__pycache__/
*.py[cod]
*$py.class
.Python
venv/
"""
create_file(base_path / ".gitignore", gitignore)

# README.md
readme = """# 🧠 HRMind AI Platform

Plataforma integral de RRHH con inteligencia artificial para evaluación psicológica, clima laboral y prevención de burnout.

## 🚀 Características

- ✅ Evaluaciones psicológicas automatizadas con IA conversacional
- 📊 Dashboard de clima laboral en tiempo real
- 🎯 Predicción de burnout y rotación con ML
- 📝 Generación automática de reportes legales
- 🤖 Asistente virtual para RRHH
- 📈 Analytics predictivo con visualizaciones interactivas

## 🛠️ Stack Tecnológico

### Backend
- Node.js + Express
- PostgreSQL + Prisma ORM
- Redis (cache)
- Socket.io (real-time)

### Frontend
- React 18 + Vite
- TailwindCSS + shadcn/ui
- React Query + Zustand
- Recharts + D3.js

### IA/ML
- OpenAI GPT-4 (NLP)
- TensorFlow.js (predicción)
- Hugging Face Transformers (análisis de sentimiento)
- LangChain (RAG legal)

## 📦 Instalación

```bash
# Clonar repositorio
git clone <repo-url>
cd hrmind-ai-platform

# Instalar dependencias
npm run install-all

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar migraciones
cd backend && npm run migrate

# Iniciar en modo desarrollo
npm run dev
```

## 🔧 Scripts Disponibles

```bash
npm run dev              # Ejecutar backend + frontend
npm run build            # Build completo
npm run test             # Tests
npm run lint             # Linter
npm run docker:up        # Docker compose
```

## 📚 Documentación

- [API Documentation](docs/api/README.md)
- [Architecture](docs/architecture/README.md)
- [Legal Compliance](docs/legal/README.md)

## 🤝 Contribución

Ver [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 Licencia

MIT License - Ver [LICENSE](LICENSE)
"""
create_file(base_path / "README.md", readme)

# ===== BACKEND =====

# backend/package.json
backend_package = {
    "name": "hrmind-backend",
    "version": "1.0.0",
    "main": "src/index.js",
    "type": "module",
    "scripts": {
        "dev": "nodemon src/index.js",
        "start": "node src/index.js",
        "build": "babel src -d dist",
        "test": "jest --coverage",
        "migrate": "prisma migrate dev",
        "seed": "node scripts/seeders/seed.js",
        "lint": "eslint src"
    },
    "dependencies": {
        "express": "^4.18.2",
        "cors": "^2.8.5",
        "helmet": "^7.1.0",
        "compression": "^1.7.4",
        "dotenv": "^16.3.1",
        "@prisma/client": "^5.7.0",
        "prisma": "^5.7.0",
        "jsonwebtoken": "^9.0.2",
        "bcrypt": "^5.1.1",
        "zod": "^3.22.4",
        "express-validator": "^7.0.1",
        "socket.io": "^4.6.1",
        "redis": "^4.6.11",
        "ioredis": "^5.3.2",
        "bull": "^4.12.0",
        "openai": "^4.24.1",
        "@anthropic-ai/sdk": "^0.10.0",
        "langchain": "^0.1.0",
        "@langchain/openai": "^0.0.12",
        "@tensorflow/tfjs-node": "^4.15.0",
        "nodemailer": "^6.9.7",
        "multer": "^1.4.5-lts.1",
        "aws-sdk": "^2.1517.0",
        "pdfkit": "^0.13.0",
        "stripe": "^14.9.0",
        "winston": "^3.11.0",
        "express-rate-limit": "^7.1.5",
        "morgan": "^1.10.0"
    },
    "devDependencies": {
        "nodemon": "^3.0.2",
        "@babel/cli": "^7.23.4",
        "@babel/core": "^7.23.6",
        "@babel/preset-env": "^7.23.6",
        "jest": "^29.7.0",
        "supertest": "^6.3.3",
        "eslint": "^8.56.0"
    }
}
create_file(base_path / "backend/package.json", json.dumps(backend_package, indent=2))

# backend/src/index.js
backend_index = """import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import routes from './api/routes/index.js';
import { errorHandler } from './api/middlewares/errorHandler.js';
import { logger } from './utils/logger.js';
import { initializeRedis } from './config/redis.js';
import { initializeSocketIO } from './config/socket.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.VITE_API_URL || '*' }
});

// Middlewares
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Initialize services
await initializeRedis();
initializeSocketIO(io);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  logger.info(`🚀 HRMind AI Backend running on port ${PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV}`);
});

export { app, io };
"""
create_file(base_path / "backend/src/index.js", backend_index)

# backend/src/api/routes/index.js
backend_routes = """import express from 'express';
import authRoutes from './auth.routes.js';
import evaluationRoutes from './evaluation.routes.js';
import climateRoutes from './climate.routes.js';
import burnoutRoutes from './burnout.routes.js';
import aiRoutes from './ai.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/evaluations', evaluationRoutes);
router.use('/climate', climateRoutes);
router.use('/burnout', burnoutRoutes);
router.use('/ai', aiRoutes);

export default router;
"""
create_file(base_path / "backend/src/api/routes/index.js", backend_routes)

# backend/src/services/ai/nlpService.js
nlp_service = """import OpenAI from 'openai';
import { Anthropic } from '@anthropic-ai/sdk';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export class NLPService {
  /**
   * Analiza respuestas de evaluaciones psicológicas
   */
  async analyzeEvaluationResponses(responses) {
    const prompt = `Analiza las siguientes respuestas de evaluación psicológica y proporciona:
    1. Perfil de personalidad (Big Five)
    2. Indicadores de riesgo
    3. Recomendaciones para el puesto

    Respuestas: ${JSON.stringify(responses)}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    return completion.choices[0].message.content;
  }

  /**
   * Análisis de sentimiento en feedback
   */
  async analyzeSentiment(text) {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: `Analiza el sentimiento del siguiente texto de clima laboral. 
        Responde en JSON con: sentiment (positive/negative/neutral), score (0-1), key_themes (array).
        
        Texto: "${text}"`
      }]
    });

    return JSON.parse(message.content[0].text);
  }

  /**
   * Generación de preguntas de entrevista con IA
   */
  async generateInterviewQuestions(jobDescription, competencies) {
    const prompt = `Genera 10 preguntas de entrevista basadas en:
    Descripción del puesto: ${jobDescription}
    Competencias clave: ${competencies.join(', ')}
    
    Las preguntas deben evaluar: habilidades técnicas, soft skills, y fit cultural.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "user", content: prompt }],
    });

    return completion.choices[0].message.content;
  }
}

export default new NLPService();
"""
create_file(base_path / "backend/src/services/ai/nlpService.js", nlp_service)

# backend/src/services/ai/predictionService.js
prediction_service = """import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../utils/logger.js';

export class PredictionService {
  constructor() {
    this.turnoverModel = null;
    this.burnoutModel = null;
  }

  /**
   * Carga modelos pre-entrenados
   */
  async loadModels() {
    try {
      this.turnoverModel = await tf.loadLayersModel('file://./ai-models/trained-models/turnover_model.json');
      this.burnoutModel = await tf.loadLayersModel('file://./ai-models/trained-models/burnout_model.json');
      logger.info('✅ Modelos ML cargados exitosamente');
    } catch (error) {
      logger.error('Error cargando modelos:', error);
    }
  }

  /**
   * Predice riesgo de rotación de empleado
   */
  async predictTurnoverRisk(employeeData) {
    const features = this.preprocessEmployeeData(employeeData);
    const tensor = tf.tensor2d([features]);
    const prediction = this.turnoverModel.predict(tensor);
    const riskScore = (await prediction.data())[0];

    return {
      riskScore: riskScore * 100,
      riskLevel: this.getRiskLevel(riskScore),
      recommendations: this.getTurnoverRecommendations(riskScore, employeeData)
    };
  }

  /**
   * Predice riesgo de burnout
   */
  async predictBurnoutRisk(metrics) {
    const features = [
      metrics.workload_score,
      metrics.stress_level,
      metrics.work_hours_per_week,
      metrics.job_satisfaction,
      metrics.work_life_balance,
      metrics.support_from_manager,
      metrics.months_in_position
    ];

    const tensor = tf.tensor2d([features]);
    const prediction = this.burnoutModel.predict(tensor);
    const riskScore = (await prediction.data())[0];

    return {
      riskScore: riskScore * 100,
      riskLevel: this.getRiskLevel(riskScore),
      criticalFactors: this.identifyCriticalFactors(features),
      interventions: this.getInterventionPlan(riskScore)
    };
  }

  preprocessEmployeeData(data) {
    return [
      data.tenure_months / 120,
      data.age / 70,
      data.salary / 150000,
      data.satisfaction_score / 10,
      data.performance_score / 5,
      data.projects_count / 20,
      data.overtime_hours / 40,
      data.training_hours / 100
    ];
  }

  getRiskLevel(score) {
    if (score > 0.7) return 'ALTO';
    if (score > 0.4) return 'MEDIO';
    return 'BAJO';
  }

  getTurnoverRecommendations(score, data) {
    const recommendations = [];
    
    if (score > 0.6) {
      recommendations.push('Realizar entrevista de retención inmediata');
      recommendations.push('Revisar compensación y beneficios');
      recommendations.push('Evaluar carga de trabajo y balance');
    }
    
    if (data.satisfaction_score < 6) {
      recommendations.push('Plan de desarrollo profesional');
    }
    
    return recommendations;
  }

  identifyCriticalFactors(features) {
    const factors = [
      'Carga de trabajo',
      'Nivel de estrés',
      'Horas laborales',
      'Satisfacción laboral',
      'Balance vida-trabajo',
      'Soporte gerencial',
      'Tiempo en posición'
    ];

    return features
      .map((value, idx) => ({ factor: factors[idx], value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }

  getInterventionPlan(score) {
    if (score > 0.7) {
      return [
        'Reducción inmediata de carga laboral',
        'Sesiones con psicólogo organizacional',
        'Evaluar reubicación o rotación de puesto',
        'Licencia médica si es necesario'
      ];
    }
    
    if (score > 0.4) {
      return [
        'Monitoreo semanal de métricas',
        'Sesiones de coaching',
        'Flexibilidad horaria',
        'Actividades de bienestar'
      ];
    }
    
    return ['Mantenimiento preventivo', 'Check-ins mensuales'];
  }
}

export default new PredictionService();
"""
create_file(base_path / "backend/src/services/ai/predictionService.js", prediction_service)

# backend/src/config/database.js
database_config = """import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
});

// Middleware para logging
prisma.$use(async (params, next) => {
  const before = Date.now();
  const result = await next(params);
  const after = Date.now();
  
  logger.debug(`Query ${params.model}.${params.action} took ${after - before}ms`);
  
  return result;
});

export { prisma };
"""
create_file(base_path / "backend/src/config/database.js", database_config)

# backend/src/utils/logger.js
logger_util = """import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export { logger };
"""
create_file(base_path / "backend/src/utils/logger.js", logger_util)

# backend/prisma/schema.prisma
prisma_schema = """datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id            String   @id @default(uuid())
  email         String   @unique
  password      String
  firstName     String
  lastName      String
  role          Role     @default(EMPLOYEE)
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  evaluations   Evaluation[]
  climateSurveys ClimateSurvey[]
  burnoutMetrics BurnoutMetric[]
}

model Company {
  id          String   @id @default(uuid())
  name        String
  industry    String
  size        Int
  country     String   @default("CO")
  createdAt   DateTime @default(now())
  
  users       User[]
  evaluations Evaluation[]
}

model Evaluation {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  companyId   String
  company     Company  @relation(fields: [companyId], references: [id])
  type        EvaluationType
  status      EvaluationStatus @default(PENDING)
  responses   Json
  aiAnalysis  Json?
  score       Float?
  createdAt   DateTime @default(now())
  completedAt DateTime?
}

model ClimateSurvey {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  responses   Json
  sentiment   String?
  score       Float
  createdAt   DateTime @default(now())
}

model BurnoutMetric {
  id              String   @id @default(uuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  workloadScore   Float
  stressLevel     Float
  workHours       Float
  satisfaction    Float
  workLifeBalance Float
  riskScore       Float
  riskLevel       RiskLevel
  createdAt       DateTime @default(now())
}

enum Role {
  ADMIN
  HR_MANAGER
  EMPLOYEE
}

enum EvaluationType {
  PERSONALITY
  TECHNICAL
  CULTURAL_FIT
  PERFORMANCE
}

enum EvaluationStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  EXPIRED
}

enum RiskLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}
"""
create_file(base_path / "backend/prisma/schema.prisma", prisma_schema)

# ===== FRONTEND =====

# frontend/package.json
frontend_package = {
    "name": "hrmind-frontend",
    "version": "1.0.0",
    "type": "module",
    "scripts": {
        "dev": "vite",
        "build": "vite build",
        "preview": "vite preview",
        "test": "vitest",
        "lint": "eslint src"
    },
    "dependencies": {
        "react": "^18.2.0",
        "react-dom": "^18.2.0",
        "react-router-dom": "^6.21.1",
        "@tanstack/react-query": "^5.17.0",
        "zustand": "^4.4.7",
        "axios": "^1.6.2",
        "socket.io-client": "^4.6.1",
        "recharts": "^2.10.3",
        "d3": "^7.8.5",
        "react-hook-form": "^7.49.2",
        "zod": "^3.22.4",
        "@hookform/resolvers": "^3.3.3",
        "date-fns": "^3.0.6",
        "framer-motion": "^10.18.0",
        "react-hot-toast": "^2.4.1",
        "lucide-react": "^0.303.0",
        "class-variance-authority": "^0.7.0",
        "clsx": "^2.1.0",
        "tailwind-merge": "^2.2.0"
    },
    "devDependencies": {
        "@types/react": "^18.2.43",
        "@types/react-dom": "^18.2.17",
        "@vitejs/plugin-react": "^4.2.1",
        "vite": "^5.0.8",
        "tailwindcss": "^3.4.0",
        "autoprefixer": "^10.4.16",
        "postcss": "^8.4.32",
        "vitest": "^1.1.0",
        "eslint": "^8.56.0"
    }
}
create_file(base_path / "frontend/package.json", json.dumps(frontend_package, indent=2))

# frontend/src/App.jsx
frontend_app = """import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import Dashboard from './pages/Dashboard';
import Evaluations from './pages/Evaluations';
import Climate from './pages/Climate';
import Burnout from './pages/Burnout';
import Reports from './pages/Reports';
import Login from './pages/Login';
import ProtectedRoute from './components/Common/ProtectedRoute';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/evaluations" element={<ProtectedRoute><Evaluations /></ProtectedRoute>} />
          <Route path="/climate" element={<ProtectedRoute><Climate /></ProtectedRoute>} />
          <Route path="/burnout" element={<ProtectedRoute><Burnout /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
"""
create_file(base_path / "frontend/src/App.jsx", frontend_app)

# frontend/src/services/api.js
api_service = """import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Error en la solicitud';
    toast.error(message);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const evaluationsAPI = {
  getAll: (params) => api.get('/evaluations', { params }),
  getById: (id) => api.get(`/evaluations/${id}`),
  create: (data) => api.post('/evaluations', data),
  submit: (id, responses) => api.post(`/evaluations/${id}/submit`, { responses }),
  getAIAnalysis: (id) => api.get(`/evaluations/${id}/ai-analysis`),
};

export const climateAPI = {
  getSurveys: (params) => api.get('/climate/surveys', { params }),
  submitSurvey: (data) => api.post('/climate/surveys', data),
  getAnalytics: () => api.get('/climate/analytics'),
  getSentimentTrends: () => api.get('/climate/sentiment-trends'),
};

export const burnoutAPI = {
  getMetrics: (userId) => api.get(`/burnout/metrics/${userId}`),
  submitMetrics: (data) => api.post('/burnout/metrics', data),
  getPrediction: (userId) => api.get(`/burnout/prediction/${userId}`),
  getTeamOverview: () => api.get('/burnout/team-overview'),
};

export const aiAPI = {
  generateQuestions: (data) => api.post('/ai/generate-questions', data),
  analyzeSentiment: (text) => api.post('/ai/analyze-sentiment', { text }),
  chatAssistant: (message) => api.post('/ai/chat', { message }),
};

export default api;
"""
create_file(base_path / "frontend/src/services/api.js", api_service)

# frontend/src/pages/Dashboard.jsx
dashboard_page = """import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, TrendingUp, AlertTriangle, Activity } from 'lucide-react';
import { burnoutAPI, climateAPI, evaluationsAPI } from '../services/api';
import StatsCard from '../components/Dashboard/StatsCard';
import BurnoutChart from '../components/Dashboard/BurnoutChart';
import SentimentChart from '../components/Dashboard/SentimentChart';

export default function Dashboard() {
  const { data: burnoutData } = useQuery({
    queryKey: ['burnout-overview'],
    queryFn: burnoutAPI.getTeamOverview,
  });

  const { data: climateData } = useQuery({
    queryKey: ['climate-analytics'],
    queryFn: climateAPI.getAnalytics,
  });

  const { data: evaluationsData } = useQuery({
    queryKey: ['evaluations-stats'],
    queryFn: () => evaluationsAPI.getAll({ limit: 10 }),
  });

  const stats = [
    {
      title: 'Empleados Activos',
      value: climateData?.totalEmployees || 0,
      icon: Users,
      trend: '+12%',
      color: 'blue',
    },
    {
      title: 'Clima Laboral',
      value: `${climateData?.averageScore || 0}/10`,
      icon: TrendingUp,
      trend: '+8%',
      color: 'green',
    },
    {
      title: 'Riesgo Burnout',
      value: burnoutData?.highRiskCount || 0,
      icon: AlertTriangle,
      trend: '-3%',
      color: 'red',
    },
    {
      title: 'Evaluaciones Activas',
      value: evaluationsData?.active || 0,
      icon: Activity,
      trend: '+5%',
      color: 'purple',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard HRMind AI</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Exportar Reporte
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <StatsCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <BurnoutChart data={burnoutData?.timeline} />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <SentimentChart data={climateData?.sentimentTrends} />
        </motion.div>
      </div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-200"
      >
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          🤖 Insights de IA
        </h2>
        <ul className="space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>3 empleados con alto riesgo de rotación detectados - revisar compensación</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Clima laboral del equipo de Desarrollo bajó 15% - programar 1-on-1</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>Pico de burnout detectado en área de Ventas - implementar plan de bienestar</span>
          </li>
        </ul>
      </motion.div>
    </div>
  );
}
"""
create_file(base_path / "frontend/src/pages/Dashboard.jsx", dashboard_page)

# frontend/src/components/Dashboard/StatsCard.jsx
stats_card = """import { motion } from 'framer-motion';

export default function StatsCard({ title, value, icon: Icon, trend, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <span className={`text-sm font-medium ${trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
          {trend}
        </span>
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
"""
create_file(base_path / "frontend/src/components/Dashboard/StatsCard.jsx", stats_card)

# frontend/tailwind.config.js
tailwind_config = """/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [],
}
"""
create_file(base_path / "frontend/tailwind.config.js", tailwind_config)

# frontend/vite.config.js
vite_config = """import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
"""
create_file(base_path / "frontend/vite.config.js", vite_config)

# frontend/index.html
index_html = """<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>HRMind AI - Plataforma de RRHH con IA</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
"""
create_file(base_path / "frontend/index.html", index_html)

# frontend/src/main.jsx
main_jsx = """import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
"""
create_file(base_path / "frontend/src/main.jsx", main_jsx)

# frontend/src/styles/index.css
index_css = """@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gray-50 text-gray-900 antialiased;
  }
}
"""
create_file(base_path / "frontend/src/styles/index.css", index_css)

# ===== AI MODELS =====

# ai-models/package.json
ai_package = {
    "name": "hrmind-ai-models",
    "version": "1.0.0",
    "type": "module",
    "scripts": {
        "train:turnover": "node src/prediction/trainTurnover.js",
        "train:burnout": "node src/prediction/trainBurnout.js",
        "test:nlp": "node src/nlp/testSentiment.js"
    },
    "dependencies": {
        "@tensorflow/tfjs-node": "^4.15.0",
        "natural": "^6.10.0",
        "sentiment": "^5.0.2"
    }
}
create_file(base_path / "ai-models/package.json", json.dumps(ai_package, indent=2))

# ai-models/src/prediction/trainBurnout.js
train_burnout = """import * as tf from '@tensorflow/tfjs-node';

/**
 * Entrena modelo de predicción de burnout
 */
async function trainBurnoutModel() {
  console.log('🚀 Iniciando entrenamiento de modelo de burnout...');

  // Datos sintéticos de ejemplo (reemplazar con datos reales)
  const trainingData = generateSyntheticData(1000);
  
  const xs = tf.tensor2d(trainingData.features);
  const ys = tf.tensor2d(trainingData.labels);

  // Arquitectura del modelo
  const model = tf.sequential({
    layers: [
      tf.layers.dense({ inputShape: [7], units: 64, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.3 }),
      tf.layers.dense({ units: 32, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 16, activation: 'relu' }),
      tf.layers.dense({ units: 1, activation: 'sigmoid' }),
    ],
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy'],
  });

  // Entrenamiento
  await model.fit(xs, ys, {
    epochs: 100,
    batchSize: 32,
    validationSplit: 0.2,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(`Epoch ${epoch + 1}: loss = ${logs.loss.toFixed(4)}, acc = ${logs.acc.toFixed(4)}`);
      },
    },
  });

  // Guardar modelo
  await model.save('file://./trained-models/burnout_model');
  console.log('✅ Modelo guardado exitosamente');

  xs.dispose();
  ys.dispose();
}

function generateSyntheticData(samples) {
  const features = [];
  const labels = [];

  for (let i = 0; i < samples; i++) {
    const workload = Math.random();
    const stress = Math.random();
    const hours = Math.random();
    const satisfaction = Math.random();
    const balance = Math.random();
    const support = Math.random();
    const tenure = Math.random();

    features.push([workload, stress, hours, satisfaction, balance, support, tenure]);
    
    // Burnout si múltiples factores de riesgo
    const burnoutScore = (workload * 0.3 + stress * 0.3 + (1 - satisfaction) * 0.2 + 
                         (1 - balance) * 0.1 + (1 - support) * 0.1);
    labels.push([burnoutScore > 0.6 ? 1 : 0]);
  }

  return { features, labels };
}

trainBurnoutModel().catch(console.error);
"""
create_file(base_path / "ai-models/src/prediction/trainBurnout.js", train_burnout)

# ===== DOCKER =====

# docker-compose.yml
docker_compose = """version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: hrmind_db
      POSTGRES_USER: hrmind_user
      POSTGRES_PASSWORD: hrmind_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://hrmind_user:hrmind_pass@postgres:5432/hrmind_db
      REDIS_URL: redis://redis:6379
    depends_on:
      - postgres
      - redis
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:3000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
  redis_data:
"""
create_file(base_path / "docker-compose.yml", docker_compose)

# backend/Dockerfile
backend_dockerfile = """FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "start"]
"""
create_file(base_path / "backend/Dockerfile", backend_dockerfile)

# frontend/Dockerfile
frontend_dockerfile = """FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
"""
create_file(base_path / "frontend/Dockerfile", frontend_dockerfile)

# ===== DOCUMENTACIÓN =====

# docs/api/README.md
api_docs = """# HRMind AI - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Autenticación

Todas las rutas (excepto `/auth/login` y `/auth/register`) requieren un JWT token en el header:

```
Authorization: Bearer <token>
```

## Endpoints

### Autenticación

#### POST /auth/register
Registra un nuevo usuario.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "Juan",
  "lastName": "Pérez",
  "companyId": "uuid"
}
```

#### POST /auth/login
Inicia sesión.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "Juan",
    "role": "HR_MANAGER"
  }
}
```

### Evaluaciones

#### GET /evaluations
Obtiene todas las evaluaciones.

**Query Parameters:**
- `status`: PENDING | IN_PROGRESS | COMPLETED
- `type`: PERSONALITY | TECHNICAL | CULTURAL_FIT
- `limit`: número de resultados
- `offset`: paginación

#### POST /evaluations
Crea una nueva evaluación.

**Request Body:**
```json
{
  "userId": "uuid",
  "type": "PERSONALITY",
  "questions": []
}
```

#### POST /evaluations/:id/submit
Envía respuestas de evaluación.

**Request Body:**
```json
{
  "responses": [
    {"questionId": "q1", "answer": "Respuesta 1"},
    {"questionId": "q2", "answer": "Respuesta 2"}
  ]
}
```

#### GET /evaluations/:id/ai-analysis
Obtiene análisis de IA de una evaluación completada.

**Response:**
```json
{
  "personality": {
    "openness": 0.75,
    "conscientiousness": 0.82,
    "extraversion": 0.65,
    "agreeableness": 0.78,
    "neuroticism": 0.40
  },
  "riskIndicators": [],
  "recommendations": [
    "Candidato ideal para rol de liderazgo",
    "Alta capacidad de trabajo en equipo"
  ]
}
```

### Clima Laboral

#### GET /climate/analytics
Obtiene analíticas de clima laboral.

**Response:**
```json
{
  "averageScore": 7.8,
  "totalEmployees": 150,
  "participationRate": 0.85,
  "sentimentTrends": []
}
```

#### POST /climate/surveys
Envía encuesta de clima laboral.

**Request Body:**
```json
{
  "responses": {
    "satisfaction": 8,
    "management": 7,
    "growth": 9,
    "workload": 6,
    "feedback": "El equipo está muy motivado"
  }
}
```

### Burnout

#### GET /burnout/prediction/:userId
Obtiene predicción de burnout para un usuario.

**Response:**
```json
{
  "riskScore": 67.5,
  "riskLevel": "MEDIUM",
  "criticalFactors": [
    {"factor": "Carga de trabajo", "value": 0.85},
    {"factor": "Nivel de estrés", "value": 0.78}
  ],
  "interventions": [
    "Monitoreo semanal de métricas",
    "Sesiones de coaching"
  ]
}
```

#### POST /burnout/metrics
Registra métricas de burnout.

**Request Body:**
```json
{
  "workloadScore": 7.5,
  "stressLevel": 6.8,
  "workHours": 50,
  "satisfaction": 7.0,
  "workLifeBalance": 5.5
}
```

### IA Asistente

#### POST /ai/generate-questions
Genera preguntas de entrevista con IA.

**Request Body:**
```json
{
  "jobDescription": "Desarrollador Full Stack Senior",
  "competencies": ["React", "Node.js", "Liderazgo"]
}
```

#### POST /ai/analyze-sentiment
Analiza sentimiento de texto.

**Request Body:**
```json
{
  "text": "Me siento muy motivado con el nuevo proyecto"
}
```

**Response:**
```json
{
  "sentiment": "positive",
  "score": 0.92,
  "key_themes": ["motivación", "proyecto"]
}
```

## Códigos de Estado

- `200 OK`: Solicitud exitosa
- `201 Created`: Recurso creado exitosamente
- `400 Bad Request`: Datos de entrada inválidos
- `401 Unauthorized`: Token inválido o ausente
- `403 Forbidden`: Sin permisos
- `404 Not Found`: Recurso no encontrado
- `500 Internal Server Error`: Error del servidor

## Rate Limiting

- 100 requests por hora por IP
- 1000 requests por hora para usuarios autenticados
"""
create_file(base_path / "docs/api/README.md", api_docs)

# docs/architecture/README.md
architecture_docs = """# Arquitectura HRMind AI

## Stack Tecnológico

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Base de datos**: PostgreSQL 16 con Prisma ORM
- **Cache**: Redis
- **Real-time**: Socket.io
- **Colas**: Bull (Redis-based)

### Frontend
- **Framework**: React 18
- **Build tool**: Vite
- **Estado**: Zustand + React Query
- **Estilos**: TailwindCSS
- **Gráficos**: Recharts + D3.js
- **Animaciones**: Framer Motion

### IA/ML
- **LLMs**: OpenAI GPT-4, Anthropic Claude
- **ML Framework**: TensorFlow.js
- **NLP**: Hugging Face Transformers
- **RAG**: LangChain

## Diagrama de Arquitectura

```
┌─────────────────┐
│   Frontend      │
│   (React)       │
└────────┬────────┘
         │
         │ HTTPS
         │
┌────────▼────────┐
│   API Gateway   │
│   (Express)     │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│ Redis │ │ Socket  │
│ Cache │ │ IO      │
└───────┘ └─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼────┐ ┌─▼──────┐
│ Prisma │ │ AI     │
│ +PG    │ │ Models │
└────────┘ └────────┘
```

## Módulos Principales

### 1. Sistema de Evaluaciones
- Creación dinámica de tests
- Entrevistas asistidas por IA
- Scoring automático
- Reportes psicológicos

### 2. Clima Laboral
- Encuestas periódicas
- Análisis de sentimiento NLP
- Dashboards interactivos
- Alertas automáticas

### 3. Prevención de Burnout
- Recolección de métricas
- Modelos predictivos ML
- Intervenciones automatizadas
- Seguimiento continuo

### 4. Motor de IA
- Procesamiento de lenguaje natural
- Modelos de predicción
- Generación de contenido
- Recomendaciones inteligentes

## Flujo de Datos

1. **Input**: Usuario interactúa con frontend
2. **Validación**: Express middlewares validan datos
3. **Procesamiento**: Servicios de negocio ejecutan lógica
4. **IA**: Modelos procesan y predicen
5. **Persistencia**: Prisma guarda en PostgreSQL
6. **Cache**: Redis almacena resultados frecuentes
7. **Output**: Frontend recibe respuesta estructurada

## Seguridad

- JWT para autenticación
- Bcrypt para passwords
- Helmet para headers HTTP
- Rate limiting
- Validación con Zod
- Sanitización de inputs
- CORS configurado

## Escalabilidad

- Arquitectura de microservicios preparada
- Cache en múltiples capas
- Colas para tareas pesadas
- WebSockets para real-time
- Containerización con Docker
- Orquestación con Kubernetes
"""
create_file(base_path / "docs/architecture/README.md", architecture_docs)

print("\n" + "="*60)
print("✅ ¡Proyecto HRMind AI creado exitosamente!")
print("="*60)
print(f"\n📁 Ubicación: {base_path.absolute()}\n")
print("🚀 Próximos pasos:\n")
print("1. cd hrmind-ai-platform")
print("2. npm run install-all")
print("3. cp .env.example .env")
print("4. Configurar variables de entorno en .env")
print("5. cd backend && npx prisma migrate dev")
print("6. npm run dev")
print("\n📚 Documentación:")
print(f"   - API: docs/api/README.md")
print(f"   - Arquitectura: docs/architecture/README.md")
print("\n💡 Características principales:")
print("   ✓ Evaluaciones psicológicas con IA")
print("   ✓ Dashboard de clima laboral")
print("   ✓ Predicción de burnout con ML")
print("   ✓ Asistente IA para RRHH")
print("   ✓ Reportes automáticos")
print("\n🎯 ¡Buena suerte con tu proyecto!")
print("="*60)