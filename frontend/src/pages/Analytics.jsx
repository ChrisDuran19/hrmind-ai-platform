import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Award, AlertCircle, Filter } from 'lucide-react';

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('month');

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Obtener token
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      // Configurar headers con token
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      
      const response = await fetch(`${API_BASE_URL}/api/analytics?range=${dateRange}`, {
        headers
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: No se pudo cargar los datos`);
      }
      
      const result = await response.json();
      console.log('📊 Analytics data received:', result);
      
      // Extraer datos - pueden venir en result.data o directamente en result
      const data = result.data || result;
      setAnalyticsData(data);
      setError(null);
      
    } catch (err) {
      setError(err.message);
      console.error('Analytics Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut'
      }
    }
  };

  const cardHoverVariants = {
    hover: {
      y: -8,
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      transition: { duration: 0.3 }
    }
  };

  const StatCard = ({ icon: Icon, label, value, change, color }) => (
    <motion.div
      variants={cardHoverVariants}
      whileHover="hover"
      className="bg-white rounded-lg p-6 shadow-lg border-l-4"
      style={{ borderColor: color }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold mt-2" style={{ color }}>
            {value}
          </p>
          {change !== undefined && change !== null && (
            <p className={`text-sm mt-2 flex items-center ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp size={16} className="mr-1" />
              {change >= 0 ? '+' : ''}{change}% vs mes anterior
            </p>
          )}
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20` }}>
          <Icon size={32} style={{ color }} />
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full"
        />
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center h-screen bg-gradient-to-br from-red-50 to-orange-100"
      >
        <div className="bg-white rounded-lg p-8 shadow-lg max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 font-semibold text-center mb-2">Error al cargar los datos</p>
          <p className="text-gray-600 text-sm text-center mb-4">{error}</p>
          <div className="space-y-2 text-xs text-gray-500 bg-gray-50 p-3 rounded mb-4">
            <p>• Verifica que el backend esté corriendo en puerto 3000</p>
            <p>• Revisa que tengas token de autenticación válido</p>
            <p>• Confirma que la base de datos tenga datos</p>
          </div>
          <button
            onClick={fetchAnalyticsData}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Reintentar
          </button>
        </div>
      </motion.div>
    );
  }

  // Datos por defecto (vacíos) si no hay datos
  const data = analyticsData || {
    totalEmployees: 0,
    activeEmployees: 0,
    performanceScore: 0,
    burnoutCases: 0,
    performanceChange: 0,
    activeChange: 0,
    burnoutChange: 0,
    performanceTrend: [],
    departmentMetrics: [],
    burnoutDistribution: [],
    evaluationData: []
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Analytics</h1>
            <p className="text-gray-600">Dashboard de análisis y métricas en tiempo real</p>
          </div>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 bg-white rounded-lg p-3 shadow-md"
          >
            <Filter size={20} className="text-gray-600" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="text-gray-700 font-medium outline-none bg-transparent cursor-pointer"
            >
              <option value="week">Última Semana</option>
              <option value="month">Último Mes</option>
              <option value="quarter">Último Trimestre</option>
              <option value="year">Último Año</option>
            </select>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Users}
          label="Empleados Activos"
          value={data.activeEmployees || 0}
          change={data.activeChange}
          color="#3b82f6"
        />
        <StatCard
          icon={Award}
          label="Desempeño Promedio"
          value={`${data.performanceScore || 0}%`}
          change={data.performanceChange}
          color="#10b981"
        />
        <StatCard
          icon={AlertCircle}
          label="Casos de Burnout"
          value={data.burnoutCases || 0}
          change={data.burnoutChange}
          color="#ef4444"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Empleados"
          value={data.totalEmployees || 0}
          color="#8b5cf6"
        />
      </motion.div>

      {/* Charts Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Performance Trend */}
        <motion.div
          whileHover="hover"
          variants={cardHoverVariants}
          className="bg-white rounded-lg p-6 shadow-lg"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Tendencia de Desempeño</h2>
          {data.performanceTrend && data.performanceTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.performanceTrend}>
                <defs>
                  <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                <XAxis dataKey="mes" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="desempenio"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 5 }}
                  activeDot={{ r: 7 }}
                  fillOpacity={1}
                  fill="url(#colorPerformance)"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-72 text-gray-400">
              <p>No hay datos disponibles</p>
            </div>
          )}
        </motion.div>

        {/* Department Metrics */}
        <motion.div
          whileHover="hover"
          variants={cardHoverVariants}
          className="bg-white rounded-lg p-6 shadow-lg"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Desempeño por Departamento</h2>
          {data.departmentMetrics && data.departmentMetrics.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.departmentMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                <XAxis dataKey="departamento" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="desempenio" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="productividad" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-72 text-gray-400">
              <p>No hay datos disponibles</p>
            </div>
          )}
        </motion.div>

        {/* Burnout Distribution */}
        <motion.div
          whileHover="hover"
          variants={cardHoverVariants}
          className="bg-white rounded-lg p-6 shadow-lg"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Distribución de Burnout</h2>
          {data.burnoutDistribution && data.burnoutDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.burnoutDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.nombre}: ${entry.valor}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="valor"
                >
                  {data.burnoutDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-72 text-gray-400">
              <p>No hay datos disponibles</p>
            </div>
          )}
        </motion.div>

        {/* Evaluation Timeline */}
        <motion.div
          whileHover="hover"
          variants={cardHoverVariants}
          className="bg-white rounded-lg p-6 shadow-lg"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Evaluaciones Completadas</h2>
          {data.evaluationData && data.evaluationData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.evaluationData}>
                <defs>
                  <linearGradient id="colorEval" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                <XAxis dataKey="fecha" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="cantidad"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ fill: '#8b5cf6', r: 5 }}
                  activeDot={{ r: 7 }}
                  fillOpacity={1}
                  fill="url(#colorEval)"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-72 text-gray-400">
              <p>No hay datos disponibles</p>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Key Metrics Section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Satisfacción General', value: '78%', icon: '😊', color: 'from-blue-400 to-blue-600' },
          { title: 'Productividad', value: '82%', icon: '⚡', color: 'from-green-400 to-green-600' },
          { title: 'Retención', value: '94%', icon: '👥', color: 'from-purple-400 to-purple-600' }
        ].map((metric, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.05 }}
            className={`bg-gradient-to-br ${metric.color} rounded-lg p-6 shadow-lg text-white`}
          >
            <p className="text-4xl mb-2">{metric.icon}</p>
            <p className="text-gray-200 text-sm mb-2">{metric.title}</p>
            <p className="text-3xl font-bold">{metric.value}</p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default Analytics;