import React, { useState, useEffect } from 'react';
import {
  ClipboardList, CheckCircle, Clock, AlertCircle, XCircle, TrendingUp,
  Search, Filter, Download, Plus, Eye, Edit, Trash2, MoreVertical,
  Calendar, User, Mail, Loader2, FileText, X, Save, BarChart3, Radio,
  Settings, Users, ArrowRight, Award, Target, Zap, BookOpen, Bell
} from 'lucide-react';

const API_URL = 'http://localhost:3000/api';
const COMPANY_ID = '1187801f-e4f2-469d-95d1-900044f6f3f8';

const STATUS_CONFIG = {
  PENDING: { label: 'Pendiente', icon: AlertCircle, badge: 'bg-yellow-100 text-yellow-800', color: 'yellow' },
  IN_PROGRESS: { label: 'En Progreso', icon: Clock, badge: 'bg-blue-100 text-blue-800', color: 'blue' },
  COMPLETED: { label: 'Completada', icon: CheckCircle, badge: 'bg-green-100 text-green-800', color: 'green' },
  EXPIRED: { label: 'Vencida', icon: XCircle, badge: 'bg-red-100 text-red-800', color: 'red' }
};

const EVALUATION_TYPES = {
  PERSONALITY: { label: 'Evaluación de Personalidad', color: 'purple', icon: '🧠' },
  TECHNICAL: { label: 'Evaluación Técnica', color: 'blue', icon: '💻' },
  CULTURAL_FIT: { label: 'Ajuste Cultural', color: 'pink', icon: '🤝' },
  PERFORMANCE: { label: 'Evaluación de Desempeño', color: 'green', icon: '⭐' }
};

// Panel de notificaciones - CON Z-INDEX CORRECTO
function NotificationsPanel({ isOpen, onClose }) {
  const [notifications] = useState([
    {
      id: 1,
      type: 'success',
      title: 'Evaluacion completada',
      message: 'Juan Pérez completó su evaluación de desempeño',
      time: 'Hace 5 minutos',
      icon: CheckCircle
    },
    {
      id: 2,
      type: 'warning',
      title: 'Riesgo de burnout detectado',
      message: 'María García muestra señales de agotamiento',
      time: 'Hace 1 hora',
      icon: AlertCircle
    },
    {
      id: 3,
      type: 'info',
      title: 'Nueva consulta legal',
      message: 'Tienes una consulta pendiente de revisión',
      time: 'Hace 2 horas',
      icon: FileText
    },
    {
      id: 4,
      type: 'info',
      title: 'Reporte generado',
      message: 'Tu reporte mensual está listo',
      time: 'Hace 3 horas',
      icon: BarChart3
    }
  ]);

  const getNotificationStyle = (type) => {
    const styles = {
      success: 'border-l-4 border-green-500 bg-green-50',
      warning: 'border-l-4 border-yellow-500 bg-yellow-50',
      info: 'border-l-4 border-blue-500 bg-blue-50',
      error: 'border-l-4 border-red-500 bg-red-50'
    };
    return styles[type] || styles.info;
  };

  const getIconColor = (type) => {
    const colors = {
      success: 'text-green-600',
      warning: 'text-yellow-600',
      info: 'text-blue-600',
      error: 'text-red-600'
    };
    return colors[type] || colors.info;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9998] overflow-hidden">
      <div className="absolute inset-0 bg-black/20 z-[9998]" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-screen w-96 bg-white shadow-2xl flex flex-col z-[9999]">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-600" />
            Notificaciones
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-3 p-4">
            {notifications.length > 0 ? (
              notifications.map((notif) => {
                const IconComponent = notif.icon;
                return (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-lg ${getNotificationStyle(notif.type)} hover:shadow-md transition-all cursor-pointer`}
                  >
                    <div className="flex gap-3">
                      <IconComponent className={`w-5 h-5 flex-shrink-0 mt-0.5 ${getIconColor(notif.type)}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{notif.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No hay notificaciones</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 bg-gradient-to-r from-blue-50 to-white">
          <button className="w-full text-center text-blue-600 font-semibold hover:text-blue-700 py-2 text-sm rounded-lg hover:bg-blue-100 transition-all">
            Ver todas las notificaciones
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EvaluationSystem() {
  const [activeTab, setActiveTab] = useState('evaluations');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount] = useState(4);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <nav className="bg-white shadow-md sticky top-0 z-30 border-b-2 border-blue-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">HRMind Evaluaciones</h1>
              <p className="text-xs text-gray-500">Sistema inteligente de pruebas psicosociales</p>
            </div>
          </div>
          
          <div className="flex gap-2 flex-wrap items-center">
            {[
              { id: 'evaluations', label: 'Evaluaciones', icon: ClipboardList },
              { id: 'create', label: 'Crear Prueba', icon: Plus },
              { id: 'results', label: 'Resultados', icon: BarChart3 }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-blue-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}

            <div className="relative ml-2">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-all z-40"
              >
                <Bell className="w-6 h-6 text-gray-600" />
                {notificationCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <NotificationsPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />

      <div className="max-w-7xl mx-auto p-6">
        {activeTab === 'evaluations' && <EvaluationsTab />}
        {activeTab === 'create' && <CreateEvaluationTab />}
        {activeTab === 'results' && <ResultsTab />}
      </div>
    </div>
  );
}

function EvaluationsTab() {
  const [evaluations, setEvaluations] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', type: '', page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEval, setSelectedEval] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    byStatus: { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, EXPIRED: 0 },
    averageScore: 0,
    completionRate: 0
  });

  useEffect(() => {
    loadEvaluations();
    loadStats();
  }, [filters]);

  const loadStats = async () => {
    try {
      const response = await fetch(`${API_URL}/evaluations/stats?companyId=${COMPANY_ID}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || {});
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
    }
  };

  const loadEvaluations = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams({
        companyId: COMPANY_ID,
        page: filters.page,
        limit: filters.limit
      });

      if (filters.search) queryParams.append('search', filters.search);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.type) queryParams.append('type', filters.type);

      const response = await fetch(`${API_URL}/evaluations?${queryParams}`);
      
      if (response.ok) {
        const data = await response.json();
        setEvaluations(data.data || []);
      } else {
        setError('Error al cargar evaluaciones');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta evaluación?')) return;

    try {
      const response = await fetch(`${API_URL}/evaluations/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Evaluación eliminada');
        loadEvaluations();
      } else {
        alert('Error al eliminar');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard icon={ClipboardList} label="Total" value={stats.total} color="blue" />
        <StatCard icon={CheckCircle} label="Completadas" value={stats.byStatus?.COMPLETED || 0} color="green" />
        <StatCard icon={Clock} label="En Progreso" value={stats.byStatus?.IN_PROGRESS || 0} color="blue" />
        <StatCard icon={AlertCircle} label="Pendientes" value={stats.byStatus?.PENDING || 0} color="yellow" />
        <StatCard icon={XCircle} label="Vencidas" value={stats.byStatus?.EXPIRED || 0} color="red" />
        <StatCard icon={TrendingUp} label="Promedio" value={`${Math.round(stats.averageScore || 0)}%`} color="purple" />
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar evaluaciones..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
              className="w-full pl-10 pr-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gradient-to-r from-blue-50 to-white"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
            className="px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
          >
            <option value="">Todos los estados</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value, page: 1 }))}
            className="px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
          >
            <option value="">Todos los tipos</option>
            {Object.entries(EVALUATION_TYPES).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : evaluations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-blue-100">
            <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No hay evaluaciones</p>
          </div>
        ) : (
          evaluations.map((evaluation) => (
            <EvaluationCard 
              key={evaluation.id} 
              evaluation={evaluation} 
              onView={setSelectedEval}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {selectedEval && (
        <EvaluationDetailModal evaluation={selectedEval} onClose={() => setSelectedEval(null)} />
      )}
    </div>
  );
}

function EvaluationCard({ evaluation, onView, onDelete }) {
  const typeConfig = EVALUATION_TYPES[evaluation.type];

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all p-6 border border-blue-100 cursor-pointer"
         onClick={() => onView(evaluation)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{typeConfig?.icon || '📋'}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{evaluation.title}</h3>
              <p className="text-sm text-gray-600">{evaluation.responses?.questions?.length || 0} preguntas</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{new Date(evaluation.createdAt).toLocaleDateString('es-ES')}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{evaluation.dueDate ? `Vence: ${new Date(evaluation.dueDate).toLocaleDateString('es-ES')}` : 'Sin fecha'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Target className="w-4 h-4" />
              <span>Mín: {evaluation.passingScore || 60}%</span>
            </div>
            <div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${STATUS_CONFIG[evaluation.status]?.badge || 'bg-gray-100'}`}>
                {STATUS_CONFIG[evaluation.status]?.label || evaluation.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            className="p-3 bg-blue-100 hover:bg-blue-200 rounded-xl transition-all text-blue-600"
            onClick={(e) => {
              e.stopPropagation();
              onView(evaluation);
            }}
          >
            <Eye className="w-5 h-5" />
          </button>
          <button
            className="p-3 bg-red-100 hover:bg-red-200 rounded-xl transition-all text-red-600"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(evaluation.id);
            }}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function EvaluationDetailModal({ evaluation, onClose }) {
  const [activeTab, setActiveTab] = useState('overview');
  const typeConfig = EVALUATION_TYPES[evaluation.type];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-blue-100"
           onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">{evaluation.title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-all"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-2 border-b border-blue-200">
            {['overview', 'questions'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-semibold transition-all ${
                  activeTab === tab
                    ? 'border-b-4 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab === 'overview' && 'Información'}
                {tab === 'questions' && 'Preguntas'}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Tipo</p>
                <p className="font-bold text-gray-900">{typeConfig?.label || 'N/A'}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Preguntas</p>
                <p className="font-bold text-gray-900">{evaluation.responses?.questions?.length || 0}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Puntaje Mínimo</p>
                <p className="font-bold text-gray-900">{evaluation.passingScore || 60}%</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Estado</p>
                <p className="font-bold text-gray-900">{STATUS_CONFIG[evaluation.status]?.label || evaluation.status}</p>
              </div>
              {evaluation.score !== null && (
                <div className="p-4 bg-gradient-to-br from-green-50 to-white rounded-xl border border-green-200">
                  <p className="text-sm text-gray-600 mb-2">Puntaje</p>
                  <p className="font-bold text-green-600">{evaluation.score}%</p>
                </div>
              )}
              {evaluation.completedAt && (
                <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                  <p className="text-sm text-gray-600 mb-2">Completada</p>
                  <p className="font-bold text-gray-900">{new Date(evaluation.completedAt).toLocaleString('es-ES')}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-3">
              {evaluation.responses?.questions && evaluation.responses.questions.length > 0 ? (
                evaluation.responses.questions.map((q, idx) => (
                  <div key={idx} className="p-4 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200">
                    <p className="font-semibold text-gray-900">{idx + 1}. {q.text}</p>
                    <div className="mt-3 space-y-2">
                      {q.type === 'true_false' ? (
                        <>
                          <div className={`p-2 rounded ${q.correctAnswer === 0 ? 'bg-green-100 border-l-4 border-green-600' : 'bg-white'}`}>
                            <p className="text-sm text-gray-700">
                              {q.correctAnswer === 0 && '✓ '}Verdadero
                            </p>
                          </div>
                          <div className={`p-2 rounded ${q.correctAnswer === 1 ? 'bg-green-100 border-l-4 border-green-600' : 'bg-white'}`}>
                            <p className="text-sm text-gray-700">
                              {q.correctAnswer === 1 && '✓ '}Falso
                            </p>
                          </div>
                        </>
                      ) : (
                        q.options?.map((option, optIdx) => (
                          <div key={optIdx} className={`p-2 rounded ${q.correctAnswer === optIdx ? 'bg-green-100 border-l-4 border-green-600' : 'bg-white'}`}>
                            <p className="text-sm text-gray-700">
                              {optIdx === q.correctAnswer && '✓ '}{option}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">{q.points} puntos</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-600">No hay preguntas disponibles</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CreateEvaluationTab() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: 'PERSONALITY',
    passingScore: 60,
    dueDate: '',
    questions: []
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    type: 'multiple',
    options: [],
    correctAnswer: null,
    points: 5
  });
  const [newOption, setNewOption] = useState('');

  const handleAddQuestion = () => {
    if (!currentQuestion.text.trim()) {
      alert('Escribe una pregunta');
      return;
    }
    if (currentQuestion.type === 'multiple' && currentQuestion.options.length === 0) {
      alert('Añade al menos una opción');
      return;
    }
    if (currentQuestion.correctAnswer === null) {
      alert('Selecciona la respuesta correcta');
      return;
    }

    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, { ...currentQuestion, id: Date.now() }]
    }));
    setCurrentQuestion({ text: '', type: 'multiple', options: [], correctAnswer: null, points: 5 });
    setNewOption('');
  };

  const handleAddOption = () => {
    if (newOption.trim()) {
      setCurrentQuestion(prev => ({
        ...prev,
        options: [...prev.options, newOption]
      }));
      setNewOption('');
    }
  };

  const handleRemoveQuestion = (id) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id)
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const userId = localStorage.getItem('userId') || 'user-default';
      
      const payload = {
        title: formData.title,
        type: formData.type,
        passingScore: formData.passingScore,
        dueDate: formData.dueDate || null,
        companyId: COMPANY_ID,
        userId: userId,
        responses: {
          questions: formData.questions.map(q => ({
            id: q.id,
            text: q.text,
            type: q.type,
            options: q.options,
            correctAnswer: q.correctAnswer,
            points: q.points
          }))
        }
      };

      console.log('Enviando payload:', payload);

      const response = await fetch(`${API_URL}/evaluations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const responseData = await response.json();
      
      if (response.ok) {
        alert('Evaluación creada y publicada');
        setFormData({ title: '', type: 'PERSONALITY', passingScore: 60, dueDate: '', questions: [] });
        setStep(1);
      } else {
        alert('Error: ' + (responseData.error || 'Error al crear evaluación'));
        console.error('Error response:', responseData);
      }
    } catch (error) {
      alert('Error: ' + error.message);
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100">
        <div className="flex justify-between items-center">
          {[1, 2, 3].map((s, idx) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                s <= step ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-600'
              }`}>
                {s}
              </div>
              {idx < 2 && (
                <div className={`flex-1 h-1 mx-3 transition-all ${s <= step ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="bg-white rounded-2xl shadow-md p-8 space-y-6 border border-blue-100">
          <h3 className="text-2xl font-bold text-gray-900">Información Básica</h3>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Título de la Evaluación *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Ej: Evaluación de Personalidad Q1 2025"
              className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Evaluación *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
              >
                {Object.entries(EVALUATION_TYPES).map(([key, config]) => (
                  <option key={key} value={key}>{config.icon} {config.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Puntaje Mínimo (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.passingScore}
                onChange={(e) => setFormData(prev => ({ ...prev, passingScore: Number(e.target.value) }))}
                className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Vencimiento</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md p-8 space-y-6 border border-blue-100">
            <h3 className="text-2xl font-bold text-gray-900">Pregunta #{formData.questions.length + 1}</h3>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Texto de la Pregunta *</label>
              <textarea
                value={currentQuestion.text}
                onChange={(e) => setCurrentQuestion(prev => ({ ...prev, text: e.target.value }))}
                placeholder="Escribe la pregunta..."
                rows="3"
                className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo *</label>
                <select
                  value={currentQuestion.type}
                  onChange={(e) => setCurrentQuestion(prev => ({ ...prev, type: e.target.value, options: [], correctAnswer: null }))}
                  className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
                >
                  <option value="multiple">Opción Múltiple</option>
                  <option value="true_false">Verdadero/Falso</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Puntos</label>
                <input
                  type="number"
                  min="1"
                  value={currentQuestion.points}
                  onChange={(e) => setCurrentQuestion(prev => ({ ...prev, points: Number(e.target.value) }))}
                  className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Respuesta Correcta *</label>
                <select
                  value={currentQuestion.correctAnswer ?? ''}
                  onChange={(e) => setCurrentQuestion(prev => ({ ...prev, correctAnswer: e.target.value === '' ? null : Number(e.target.value) }))}
                  className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
                >
                  <option value="">Selecciona...</option>
                  {currentQuestion.type === 'true_false' ? (
                    <>
                      <option value="0">Verdadero</option>
                      <option value="1">Falso</option>
                    </>
                  ) : (
                    currentQuestion.options.map((option, idx) => (
                      <option key={idx} value={idx}>{idx + 1}. {option}</option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {currentQuestion.type === 'multiple' && (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Opciones de Respuesta</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddOption();
                      }
                    }}
                    placeholder="Escribe una opción..."
                    className="flex-1 px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-blue-50 to-white"
                  />
                  <button
                    onClick={handleAddOption}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold"
                  >
                    Añadir
                  </button>
                </div>
                <div className="space-y-2">
                  {currentQuestion.options.map((option, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={currentQuestion.correctAnswer === idx}
                        onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: idx }))}
                        className="w-5 h-5 text-blue-600 cursor-pointer"
                      />
                      <span className="flex-1 font-medium text-gray-900">{idx + 1}. {option}</span>
                      <button
                        onClick={() => setCurrentQuestion(prev => ({
                          ...prev,
                          options: prev.options.filter((_, i) => i !== idx),
                          correctAnswer: prev.correctAnswer === idx ? null : prev.correctAnswer
                        }))}
                        className="text-red-600 hover:text-red-700 font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentQuestion.type === 'true_false' && (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Selecciona la respuesta correcta</label>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={currentQuestion.correctAnswer === 0}
                      onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: 0 }))}
                      className="w-5 h-5 text-blue-600 cursor-pointer"
                    />
                    <span className="flex-1 font-medium text-gray-900">Verdadero</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={currentQuestion.correctAnswer === 1}
                      onChange={() => setCurrentQuestion(prev => ({ ...prev, correctAnswer: 1 }))}
                      className="w-5 h-5 text-blue-600 cursor-pointer"
                    />
                    <span className="flex-1 font-medium text-gray-900">Falso</span>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleAddQuestion}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Añadir Pregunta
            </button>
          </div>

          {formData.questions.length > 0 && (
            <div className="bg-white rounded-2xl shadow-md p-8 border border-blue-100 space-y-4">
              <h4 className="text-lg font-bold text-gray-900">Preguntas Añadidas ({formData.questions.length})</h4>
              {formData.questions.map((q, idx) => (
                <div key={q.id} className="p-4 border border-blue-200 rounded-lg flex justify-between items-start bg-gradient-to-r from-blue-50 to-white">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">Pregunta {idx + 1}: {q.text}</p>
                    <p className="text-sm text-gray-600 mt-2">
                      {q.type === 'true_false' 
                        ? `Respuesta: ${q.correctAnswer === 0 ? 'Verdadero' : 'Falso'}`
                        : `${q.options.length} opciones • Respuesta: ${q.options[q.correctAnswer]}`
                      } • {q.points} puntos
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemoveQuestion(q.id)}
                    className="text-red-600 hover:text-red-700 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-2xl shadow-md p-8 space-y-6 border border-blue-100">
          <h3 className="text-2xl font-bold text-gray-900">Revisar y Publicar</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
              <p className="text-xs text-gray-600 mb-2 font-semibold">TÍTULO</p>
              <p className="font-bold text-gray-900 line-clamp-2">{formData.title}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
              <p className="text-xs text-gray-600 mb-2 font-semibold">TIPO</p>
              <p className="font-bold text-gray-900">{EVALUATION_TYPES[formData.type].label}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
              <p className="text-xs text-gray-600 mb-2 font-semibold">PREGUNTAS</p>
              <p className="font-bold text-gray-900 text-2xl">{formData.questions.length}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
              <p className="text-xs text-gray-600 mb-2 font-semibold">PUNTAJE MÍN</p>
              <p className="font-bold text-gray-900 text-2xl">{formData.passingScore}%</p>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-r from-blue-50 to-white rounded-xl border border-blue-200 space-y-3">
            <p className="text-sm text-gray-600 mb-4 font-semibold">RESUMEN DE PREGUNTAS</p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {formData.questions.map((q, idx) => (
                <div key={q.id} className="p-3 bg-white rounded-lg border border-blue-100 text-sm">
                  <p className="font-semibold text-gray-900">{idx + 1}. {q.text}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {q.type === 'true_false' 
                      ? `Tipo: Verdadero/Falso • Respuesta: ${q.correctAnswer === 0 ? 'Verdadero' : 'Falso'}`
                      : `Opciones: ${q.options.length} • Respuesta: ${q.options[q.correctAnswer]}`
                    } | Puntos: {q.points}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 flex gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              Una vez publicada, la evaluación no podrá ser editada.
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between gap-4">
        <button
          onClick={() => setStep(Math.max(1, step - 1))}
          disabled={step === 1}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all disabled:opacity-50"
        >
          Atrás
        </button>
        
        {step < 3 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={step === 1 && !formData.title || step === 2 && formData.questions.length === 0}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            Siguiente
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Publicando...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Publicar
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function ResultsTab() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const response = await fetch(`${API_URL}/evaluations?companyId=${COMPANY_ID}&status=COMPLETED&limit=100`);
      
      if (response.ok) {
        const data = await response.json();
        setResults(data.data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
        <BarChart3 className="w-8 h-8 text-blue-600" />
        Resultados de Evaluaciones
      </h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-blue-100">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No hay resultados disponibles</p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((result) => (
            <ResultCard key={result.id} result={result} onView={setSelectedResult} />
          ))}
        </div>
      )}

      {selectedResult && (
        <ResultDetailModal result={selectedResult} onClose={() => setSelectedResult(null)} />
      )}
    </div>
  );
}

function ResultCard({ result, onView }) {
  const passed = result.score >= (result.passingScore || 60);

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all p-6 border border-blue-100 cursor-pointer"
         onClick={() => onView(result)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg">
            {result.user?.firstName?.[0]}{result.user?.lastName?.[0]}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-bold text-gray-900">{result.user?.firstName} {result.user?.lastName}</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 ${
                passed 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {passed ? 'APROBÓ' : 'NO APROBÓ'}
              </span>
            </div>

            <p className="text-sm text-gray-600 mb-3">{result.user?.email}</p>

            <div className="flex flex-wrap gap-4 text-sm mb-3">
              <span className="flex items-center gap-1 text-gray-600">
                <FileText className="w-4 h-4" />
                {result.title}
              </span>
              <span className="flex items-center gap-1 text-gray-600">
                <Calendar className="w-4 h-4" />
                {result.completedAt ? new Date(result.completedAt).toLocaleDateString('es-ES') : 'Pendiente'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    passed
                      ? 'bg-gradient-to-r from-green-400 to-emerald-500'
                      : 'bg-gradient-to-r from-red-400 to-rose-500'
                  }`}
                  style={{ width: `${result.score || 0}%` }}
                />
              </div>
              <span className="text-lg font-bold text-gray-900 w-16 text-right">{result.score || 0}%</span>
            </div>
          </div>
        </div>

        <button
          className="p-3 bg-blue-100 hover:bg-blue-200 rounded-xl transition-all text-blue-600"
          onClick={(e) => {
            e.stopPropagation();
            onView(result);
          }}
        >
          <Eye className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function ResultDetailModal({ result, onClose }) {
  const passed = result.score >= (result.passingScore || 60);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-blue-100"
           onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Detalle de Resultado</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-all"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="p-6 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center text-white font-bold text-2xl">
                {result.user?.firstName?.[0]}{result.user?.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{result.user?.firstName} {result.user?.lastName}</h3>
                <p className="text-gray-600">{result.user?.email}</p>
                <p className="text-sm text-gray-600 mt-2">{result.title}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`p-4 rounded-xl border-2 text-center ${passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className="text-sm text-gray-600 mb-2">PUNTAJE</p>
              <p className={`text-3xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>{result.score || 0}%</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border-2 border-blue-200 text-center">
              <p className="text-sm text-gray-600 mb-2">ESTADO</p>
              <p className={`text-lg font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {passed ? 'APROBÓ' : 'NO APROBÓ'}
              </p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border-2 border-blue-200 text-center">
              <p className="text-sm text-gray-600 mb-2">MÍNIMO</p>
              <p className="text-2xl font-bold text-gray-900">{result.passingScore || 60}%</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl border-2 border-blue-200 text-center">
              <p className="text-sm text-gray-600 mb-2">TIPO</p>
              <p className="text-lg font-bold text-gray-900">{EVALUATION_TYPES[result.type]?.label || result.type}</p>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-blue-50 to-white rounded-xl border border-blue-200">
            <p className="text-sm font-semibold text-gray-700 mb-3">INFORMACIÓN</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Completada el:</span>
                <span className="font-semibold text-gray-900">
                  {result.completedAt ? new Date(result.completedAt).toLocaleString('es-ES') : 'Pendiente'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tipo de evaluación:</span>
                <span className="font-semibold text-gray-900">{result.type}</span>
              </div>
            </div>
          </div>

          {passed && (
            <div className="p-4 bg-gradient-to-br from-green-50 to-white rounded-xl border-2 border-green-200 flex items-center gap-3">
              <Award className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-green-900">¡Felicidades!</p>
                <p className="text-sm text-green-800">El empleado ha aprobado exitosamente</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    yellow: 'from-yellow-500 to-orange-400',
    red: 'from-red-500 to-pink-500',
    purple: 'from-purple-500 to-pink-500'
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-blue-100 hover:shadow-lg transition-all">
      <div className={`p-3 bg-gradient-to-br ${colors[color]} rounded-lg inline-block mb-3 shadow-md`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <p className="text-sm font-semibold text-gray-600 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}