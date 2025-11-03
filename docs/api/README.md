# HRMind AI - API Documentation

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
