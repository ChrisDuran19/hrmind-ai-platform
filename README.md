# 🧠 HRMind AI Platform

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
