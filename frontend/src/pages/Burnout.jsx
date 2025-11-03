import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Brain,
  Activity,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  BarChart3,
  Zap,
  Heart,
  Coffee,
  Moon,
  Target,
  Award,
  Calendar,
  Briefcase,
  Shield,
  ChevronRight,
  Loader2,
  Search,
  Filter,
  Download,
  RefreshCw,
  User,
  Mail,
  Building,
  AlertCircle,
  TrendingDown,
  Eye
} from 'lucide-react';

// ==================== API CONFIGURATION ====================
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// ==================== API FUNCTIONS ====================
const api = {
  // Get model info
  getModelInfo: async () => {
    try {
      const response = await fetch(`${API_URL}/predictions/model/info`);
      if (!response.ok) throw new Error('Failed to fetch model info');
      return response.json();
    } catch (error) {
      console.error('API Error - getModelInfo:', error);
      throw error;
    }
  },

  // Get all employees
  getAllEmployees: async () => {
    try {
      const response = await fetch(`${API_URL}/employees`);
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('API Error - getAllEmployees:', error);
      return []; // Return empty array on error
    }
  },

  // Get employee details
  getEmployee: async (id) => {
    try {
      const response = await fetch(`${API_URL}/employees/${id}`);
      if (!response.ok) throw new Error('Employee not found');
      return response.json();
    } catch (error) {
      console.error('API Error - getEmployee:', error);
      throw error;
    }
  },

  // Predict burnout with manual data
  predictBurnout: async (data) => {
    try {
      const response = await fetch(`${API_URL}/predictions/burnout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Prediction failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('API Error - predictBurnout:', error);
      throw error;
    }
  },

  // Get burnout predictions history
  getPredictions: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await fetch(`${API_URL}/predictions/burnout/stats?${params}`);
      if (!response.ok) throw new Error('Failed to fetch predictions');
      return response.json();
    } catch (error) {
      console.error('API Error - getPredictions:', error);
      return { data: { totalPredictions: 0, riskDistribution: {}, highRiskEmployees: [] } };
    }
  },

  // Get employee burnout history
  getEmployeeHistory: async (employeeId) => {
    try {
      const response = await fetch(`${API_URL}/predictions/burnout/history/${employeeId}`);
      if (!response.ok) throw new Error('Failed to fetch history');
      return response.json();
    } catch (error) {
      console.error('API Error - getEmployeeHistory:', error);
      return { data: { predictions: [] } };
    }
  }
};

// ==================== RISK CONFIGURATION ====================
const RISK_CONFIG = {
  'Sin Riesgo': {
    color: 'green',
    bgGradient: 'from-green-500 to-emerald-500',
    icon: CheckCircle,
    badge: 'bg-green-100 text-green-800 border-green-200',
    emoji: '✅',
    priority: 0
  },
  'Riesgo Bajo': {
    color: 'blue',
    bgGradient: 'from-blue-500 to-cyan-500',
    icon: Activity,
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    emoji: '⚡',
    priority: 1
  },
  'Riesgo Medio': {
    color: 'yellow',
    bgGradient: 'from-yellow-500 to-orange-400',
    icon: AlertTriangle,
    badge: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    emoji: '⚠️',
    priority: 2
  },
  'Riesgo Alto': {
    color: 'orange',
    bgGradient: 'from-orange-500 to-red-500',
    icon: AlertTriangle,
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    emoji: '🚨',
    priority: 3
  },
  'Riesgo Crítico': {
    color: 'red',
    bgGradient: 'from-red-600 to-red-700',
    icon: Shield,
    badge: 'bg-red-100 text-red-800 border-red-200',
    emoji: '🆘',
    priority: 4
  }
};

// ==================== FORM FIELDS ====================
const FORM_FIELDS = [
  { name: 'workload', label: 'Carga de Trabajo', icon: Briefcase, color: 'blue', category: 'work' },
  { name: 'stress', label: 'Nivel de Estrés', icon: Activity, color: 'red', category: 'health' },
  { name: 'workHours', label: 'Horas de Trabajo', icon: Clock, color: 'purple', category: 'work' },
  { name: 'satisfaction', label: 'Satisfacción Laboral', icon: Heart, color: 'pink', category: 'engagement' },
  { name: 'workLifeBalance', label: 'Balance Vida-Trabajo', icon: Target, color: 'green', category: 'wellbeing' },
  { name: 'managerSupport', label: 'Apoyo del Manager', icon: Users, color: 'indigo', category: 'support' },
  { name: 'teamSupport', label: 'Apoyo del Equipo', icon: Users, color: 'cyan', category: 'support' },
  { name: 'autonomy', label: 'Autonomía', icon: Zap, color: 'yellow', category: 'engagement' },
  { name: 'growth', label: 'Crecimiento', icon: TrendingUp, color: 'emerald', category: 'development' },
  { name: 'recognition', label: 'Reconocimiento', icon: Award, color: 'orange', category: 'engagement' },
  { name: 'tenure', label: 'Antigüedad', icon: Calendar, color: 'slate', category: 'profile' },
  { name: 'overtime', label: 'Horas Extra', icon: Clock, color: 'red', category: 'work' },
  { name: 'vacationUsed', label: 'Uso de Vacaciones', icon: Coffee, color: 'teal', category: 'wellbeing' },
  { name: 'sleepQuality', label: 'Calidad del Sueño', icon: Moon, color: 'violet', category: 'health' },
  { name: 'physicalSymptoms', label: 'Síntomas Físicos', icon: Activity, color: 'rose', category: 'health' }
];

// ==================== MAIN COMPONENT ====================
export default function Burnout() {
  const queryClient = useQueryClient();
  const [view, setView] = useState('manual'); // 'manual' | 'employees' | 'analytics'
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [formData, setFormData] = useState(
    FORM_FIELDS.reduce((acc, field) => ({ ...acc, [field.name]: 0.5 }), {})
  );
  const [prediction, setPrediction] = useState(null);
  const [employeeId, setEmployeeId] = useState('');

  // ==================== QUERIES ====================
  const { data: modelInfo, isLoading: modelLoading } = useQuery({
    queryKey: ['modelInfo'],
    queryFn: api.getModelInfo,
    staleTime: Infinity,
    retry: 3,
    retryDelay: 1000
  });

  const { data: employees = [], isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
    queryKey: ['employees'],
    queryFn: api.getAllEmployees,
    staleTime: 5 * 60 * 1000,
    retry: 2
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['predictions-stats'],
    queryFn: api.getPredictions,
    staleTime: 60 * 1000,
    retry: 2
  });

  // ==================== MUTATIONS ====================
  const predictMutation = useMutation({
    mutationFn: api.predictBurnout,
    onSuccess: (data) => {
      setPrediction(data.data);
      toast.success('✅ Predicción completada exitosamente');
      queryClient.invalidateQueries(['predictions-stats']);
    },
    onError: (error) => {
      toast.error(`❌ ${error.message}`);
      console.error('Prediction error:', error);
    }
  });

  // ==================== HANDLERS ====================
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    if (!employeeId.trim() && view === 'manual') {
      toast.error('⚠️ Por favor ingresa un ID de empleado');
      return;
    }

    predictMutation.mutate({
      employeeId: employeeId.trim() || selectedEmployee?.id || 'MANUAL',
      ...formData
    });
  }, [employeeId, formData, selectedEmployee, view, predictMutation]);

  const handleReset = useCallback(() => {
    setFormData(FORM_FIELDS.reduce((acc, field) => ({ ...acc, [field.name]: 0.5 }), {}));
    setPrediction(null);
    setEmployeeId('');
    setSelectedEmployee(null);
  }, []);

  const loadPreset = useCallback((preset) => {
    const presets = {
      healthy: {
        workload: 0.3, stress: 0.2, workHours: 0.5, satisfaction: 0.8,
        workLifeBalance: 0.9, managerSupport: 0.8, teamSupport: 0.8,
        autonomy: 0.7, growth: 0.7, recognition: 0.8, tenure: 0.3,
        overtime: 0.2, vacationUsed: 0.8, sleepQuality: 0.8, physicalSymptoms: 0.1
      },
      moderate: {
        workload: 0.6, stress: 0.5, workHours: 0.6, satisfaction: 0.5,
        workLifeBalance: 0.5, managerSupport: 0.6, teamSupport: 0.6,
        autonomy: 0.5, growth: 0.5, recognition: 0.5, tenure: 0.4,
        overtime: 0.6, vacationUsed: 0.5, sleepQuality: 0.5, physicalSymptoms: 0.5
      },
      high: {
        workload: 0.9, stress: 0.9, workHours: 0.8, satisfaction: 0.3,
        workLifeBalance: 0.2, managerSupport: 0.3, teamSupport: 0.4,
        autonomy: 0.3, growth: 0.2, recognition: 0.2, tenure: 0.5,
        overtime: 0.9, vacationUsed: 0.2, sleepQuality: 0.3, physicalSymptoms: 0.8
      }
    };
    
    setFormData(presets[preset]);
    toast.success(`📋 Preset "${preset}" cargado`);
  }, []);

  const handleSelectEmployee = useCallback((employee) => {
    setSelectedEmployee(employee);
    setEmployeeId(employee.id);
    setView('manual');
    
    // Extract features from employee data if available
    if (employee.burnoutMetrics && employee.burnoutMetrics.length > 0) {
      const latest = employee.burnoutMetrics[0];
      setFormData({
        workload: latest.workloadScore || 0.5,
        stress: latest.stressLevel || 0.5,
        workHours: latest.workHours || 0.5,
        satisfaction: latest.satisfaction || 0.5,
        workLifeBalance: latest.workLifeBalance || 0.5,
        managerSupport: 0.5,
        teamSupport: 0.5,
        autonomy: 0.5,
        growth: 0.5,
        recognition: 0.5,
        tenure: 0.5,
        overtime: 0.5,
        vacationUsed: 0.5,
        sleepQuality: 0.5,
        physicalSymptoms: 0.5
      });
    }
    
    toast.success(`👤 Empleado ${employee.firstName} ${employee.lastName} seleccionado`);
  }, []);

  // ==================== FILTERED DATA ====================
  const filteredEmployees = useMemo(() => {
    if (!employees || employees.length === 0) return [];
    
    return employees.filter(emp => {
      const matchesSearch = 
        emp.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.id?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRisk = riskFilter === 'all' || 
        (emp.burnoutMetrics && emp.burnoutMetrics[0]?.riskLevel === riskFilter);
      
      return matchesSearch && matchesRisk;
    });
  }, [employees, searchTerm, riskFilter]);

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <Header modelInfo={modelInfo} modelLoading={modelLoading} />

        {/* View Tabs */}
        <ViewTabs view={view} setView={setView} />

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {view === 'manual' && (
            <ManualView
              key="manual"
              formData={formData}
              setFormData={setFormData}
              employeeId={employeeId}
              setEmployeeId={setEmployeeId}
              selectedEmployee={selectedEmployee}
              handleSubmit={handleSubmit}
              handleReset={handleReset}
              loadPreset={loadPreset}
              predictMutation={predictMutation}
              prediction={prediction}
            />
          )}

          {view === 'employees' && (
            <EmployeesView
              key="employees"
              employees={filteredEmployees}
              isLoading={employeesLoading}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              riskFilter={riskFilter}
              setRiskFilter={setRiskFilter}
              handleSelectEmployee={handleSelectEmployee}
              refetchEmployees={refetchEmployees}
            />
          )}

          {view === 'analytics' && (
            <AnalyticsView
              key="analytics"
              stats={stats}
              isLoading={statsLoading}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ==================== HEADER COMPONENT ====================
function Header({ modelInfo, modelLoading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Predictor de Burnout AI
            </h1>
            <p className="text-gray-600 mt-1">
              Análisis inteligente del riesgo de agotamiento laboral
            </p>
          </div>
        </div>
      </div>

      {/* Model Info */}
      {modelLoading ? (
        <div className="flex gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>
      ) : modelInfo?.data && (
        <div className="flex flex-wrap gap-4">
          <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600">Modelo:</span>
            <span className="ml-2 font-semibold text-gray-900">{modelInfo.data.name}</span>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600">Parámetros:</span>
            <span className="ml-2 font-semibold text-gray-900">
              {modelInfo.data.parameters?.toLocaleString()}
            </span>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600">Precisión:</span>
            <span className="ml-2 font-semibold text-green-600">97.70%</span>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600">Estado:</span>
            <span className="ml-2 font-semibold text-green-600">● Activo</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ==================== VIEW TABS COMPONENT ====================
function ViewTabs({ view, setView }) {
  const tabs = [
    { id: 'manual', label: 'Análisis Manual', icon: Brain },
    { id: 'employees', label: 'Empleados', icon: Users },
    { id: 'analytics', label: 'Analíticas', icon: BarChart3 }
  ];

  return (
    <div className="flex gap-2 mb-6 p-1 bg-white rounded-xl shadow-sm">
      {tabs.map(tab => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setView(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
              view === tab.id
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ==================== MANUAL VIEW COMPONENT ====================
function ManualView({
  formData,
  setFormData,
  employeeId,
  setEmployeeId,
  selectedEmployee,
  handleSubmit,
  handleReset,
  loadPreset,
  predictMutation,
  prediction
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-6"
    >
      {/* Form Section */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          
          {/* Selected Employee Info */}
          {selectedEmployee && (
            <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </p>
                  <p className="text-sm text-gray-600">{selectedEmployee.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Employee ID Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              ID del Empleado
            </label>
            <input
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="EMP001 o UUID"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Presets */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Casos de Ejemplo
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => loadPreset('healthy')}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors font-medium"
              >
                ✅ Empleado Saludable
              </button>
              <button
                onClick={() => loadPreset('moderate')}
                className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-xl hover:bg-yellow-200 transition-colors font-medium"
              >
                ⚠️ Riesgo Moderado
              </button>
              <button
                onClick={() => loadPreset('high')}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors font-medium"
              >
                🚨 Riesgo Alto
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {FORM_FIELDS.map((field) => {
                const Icon = field.icon;
                return (
                  <div key={field.name}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon className="w-5 h-5 text-gray-500" />
                        <label className="text-sm font-semibold text-gray-700">
                          {field.label}
                        </label>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        {(formData[field.name] * 100).toFixed(0)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={formData[field.name]}
                      onChange={(e) => setFormData({
                        ...formData,
                        [field.name]: parseFloat(e.target.value)
                      })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                );
              })}
            </div>

            {/* Buttons */}
            <div className="flex gap-3 mt-8">
              <button
                type="submit"
                disabled={predictMutation.isPending}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {predictMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Analizar Riesgo
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
              >
                Limpiar
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results Section */}
      <div className="lg:col-span-1">
        {prediction ? (
          <PredictionResults prediction={prediction} />
        ) : (
          <EmptyState />
        )}
      </div>
    </motion.div>
  );
}

// ==================== EMPLOYEES VIEW ====================
function EmployeesView({
  employees,
  isLoading,
  searchTerm,
  setSearchTerm,
  riskFilter,
  setRiskFilter,
  handleSelectEmployee,
  refetchEmployees
}) {
  if (isLoading) {
    return <LoadingState message="Cargando empleados..." />;
  }

  if (!employees || employees.length === 0) {
    return <EmptyEmployeesState />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">Todos los riesgos</option>
            <option value="LOW">Riesgo Bajo</option>
            <option value="MEDIUM">Riesgo Medio</option>
            <option value="HIGH">Riesgo Alto</option>
            <option value="CRITICAL">Riesgo Crítico</option>
          </select>

          <button
            onClick={() => refetchEmployees()}
            className="px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            onSelect={handleSelectEmployee}
          />
        ))}
      </div>

      {employees.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No se encontraron empleados con los filtros aplicados</p>
        </div>
      )}
    </motion.div>
  );
}

// ==================== EMPLOYEE CARD ====================
function EmployeeCard({ employee, onSelect }) {
  const latestMetric = employee.burnoutMetrics?.[0];
  const riskLevel = latestMetric?.riskLevel || 'LOW';
  
  const riskColors = {
    LOW: 'bg-green-100 text-green-800 border-green-200',
    MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
    CRITICAL: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all cursor-pointer"
      onClick={() => onSelect(employee)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <User className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {employee.firstName} {employee.lastName}
            </h3>
            <p className="text-sm text-gray-500">{employee.email}</p>
          </div>
        </div>
      </div>

      {/* Risk Badge */}
      {latestMetric && (
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border ${riskColors[riskLevel]} mb-4`}>
          <AlertCircle className="w-4 h-4" />
          {riskLevel === 'LOW' && 'Riesgo Bajo'}
          {riskLevel === 'MEDIUM' && 'Riesgo Medio'}
          {riskLevel === 'HIGH' && 'Riesgo Alto'}
          {riskLevel === 'CRITICAL' && 'Riesgo Crítico'}
        </div>
      )}

      {/* Metrics */}
      {latestMetric && (
        <div className="space-y-2">
          <MetricBar label="Estrés" value={latestMetric.stressLevel} color="red" />
          <MetricBar label="Carga" value={latestMetric.workloadScore} color="blue" />
          <MetricBar label="Balance" value={latestMetric.workLifeBalance} color="green" />
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSelect(employee);
        }}
        className="w-full mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
      >
        <Eye className="w-4 h-4" />
        Analizar
      </button>
    </motion.div>
  );
}

// ==================== METRIC BAR ====================
function MetricBar({ label, value, color }) {
  const colors = {
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-600">{label}</span>
        <span className="text-xs font-semibold text-gray-900">
          {(value * 100).toFixed(0)}%
        </span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors[color]}`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}

// ==================== ANALYTICS VIEW ====================
function AnalyticsView({ stats, isLoading }) {
  if (isLoading) {
    return <LoadingState message="Cargando analíticas..." />;
  }

  const data = stats?.data || {};
  const riskDistribution = data.riskDistribution || {};
  const highRiskEmployees = data.highRiskEmployees || [];
  const total = data.totalPredictions || 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Predicciones"
          value={total}
          icon={Brain}
          color="purple"
        />
        <StatsCard
          title="Sin Riesgo"
          value={riskDistribution['Sin Riesgo'] || 0}
          icon={CheckCircle}
          color="green"
        />
        <StatsCard
          title="Riesgo Alto"
          value={riskDistribution['Riesgo Alto'] || 0}
          icon={AlertTriangle}
          color="orange"
        />
        <StatsCard
          title="Riesgo Crítico"
          value={riskDistribution['Riesgo Crítico'] || 0}
          icon={Shield}
          color="red"
        />
      </div>

      {/* Risk Distribution */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-purple-600" />
          Distribución de Riesgo
        </h3>
        
        <div className="space-y-4">
          {Object.entries(riskDistribution).map(([level, count]) => {
            const percentage = total > 0 ? (count / total) * 100 : 0;
            const config = RISK_CONFIG[level] || {};
            
            return (
              <div key={level}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{config.emoji}</span>
                    <span className="font-semibold text-gray-900">{level}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full bg-gradient-to-r ${config.bgGradient}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* High Risk Employees */}
      {highRiskEmployees.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            Empleados de Alto Riesgo
          </h3>
          
          <div className="space-y-4">
            {highRiskEmployees.map((emp) => (
              <div
                key={emp.employeeId}
                className="p-4 bg-red-50 rounded-xl border border-red-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {emp.employeeId}
                    </p>
                    <p className="text-sm text-gray-600">
                      {emp.riskLevel} - Score: {(emp.burnoutScore * 100).toFixed(1)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(emp.predictedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ==================== STATS CARD ====================
function StatsCard({ title, value, icon: Icon, color }) {
  const colors = {
    purple: 'from-purple-500 to-pink-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-red-500',
    red: 'from-red-600 to-red-700',
    blue: 'from-blue-500 to-cyan-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-gradient-to-br ${colors[color]} rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <TrendingUp className="w-5 h-5 text-gray-400" />
      </div>
      <h3 className="text-sm font-semibold text-gray-600 mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
    </motion.div>
  );
}

// ==================== PREDICTION RESULTS ====================
function PredictionResults({ prediction }) {
  const config = RISK_CONFIG[prediction.riskLevel] || RISK_CONFIG['Sin Riesgo'];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-white rounded-2xl shadow-xl p-6 sticky top-6"
    >
      {/* Risk Badge */}
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${config.badge} mb-6`}>
        <span className="text-2xl">{config.emoji}</span>
        <span className="font-bold">{prediction.riskLevel}</span>
      </div>

      {/* Confidence */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">Confianza</span>
          <span className="text-2xl font-bold text-gray-900">
            {(prediction.confidence * 100).toFixed(1)}%
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${prediction.confidence * 100}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full bg-gradient-to-r ${config.bgGradient}`}
          />
        </div>
      </div>

      {/* Burnout Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">Score de Burnout</span>
          <span className="text-xl font-bold text-gray-900">
            {(prediction.burnoutScore * 100).toFixed(1)}
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${prediction.burnoutScore * 100}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="h-full bg-gradient-to-r from-yellow-400 to-red-500"
          />
        </div>
      </div>

      {/* Probabilities */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Distribución de Riesgo</h3>
        <div className="space-y-2">
          {Object.entries(prediction.probabilities).map(([key, value]) => {
            const label = key
              .replace(/([A-Z])/g, ' $1')
              .trim()
              .replace('sin', 'Sin')
              .replace('riesgo', 'Riesgo');
            
            return (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs text-gray-600 w-24 truncate">{label}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${value * 100}%` }}
                    className="h-full bg-gradient-to-r from-blue-400 to-purple-500"
                  />
                </div>
                <span className="text-xs font-semibold text-gray-900 w-12 text-right">
                  {(value * 100).toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Recomendaciones</h3>
        <div className="space-y-2">
          {prediction.recommendations?.immediate?.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
              <ChevronRight className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
              <span>{rec}</span>
            </div>
          ))}
        </div>
        
        {prediction.recommendations?.followUp && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">
                Seguimiento: <span className="font-semibold">{prediction.recommendations.followUp}</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Export Button */}
      <button className="w-full mt-6 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
        <Download className="w-5 h-5" />
        Exportar Reporte
      </button>
    </motion.div>
  );
}

// ==================== EMPTY STATE ====================
function EmptyState() {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 text-center sticky top-6">
      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
        <BarChart3 className="w-10 h-10 text-purple-600" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">
        Sin Resultados
      </h3>
      <p className="text-gray-600 text-sm">
        Completa el formulario y presiona "Analizar Riesgo" para obtener una predicción del modelo de IA
      </p>
    </div>
  );
}

// ==================== LOADING STATE ====================
function LoadingState({ message = "Cargando..." }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 font-semibold">{message}</p>
      </div>
    </div>
  );
}

// ==================== EMPTY EMPLOYEES STATE ====================
function EmptyEmployeesState() {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
      <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
        <Users className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        No hay empleados disponibles
      </h3>
      <p className="text-gray-600 mb-6">
        Aún no hay empleados registrados en el sistema
      </p>
      <button className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors">
        Agregar Empleado
      </button>
    </div>
  );
}