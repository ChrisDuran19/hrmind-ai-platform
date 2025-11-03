import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, TrendingUp, AlertTriangle, Activity, Award, Calendar, Clock,
  ArrowUp, ArrowDown, Flame, CheckCircle, XCircle, BarChart3,
  Sparkles, Zap, Heart, Bell, Download, Plus, ChevronRight,
  Eye, Send, Coffee, Smile, X, RefreshCw, Search, Building2, Brain, Shield, Star
} from 'lucide-react';

const API_URL = 'http://localhost:3000/api';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, type: 'bot', content: '¡Hola! Soy el asistente IA HRMind. ¿Cómo puedo ayudarte?', timestamp: new Date() }
  ]);
  const [userMessage, setUserMessage] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [selectedPeriod]);

  const getToken = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    console.log('🔑 Token obtenido:', token ? '✓ Encontrado' : '✗ No encontrado');
    return token;
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();

      if (!token) {
        setError('No hay token de autenticación. Por favor inicia sesión.');
        setLoading(false);
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      console.log('📥 Cargando dashboard con periodo:', selectedPeriod);
      console.log('🔗 URL:', `${API_URL}/dashboard?period=${selectedPeriod}`);
      
      const response = await fetch(`${API_URL}/dashboard?period=${selectedPeriod}`, { headers });

      console.log('📡 Respuesta status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error response:', errorData);

        if (response.status === 401) {
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          throw new Error('Sesión expirada. Token inválido. Por favor inicia sesión nuevamente.');
        }
        if (response.status === 400) {
          throw new Error(`Error de validación: ${errorData.message || errorData.error || 'Solicitud inválida'}`);
        }
        if (response.status === 404) {
          throw new Error('Endpoint del dashboard no encontrado.');
        }
        throw new Error(`Error ${response.status}: ${errorData.message || response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Datos recibidos:', result);
      
      if (result.success && result.data) {
        setData(result.data);
      } else if (result.data) {
        setData(result.data);
      } else {
        throw new Error('Formato de respuesta inválido del servidor');
      }
    } catch (err) {
      console.error('Error completo:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboard();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const sendMessage = () => {
    if (!userMessage.trim()) return;

    const newMessage = {
      id: Date.now(),
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, newMessage]);
    const msg = userMessage;
    setUserMessage('');

    setTimeout(() => {
      const response = generateBotResponse(msg, data);
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        content: response,
        timestamp: new Date()
      }]);
    }, 800);
  };

  const generateBotResponse = (message, dashboardData) => {
    const msg = message.toLowerCase();
    
    if (!dashboardData) {
      return 'Por favor espera a que carguen los datos del dashboard.';
    }

    const { stats = {}, trends = {} } = dashboardData;

    if (msg.includes('clima')) {
      const climate = stats.climateScore || 'N/A';
      const climateTrend = trends.climate || 0;
      return `El clima laboral actual es de ${climate}/10 con una tendencia del ${climateTrend > 0 ? '+' : ''}${climateTrend}%.`;
    }
    if (msg.includes('burnout')) {
      const burnout = stats.burnoutRisk || 'N/A';
      const burnoutTrend = trends.burnout || 0;
      return `El riesgo de burnout actual es del ${burnout}% con una tendencia del ${burnoutTrend > 0 ? '+' : ''}${burnoutTrend}%.`;
    }
    if (msg.includes('evaluaciones')) {
      const pending = stats.evaluationsPending || 0;
      return `Hay ${pending} evaluaciones pendientes de realizar.`;
    }
    if (msg.includes('empleados')) {
      const total = stats.totalEmployees || 0;
      const active = stats.activeEmployees || 0;
      return `Total de empleados: ${total}. Empleados activos: ${active}.`;
    }
    
    return 'Puedo ayudarte con información sobre clima laboral, burnout, evaluaciones y empleados. ¿Sobre cuál tema quieres saber más?';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <motion.div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }} className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">Cargando dashboard...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4">
        <motion.div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Error</h2>
          <p className="text-gray-600 mb-6 whitespace-pre-wrap text-sm">{error}</p>
          <div className="flex gap-3">
            <button onClick={loadDashboard} className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
              Reintentar
            </button>
            <button onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }} className="flex-1 px-6 py-3 bg-gray-200 text-gray-900 rounded-xl font-semibold hover:bg-gray-300 transition-all">
              Ir a Login
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <p className="text-gray-600">No hay datos disponibles</p>
      </div>
    );
  }

  const { stats = {}, trends = {}, departmentStats = [], recentActivities = [], alerts = [], topPerformers = [], sentimentTrend = [] } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 p-6 md:p-8 mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Brain className="w-10 h-10 text-purple-600" />
              <h1 className="text-4xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HRMind Dashboard
              </h1>
            </div>
            <p className="text-gray-600 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              {currentTime.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div className="flex gap-3">
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="px-4 py-2 bg-white border border-gray-200 rounded-xl font-semibold outline-none hover:border-gray-300">
              <option value="week">Esta semana</option>
              <option value="month">Este mes</option>
              <option value="quarter">Trimestre</option>
            </select>
            <motion.button whileHover={{ scale: 1.05 }} onClick={handleRefresh} className="p-2 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-all">
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[
          { title: 'Empleados', value: stats.totalEmployees || 0, icon: Users, color: 'blue', trend: trends.employees || 0 },
          { title: 'Clima', value: `${stats.climateScore || 0}/10`, icon: Heart, color: 'green', trend: trends.climate || 0 },
          { title: 'Burnout', value: `${stats.burnoutRisk || 0}%`, icon: Flame, color: 'red', trend: trends.burnout || 0 },
          { title: 'Evaluaciones', value: stats.evaluationsPending || 0, icon: CheckCircle, color: 'purple', trend: trends.evaluations || 0 }
        ].map((stat, idx) => {
          const colors = { blue: 'from-blue-500 to-blue-600', green: 'from-green-500 to-green-600', red: 'from-red-500 to-red-600', purple: 'from-purple-500 to-purple-600' };
          return (
            <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-white/20">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 bg-gradient-to-br ${colors[stat.color]} rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <span className={`text-sm font-bold ${stat.trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.trend >= 0 ? '↑' : '↓'} {Math.abs(stat.trend)}%
                </span>
              </div>
              <h3 className="text-gray-600 text-sm font-bold mb-2">{stat.title}</h3>
              <p className="text-3xl font-black text-gray-900">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
            <Building2 className="w-6 h-6 text-blue-600" />
            Departamentos
          </h2>
          <div className="space-y-3">
            {departmentStats?.slice(0, 4).map((dept, idx) => (
              <motion.div key={dept.name || idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-gray-900">{dept.name || 'N/A'}</h4>
                  <span className="text-sm font-semibold text-gray-600">{dept.employees || 0} emps.</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-gray-600">Satisfacción</p>
                    <p className="font-bold text-green-600">{Math.round(dept.satisfaction || 0)}%</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Productividad</p>
                    <p className="font-bold text-blue-600">{dept.productivity || 0}%</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Burnout</p>
                    <p className="font-bold text-red-600">{dept.burnoutRisk || 0}%</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <Flame className="w-6 h-6" />
            Alertas
          </h2>
          <div className="space-y-3">
            {alerts?.length > 0 ? alerts.slice(0, 3).map((alert, idx) => (
              <motion.div key={alert.id || idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="p-3 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30">
                <p className="text-sm font-semibold">{alert.message || 'Alerta'}</p>
                <p className="text-xs text-white/80 mt-1">Prioridad: {alert.priority || 'N/A'}</p>
              </motion.div>
            )) : (
              <p className="text-sm">No hay alertas en este momento</p>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
            <Activity className="w-6 h-6 text-purple-600" />
            Actividad Reciente
          </h2>
          <div className="space-y-2">
            {recentActivities?.length > 0 ? recentActivities.slice(0, 4).map((activity, idx) => (
              <motion.div key={activity.id || idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.05 }} className="p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100 flex items-center gap-3">
                <span className="text-2xl">{activity.avatar || '👤'}</span>
                <div className="flex-1 text-sm">
                  <p className="font-semibold text-gray-900">{activity.user || 'Usuario'}</p>
                  <p className="text-gray-600">{activity.action || 'N/A'}</p>
                </div>
                <span className="text-xs text-gray-500">{activity.time || 'Hace poco'}</span>
              </motion.div>
            )) : (
              <p className="text-sm text-gray-600">Sin actividad reciente</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <Award className="w-6 h-6" />
            Top Performers
          </h2>
          <div className="space-y-2">
            {topPerformers?.length > 0 ? topPerformers.slice(0, 4).map((performer, idx) => (
              <motion.div key={performer.name || idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="p-3 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Star className="w-5 h-5 text-yellow-300" />
                  <div className="text-sm">
                    <p className="font-semibold">{performer.name || 'N/A'}</p>
                    <p className="text-white/80">{performer.role || 'N/A'}</p>
                  </div>
                </div>
                <p className="font-black text-lg">{performer.score || 0}</p>
              </motion.div>
            )) : (
              <p className="text-sm">Sin datos de performers</p>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-green-600" />
          Tendencia de Sentimiento
        </h2>
        <div className="grid grid-cols-4 gap-4">
          {sentimentTrend?.length > 0 ? sentimentTrend.map((data, idx) => (
            <motion.div key={idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 }} className="text-center">
              <p className="text-sm font-bold text-gray-600 mb-3">{data.month || data.period || `P${idx + 1}`}</p>
              <div className="relative h-32 bg-gray-100 rounded-lg overflow-hidden">
                <motion.div initial={{ height: 0 }} animate={{ height: `${data.positive || 0}%` }} className="absolute bottom-0 left-0 right-0 bg-green-500" />
              </div>
              <p className="text-xs text-green-700 font-bold mt-2">{data.positive || 0}% positivo</p>
            </motion.div>
          )) : (
            <p className="text-sm text-gray-600 col-span-4">Sin datos de tendencia</p>
          )}
        </div>
      </motion.div>

      <motion.div className="fixed bottom-6 right-6 z-40">
        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setShowChatbot(!showChatbot)} className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-2xl flex items-center justify-center relative group">
          <Brain className="w-8 h-8 text-white" />
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white" />
        </motion.button>

        <AnimatePresence>
          {showChatbot && (
            <motion.div initial={{ opacity: 0, scale: 0.8, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} className="absolute bottom-20 right-0 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white flex justify-between items-center">
                <h3 className="font-bold">Asistente IA</h3>
                <button onClick={() => setShowChatbot(false)} className="p-1 hover:bg-white/20 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {chatMessages.map((msg) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs rounded-lg p-3 text-sm ${msg.type === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-900 rounded-bl-none'}`}>
                      {msg.content}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="p-3 bg-white border-t border-gray-200 flex gap-2">
                <input type="text" value={userMessage} onChange={(e) => setUserMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Escribe..." className="flex-1 px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button onClick={sendMessage} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Dashboard;