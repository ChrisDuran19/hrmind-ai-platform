import { useState, useEffect } from 'react';
import {
  CloudSun,
  TrendingUp,
  TrendingDown,
  Smile,
  Frown,
  Meh,
  ThumbsUp,
  MessageSquare,
  Users,
  Building2,
  Send,
  X,
  BarChart3,
  Activity,
  AlertCircle,
  Star,
  Target,
  Zap,
  Coffee,
  Award,
  Clock,
  Brain,
  ChevronRight,
  Search,
  RefreshCw,
  Sparkles,
  Heart,
  Eye,
  TrendingDown as TrendDown
} from 'lucide-react';

const Climate = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [showSurveyModal, setShowSurveyModal] = useState(false);
  const [climateData, setClimateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [surveyForm, setSurveyForm] = useState({
    satisfaction: 5,
    workLifeBalance: 5,
    environment: 5,
    leadership: 5,
    comment: ''
  });

  useEffect(() => {
    fetchClimateData();
  }, [selectedPeriod, selectedDepartment]);

  const fetchClimateData = async () => {
    try {
      setLoading(true);
      setError(null);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setClimateData(getMockData());
    } catch (err) {
      console.error('Error fetching climate data:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setClimateData(getMockData());
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchClimateData();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const getMockData = () => ({
    overall: {
      score: 8.4,
      trend: 5.2,
      responses: 156,
      departments: 8,
      participationRate: 87.5,
      lastUpdate: new Date().toISOString()
    },
    sentiments: {
      positive: 68,
      neutral: 22,
      negative: 10
    },
    categories: [
      { name: 'Satisfacción General', score: 8.4, trend: 5, color: 'blue', icon: 'Smile', responses: 156 },
      { name: 'Equilibrio Vida-Trabajo', score: 7.8, trend: -2, color: 'purple', icon: 'Coffee', responses: 142 },
      { name: 'Ambiente de Trabajo', score: 8.7, trend: 8, color: 'green', icon: 'Users', responses: 151 },
      { name: 'Liderazgo', score: 8.2, trend: 3, color: 'orange', icon: 'Award', responses: 138 },
      { name: 'Desarrollo Profesional', score: 7.5, trend: -5, color: 'pink', icon: 'Target', responses: 145 },
      { name: 'Comunicación', score: 8.0, trend: 6, color: 'cyan', icon: 'MessageSquare', responses: 149 },
      { name: 'Reconocimiento', score: 7.9, trend: 4, color: 'yellow', icon: 'Star', responses: 134 },
      { name: 'Recursos y Herramientas', score: 8.3, trend: 7, color: 'indigo', icon: 'Zap', responses: 140 }
    ],
    departments: [
      { name: 'Tecnología', score: 8.8, responses: 45, sentiment: 'positive', employees: 52, participation: 86.5, trend: 6 },
      { name: 'Diseño', score: 8.5, responses: 20, sentiment: 'positive', employees: 23, participation: 87.0, trend: 4 },
      { name: 'Producto', score: 7.9, responses: 28, sentiment: 'neutral', employees: 32, participation: 87.5, trend: -2 },
      { name: 'Ventas', score: 7.2, responses: 35, sentiment: 'neutral', employees: 41, participation: 85.4, trend: -5 },
      { name: 'RRHH', score: 9.1, responses: 15, sentiment: 'positive', employees: 17, participation: 88.2, trend: 9 },
      { name: 'Marketing', score: 7.8, responses: 13, sentiment: 'neutral', employees: 15, participation: 86.7, trend: 3 }
    ],
    recentFeedback: [
      {
        id: 1,
        author: 'Ana García',
        avatar: '👩‍💼',
        department: 'Tecnología',
        comment: 'El ambiente de trabajo ha mejorado significativamente. El equipo está más motivado y las nuevas políticas de flexibilidad están funcionando muy bien.',
        sentiment: 'positive',
        date: '2025-10-08',
        likes: 12,
        category: 'Ambiente de Trabajo',
        verified: true
      },
      {
        id: 2,
        author: 'Juan Martínez',
        avatar: '👨‍💻',
        department: 'Producto',
        comment: 'Necesitamos más flexibilidad en los horarios para mejorar el balance vida-trabajo. Hay días donde la carga es muy alta.',
        sentiment: 'neutral',
        date: '2025-10-07',
        likes: 8,
        category: 'Equilibrio Vida-Trabajo',
        verified: true
      },
      {
        id: 3,
        author: 'María López',
        avatar: '👩‍🔬',
        department: 'RRHH',
        comment: 'Excelente iniciativa con los programas de desarrollo profesional. Me siento valorada y con oportunidades de crecimiento.',
        sentiment: 'positive',
        date: '2025-10-06',
        likes: 15,
        category: 'Desarrollo Profesional',
        verified: true
      }
    ],
    timeline: [
      { period: 'Mayo', score: 7.8, responses: 142, sentiment: { positive: 62, neutral: 26, negative: 12 } },
      { period: 'Junio', score: 8.0, responses: 148, sentiment: { positive: 64, neutral: 24, negative: 12 } },
      { period: 'Julio', score: 8.1, responses: 151, sentiment: { positive: 65, neutral: 23, negative: 12 } },
      { period: 'Agosto', score: 7.9, responses: 145, sentiment: { positive: 63, neutral: 25, negative: 12 } },
      { period: 'Sept', score: 8.2, responses: 153, sentiment: { positive: 66, neutral: 23, negative: 11 } },
      { period: 'Oct', score: 8.4, responses: 156, sentiment: { positive: 68, neutral: 22, negative: 10 } }
    ],
    insights: [
      {
        id: 1,
        type: 'positive',
        title: 'Tendencia Positiva',
        description: 'El clima laboral ha mejorado 5.2% en el último mes',
        priority: 'low'
      },
      {
        id: 2,
        type: 'warning',
        title: 'Atención Requerida',
        description: 'El equilibrio vida-trabajo bajó 2% en Ventas',
        priority: 'medium'
      },
      {
        id: 3,
        type: 'positive',
        title: 'Reconocimiento Alto',
        description: 'RRHH lidera con 9.1 de satisfacción general',
        priority: 'low'
      }
    ]
  });

  const getSentimentIcon = (sentiment) => {
    if (sentiment === 'positive') return Smile;
    if (sentiment === 'negative') return Frown;
    return Meh;
  };

  const getSentimentClasses = (sentiment) => {
    const classes = {
      positive: { 
        bg: 'bg-green-100', 
        text: 'text-green-600', 
        border: 'border-green-200', 
        icon: 'text-green-600' 
      },
      neutral: { 
        bg: 'bg-yellow-100', 
        text: 'text-yellow-600', 
        border: 'border-yellow-200', 
        icon: 'text-yellow-600' 
      },
      negative: { 
        bg: 'bg-red-100', 
        text: 'text-red-600', 
        border: 'border-red-200', 
        icon: 'text-red-600' 
      }
    };
    return classes[sentiment] || classes.neutral;
  };

  const getCategoryIcon = (iconName) => {
    const icons = {
      Smile, Coffee, Users, Award, Target, MessageSquare, Star, Zap
    };
    return icons[iconName] || Star;
  };

  const handleSurveySubmit = (e) => {
    e.preventDefault();
    console.log('Survey submitted:', surveyForm);
    setShowSurveyModal(false);
    setSurveyForm({
      satisfaction: 5,
      workLifeBalance: 5,
      environment: 5,
      leadership: 5,
      comment: ''
    });
  };

  if (loading && !climateData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-8 border-transparent border-t-blue-500 border-r-purple-500 animate-spin" />
            <div className="absolute inset-3 rounded-full border-8 border-transparent border-t-pink-500 animate-spin" style={{ animationDirection: 'reverse' }} />
          </div>
          <p className="text-gray-600 font-semibold text-lg animate-pulse">
            Analizando clima laboral...
          </p>
        </div>
      </div>
    );
  }

  if (error && !climateData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error al cargar datos</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchClimateData}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const data = climateData || getMockData();

  const filteredFeedback = data.recentFeedback.filter(f => 
    f.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDepartments = data.departments.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <CloudSun className="w-10 h-10 text-blue-600" />
              <h1 className="text-4xl md:text-5xl font-black">
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Clima Laboral
                </span>
              </h1>
            </div>
            <p className="text-gray-600 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Monitorea y mejora el ambiente de trabajo
            </p>
            
            <div className="mt-6 flex gap-2 flex-wrap">
              {[
                { id: 'overview', label: 'Vista General', icon: BarChart3 },
                { id: 'departments', label: 'Departamentos', icon: Building2 },
                { id: 'feedback', label: 'Comentarios', icon: MessageSquare },
                { id: 'insights', label: 'Insights IA', icon: Brain }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'bg-white/80 text-gray-700 hover:bg-white border-2 border-gray-200'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-xl font-medium text-gray-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all outline-none w-48"
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2.5 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all outline-none cursor-pointer"
            >
              <option value="week">Última semana</option>
              <option value="month">Último mes</option>
              <option value="quarter">Último trimestre</option>
              <option value="year">Último año</option>
            </select>
            
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-3 bg-white/80 backdrop-blur-sm border-2 border-gray-200 text-gray-700 rounded-xl hover:border-gray-300 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            
            <button
              onClick={() => setShowSurveyModal(true)}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl transition-all flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
              Enviar Encuesta
            </button>
          </div>
        </div>
      </div>

      {/* Contenido según pestaña */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Overall Score Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-3xl shadow-2xl p-6 md:p-8 text-white">
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-1">
                <div className="flex items-center gap-3 mb-4">
                  <CloudSun className="w-10 h-10" />
                  <h2 className="text-2xl font-bold">Clima General</h2>
                </div>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-7xl font-black">{data.overall.score}</span>
                  <span className="text-3xl mb-3 font-bold">/10</span>
                </div>
                <div className="flex items-center gap-2">
                  {data.overall.trend >= 0 ? (
                    <TrendingUp className="w-6 h-6" />
                  ) : (
                    <TrendingDown className="w-6 h-6" />
                  )}
                  <span className="text-lg font-semibold">
                    {data.overall.trend >= 0 ? '+' : ''}{data.overall.trend}% vs anterior
                  </span>
                </div>
              </div>
              
              <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { icon: Users, value: data.overall.responses, label: 'Respuestas' },
                  { icon: Building2, value: data.overall.departments, label: 'Departamentos' },
                  { icon: ThumbsUp, value: `${data.sentiments.positive}%`, label: 'Positivo' },
                  { icon: Activity, value: `${data.overall.participationRate}%`, label: 'Participación' },
                  { icon: TrendingUp, value: '+5.2%', label: 'Mejora' },
                  { icon: Star, value: '9.1', label: 'Máximo Score' }
                ].map((stat, idx) => (
                  <div
                    key={stat.label}
                    className="bg-white/20 backdrop-blur-lg rounded-2xl p-5 border border-white/30 hover:bg-white/30 transition-all cursor-pointer"
                  >
                    <stat.icon className="w-8 h-8 mb-3" />
                    <p className="text-4xl font-black mb-1">{stat.value}</p>
                    <p className="text-white/90 text-sm font-medium">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.categories.map((category, idx) => {
              const Icon = getCategoryIcon(category.icon);
              return (
                <div
                  key={category.name}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-${category.color}-100`}>
                      <Icon className={`w-6 h-6 text-${category.color}-600`} />
                    </div>
                    <div className="flex items-center gap-1">
                      {category.trend >= 0 ? (
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      )}
                      <span className={`text-sm font-bold ${category.trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {category.trend >= 0 ? '+' : ''}{category.trend}%
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{category.name}</h3>
                  <div className="flex items-end gap-2 mb-3">
                    <span className="text-4xl font-black text-gray-900">{category.score}</span>
                    <span className="text-xl text-gray-500 mb-1">/10</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`bg-${category.color}-500 h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${category.score * 10}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{category.responses} respuestas</p>
                </div>
              );
            })}
          </div>

          {/* Sentiment Distribution */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500" />
              Distribución de Sentimientos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Positivo', value: data.sentiments.positive, color: 'green', icon: Smile },
                { label: 'Neutral', value: data.sentiments.neutral, color: 'yellow', icon: Meh },
                { label: 'Negativo', value: data.sentiments.negative, color: 'red', icon: Frown }
              ].map((sentiment) => (
                <div key={sentiment.label} className="text-center">
                  <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-${sentiment.color}-100 mb-4`}>
                    <sentiment.icon className={`w-10 h-10 text-${sentiment.color}-600`} />
                  </div>
                  <p className="text-5xl font-black text-gray-900 mb-2">{sentiment.value}%</p>
                  <p className="text-gray-600 font-semibold">{sentiment.label}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                    <div
                      className={`bg-${sentiment.color}-500 h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${sentiment.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepartments.map((dept) => {
            const SentimentIcon = getSentimentIcon(dept.sentiment);
            const sentimentClasses = getSentimentClasses(dept.sentiment);
            return (
              <div
                key={dept.name}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{dept.name}</h3>
                    <p className="text-sm text-gray-600">{dept.employees} empleados</p>
                  </div>
                  <div className={`p-2 rounded-lg ${sentimentClasses.bg}`}>
                    <SentimentIcon className={`w-6 h-6 ${sentimentClasses.icon}`} />
                  </div>
                </div>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-5xl font-black text-gray-900">{dept.score}</span>
                  <span className="text-2xl text-gray-500 mb-2">/10</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Participación</span>
                    <span className="font-bold text-gray-900">{dept.participation}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${dept.participation}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm text-gray-600">{dept.responses} respuestas</span>
                    <div className="flex items-center gap-1">
                      {dept.trend >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={`text-sm font-bold ${dept.trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {dept.trend >= 0 ? '+' : ''}{dept.trend}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {filteredFeedback.map((feedback) => {
            const sentimentClasses = getSentimentClasses(feedback.sentiment);
            const SentimentIcon = getSentimentIcon(feedback.sentiment);
            return (
              <div
                key={feedback.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{feedback.avatar}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-gray-900">{feedback.author}</h4>
                          {feedback.verified && (
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs">✓</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{feedback.department}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-lg ${sentimentClasses.bg} flex items-center gap-2`}>
                        <SentimentIcon className={`w-4 h-4 ${sentimentClasses.icon}`} />
                        <span className={`text-sm font-semibold capitalize ${sentimentClasses.text}`}>
                          {feedback.sentiment}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">{feedback.comment}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors">
                          <Heart className="w-5 h-5" />
                          <span className="font-semibold">{feedback.likes}</span>
                        </button>
                        <span className="px-3 py-1 bg-gray-100 rounded-lg text-sm font-medium text-gray-700">
                          {feedback.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        {feedback.date}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.insights.map((insight) => (
            <div
              key={insight.id}
              className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 ${
                insight.type === 'positive' ? 'border-green-200' : 'border-yellow-200'
              } hover:shadow-xl transition-all`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={`p-3 rounded-xl ${
                  insight.type === 'positive' ? 'bg-green-100' : 'bg-yellow-100'
                }`}>
                  {insight.type === 'positive' ? (
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-yellow-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-2">{insight.title}</h3>
                  <p className="text-gray-600 text-sm">{insight.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                  insight.priority === 'low' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {insight.priority === 'low' ? 'Prioridad Baja' : 'Prioridad Media'}
                </span>
                <button className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1">
                  Ver más
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
            <Brain className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Análisis IA</h3>
            <p className="text-white/90 mb-4">
              Obtén insights personalizados basados en el análisis de tendencias y patrones del clima laboral.
            </p>
            <button className="px-4 py-2 bg-white text-purple-600 rounded-xl font-semibold hover:shadow-lg transition-all">
              Generar Reporte IA
            </button>
          </div>
        </div>
      )}

      {/* Survey Modal */}
      {showSurveyModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setShowSurveyModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Encuesta de Clima Laboral</h2>
                  <p className="text-white/90">Tu opinión nos ayuda a mejorar</p>
                </div>
                <button
                  onClick={() => setShowSurveyModal(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSurveySubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-gray-900 font-bold mb-3">
                  Satisfacción General
                  <span className="ml-2 text-blue-600 text-2xl">{surveyForm.satisfaction}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={surveyForm.satisfaction}
                  onChange={(e) => setSurveyForm({...surveyForm, satisfaction: parseInt(e.target.value)})}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>Muy insatisfecho</span>
                  <span>Muy satisfecho</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-900 font-bold mb-3">
                  Equilibrio Vida-Trabajo
                  <span className="ml-2 text-purple-600 text-2xl">{surveyForm.workLifeBalance}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={surveyForm.workLifeBalance}
                  onChange={(e) => setSurveyForm({...surveyForm, workLifeBalance: parseInt(e.target.value)})}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>Muy mal</span>
                  <span>Excelente</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-900 font-bold mb-3">
                  Ambiente de Trabajo
                  <span className="ml-2 text-green-600 text-2xl">{surveyForm.environment}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={surveyForm.environment}
                  onChange={(e) => setSurveyForm({...surveyForm, environment: parseInt(e.target.value)})}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>Muy negativo</span>
                  <span>Muy positivo</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-900 font-bold mb-3">
                  Liderazgo
                  <span className="ml-2 text-orange-600 text-2xl">{surveyForm.leadership}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={surveyForm.leadership}
                  onChange={(e) => setSurveyForm({...surveyForm, leadership: parseInt(e.target.value)})}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-2">
                  <span>Muy malo</span>
                  <span>Excelente</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-900 font-bold mb-3">
                  Comentarios adicionales (opcional)
                </label>
                <textarea
                  value={surveyForm.comment}
                  onChange={(e) => setSurveyForm({...surveyForm, comment: e.target.value})}
                  placeholder="Comparte tus sugerencias para mejorar el ambiente laboral..."
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all outline-none resize-none"
                  rows={4}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSurveyModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Enviar Encuesta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Climate;