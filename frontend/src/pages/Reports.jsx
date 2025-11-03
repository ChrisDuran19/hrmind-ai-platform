import { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Trash2,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Users,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Filter,
  Calendar,
  Building2,
  Sparkles,
  Eye,
  Share2
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const Reports = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [filters, setFilters] = useState({
    department: 'all',
    reportType: 'all',
    format: 'pdf'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [stats, setStats] = useState({
    totalReports: 0,
    thisMonth: 0,
    totalSize: 0
  });
  const [departments, setDepartments] = useState([]);
  const [companyData, setCompanyData] = useState(null);

  const reportTypes = [
    {
      id: 'climate',
      name: 'Clima Laboral',
      icon: '🌤️',
      description: 'Análisis completo del ambiente de trabajo',
      color: 'from-blue-500 to-cyan-500',
      endpoint: '/climate-report'
    },
    {
      id: 'performance',
      name: 'Desempeño',
      icon: '📈',
      description: 'Evaluaciones y métricas de rendimiento',
      color: 'from-purple-500 to-pink-500',
      endpoint: '/performance-report'
    },
    {
      id: 'burnout',
      name: 'Burnout',
      icon: '🔥',
      description: 'Análisis de agotamiento laboral',
      color: 'from-orange-500 to-red-500',
      endpoint: '/burnout-report'
    },
    {
      id: 'employees',
      name: 'Empleados',
      icon: '👥',
      description: 'Reporte general de empleados',
      color: 'from-green-500 to-emerald-500',
      endpoint: '/employees-report'
    },
    {
      id: 'evaluations',
      name: 'Evaluaciones',
      icon: '✅',
      description: 'Resumen de evaluaciones realizadas',
      color: 'from-indigo-500 to-purple-500',
      endpoint: '/evaluations-report'
    }
  ];

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('No hay sesión activa');
      }

      await loadDepartments(token);
      await loadGeneratedReports(token);
      await loadStats(token);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/employees`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Error al cargar departamentos');

      const data = await response.json();
      const uniqueDepts = [...new Set(data.map(emp => emp.department))].filter(Boolean);

      setDepartments([
        { value: 'all', label: 'Todos los departamentos' },
        ...uniqueDepts.map(dept => ({ value: dept, label: dept }))
      ]);
    } catch (err) {
      console.error('Error loading departments:', err);
      setDepartments([{ value: 'all', label: 'Todos los departamentos' }]);
    }
  };

  const loadGeneratedReports = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedReports(data);
      }
    } catch (err) {
      console.error('Error loading reports:', err);
    }
  };

  const loadStats = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedReport) {
      alert('Por favor selecciona un tipo de reporte');
      return;
    }

    setIsGenerating(true);

    try {
      const token = localStorage.getItem('token');
      const reportConfig = reportTypes.find(r => r.id === selectedReport);

      const response = await fetch(`${API_BASE_URL}/reports/generate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: selectedReport,
          department: filters.department,
          format: filters.format,
          dateRange: dateRange,
          includeCharts: true,
          includeAnalysis: true
        })
      });

      if (!response.ok) {
        throw new Error('Error al generar el reporte');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportConfig.name}_${new Date().toISOString().split('T')[0]}.${filters.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      const newReport = {
        id: Date.now(),
        name: `${reportConfig.name} - ${new Date().toLocaleDateString()}`,
        type: selectedReport,
        date: new Date().toISOString().split('T')[0],
        format: filters.format,
        size: `${(blob.size / (1024 * 1024)).toFixed(2)} MB`,
        status: 'completed',
        downloadUrl: url
      };

      setGeneratedReports(prev => [newReport, ...prev]);

      setStats(prev => ({
        totalReports: prev.totalReports + 1,
        thisMonth: prev.thisMonth + 1,
        totalSize: prev.totalSize + blob.size
      }));

      alert('✅ Reporte generado exitosamente');
    } catch (err) {
      console.error('Error generating report:', err);
      alert(`❌ Error al generar el reporte: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (report) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/reports/download/${report.id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Error al descargar');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.name}.${report.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      alert(`📥 Descargando ${report.name}...`);
    } catch (err) {
      console.error('Error downloading:', err);
      alert('Error al descargar el reporte');
    }
  };

  const handleDelete = async (reportId) => {
    if (!confirm('¿Estás seguro de eliminar este reporte?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/reports/${reportId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        setGeneratedReports(prev => prev.filter(r => r.id !== reportId));
        alert('🗑️ Reporte eliminado');
      }
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  const getFormatIcon = (format) => {
    switch (format) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-600" />;
      case 'xlsx':
        return <FileText className="w-5 h-5 text-green-600" />;
      case 'csv':
        return <FileText className="w-5 h-5 text-blue-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-8 border-transparent border-t-blue-500 border-r-purple-500 animate-spin" />
            <div className="absolute inset-3 rounded-full border-8 border-transparent border-t-pink-500 animate-spin" style={{ animationDirection: 'reverse' }} />
          </div>
          <p className="text-gray-600 font-semibold text-lg animate-pulse">
            Cargando generador de reportes...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error al cargar</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadInitialData}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="w-10 h-10 text-blue-600" />
                <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Generador de Reportes
                </h1>
              </div>
              <p className="text-gray-600 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Crea reportes personalizados con datos en tiempo real
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-4 shadow-lg">
              <BarChart3 className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel de configuración */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tipos de reporte */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Filter className="w-6 h-6 text-blue-600" />
                Tipo de Reporte
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reportTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedReport(type.id)}
                    className={`relative overflow-hidden rounded-xl p-6 text-left transition-all ${
                      selectedReport === type.id
                        ? 'ring-4 ring-blue-500 shadow-xl scale-105'
                        : 'hover:shadow-lg hover:scale-102 border-2 border-gray-200'
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${type.color} opacity-10`} />
                    <div className="relative">
                      <div className="text-4xl mb-3">{type.icon}</div>
                      <h3 className="font-bold text-gray-900 mb-1 text-lg">{type.name}</h3>
                      <p className="text-sm text-gray-600">{type.description}</p>
                      {selectedReport === type.id && (
                        <div className="mt-3 flex items-center gap-2 text-blue-600 font-semibold text-sm">
                          <CheckCircle className="w-5 h-5" />
                          Seleccionado
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Filtros avanzados */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-purple-600" />
                Filtros Avanzados
              </h2>
              <div className="space-y-4">
                {/* Departamento */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Departamento
                  </label>
                  <select
                    value={filters.department}
                    onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                  >
                    {departments.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rango de fechas */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                      <Calendar className="w-4 h-4" />
                      Fecha inicio
                    </label>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                      <Calendar className="w-4 h-4" />
                      Fecha fin
                    </label>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Formato */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Formato de exportación
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'pdf', label: 'PDF', color: 'red' },
                      { value: 'xlsx', label: 'Excel', color: 'green' },
                      { value: 'csv', label: 'CSV', color: 'blue' }
                    ].map((format) => (
                      <button
                        key={format.value}
                        onClick={() => setFilters({ ...filters, format: format.value })}
                        className={`py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                          filters.format === format.value
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                        {format.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Botón de generación */}
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating || !selectedReport}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-xl transition-all flex items-center justify-center gap-3 text-lg ${
                isGenerating || !selectedReport
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-2xl hover:scale-102'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  Generando reporte...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Generar Reporte con IA
                </>
              )}
            </button>
          </div>

          {/* Panel de reportes generados */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-green-600" />
                  Reportes Recientes
                </h2>
                <button
                  onClick={() => loadGeneratedReports(localStorage.getItem('token'))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {generatedReports.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No hay reportes generados</p>
                    <p className="text-sm">Genera tu primer reporte</p>
                  </div>
                ) : (
                  generatedReports.map((report) => (
                    <div
                      key={report.id}
                      className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-4 border-2 border-gray-200 hover:shadow-md hover:border-blue-300 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getFormatIcon(report.format)}
                            <h3 className="font-semibold text-gray-900 text-sm">
                              {report.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {report.date}
                            </span>
                            <span>•</span>
                            <span>{report.size}</span>
                            <span>•</span>
                            <span className="uppercase font-semibold px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                              {report.format}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDownload(report)}
                          className="flex-1 py-2 px-3 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Descargar
                        </button>
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="py-2 px-3 bg-red-100 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Estadísticas
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Total reportes
                  </span>
                  <span className="font-bold text-3xl">{stats.totalReports}</span>
                </div>
                <div className="h-px bg-white/20" />
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Este mes
                  </span>
                  <span className="font-bold text-3xl">{stats.thisMonth}</span>
                </div>
                <div className="h-px bg-white/20" />
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Espacio usado
                  </span>
                  <span className="font-bold text-xl">
                    {(stats.totalSize / (1024 * 1024)).toFixed(1)} MB
                  </span>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg p-6 border-2 border-green-200">
              <h3 className="text-lg font-bold text-green-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                💡 Consejo
              </h3>
              <p className="text-green-800 text-sm leading-relaxed">
                Los reportes se generan con datos en tiempo real de tu base de datos. 
                Para obtener mejores insights, asegúrate de tener datos actualizados en todas las secciones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;