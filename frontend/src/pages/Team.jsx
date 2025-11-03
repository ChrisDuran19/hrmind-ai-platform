import { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Award,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Edit,
  Trash2,
  Eye,
  Download,
  X,
  ChevronDown,
  Loader2,
  Save,
  Clock
} from 'lucide-react';

// ==================== API CONFIGURATION ====================
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

console.log('🔧 API_URL configurado:', API_URL);

// ==================== API FUNCTIONS ====================
const api = {
  getAllEmployees: async (params = {}) => {
    try {
      const cleanParams = {};
      if (params.search) cleanParams.search = params.search;
      if (params.department && params.department !== 'all') {
        cleanParams.department = params.department;
      }
      if (params.status && params.status !== 'all') {
        cleanParams.status = params.status;
      }

      const queryString = new URLSearchParams(cleanParams).toString();
      const url = `${API_URL}/employees${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔍 Fetching employees from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response error:', response.status, errorText);
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Employees received:', data);
      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      throw error;
    }
  },

  createEmployee: async (data) => {
    try {
      const response = await fetch(`${API_URL}/employees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create employee');
      }

      return response.json();
    } catch (error) {
      console.error('Error creating employee:', error);
      throw error;
    }
  },

  updateEmployee: async ({ id, data }) => {
    try {
      const response = await fetch(`${API_URL}/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update employee');
      }

      return response.json();
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  },

  deleteEmployee: async (id) => {
    try {
      const response = await fetch(`${API_URL}/employees/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to delete employee');
      return response.json();
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  },

  getStats: async () => {
    try {
      const response = await fetch(`${API_URL}/employees/stats`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  },

  exportEmployees: async (format = 'json') => {
    try {
      const response = await fetch(`${API_URL}/employees/export?format=${format}`);
      
      if (!response.ok) throw new Error('Failed to export employees');

      if (format === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `employees_${new Date().toISOString()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        return { success: true };
      }

      return response.json();
    } catch (error) {
      console.error('Error exporting employees:', error);
      throw error;
    }
  }
};

// ==================== STATUS CONFIG ====================
const STATUS_CONFIG = {
  ACTIVE: {
    label: 'Activo',
    badge: 'bg-green-100 text-green-700 border-green-200',
    icon: CheckCircle
  },
  VACATION: {
    label: 'Vacaciones',
    badge: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Clock
  },
  INACTIVE: {
    label: 'Inactivo',
    badge: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: AlertCircle
  },
  TERMINATED: {
    label: 'Terminado',
    badge: 'bg-red-100 text-red-700 border-red-200',
    icon: AlertCircle
  }
};

// ==================== MAIN COMPONENT ====================
const Team = () => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedMember, setSelectedMember] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  // Queries
  const { data: employeesData, isLoading, error, refetch } = useQuery({
    queryKey: ['employees', searchTerm, filterDepartment, filterStatus],
    queryFn: () => api.getAllEmployees({
      search: searchTerm,
      department: filterDepartment,
      status: filterStatus
    }),
    retry: 1,
    staleTime: 30000,
    refetchOnWindowFocus: false
  });

  const { data: statsData } = useQuery({
    queryKey: ['employee-stats'],
    queryFn: api.getStats,
    retry: 1,
    staleTime: 60000,
    refetchOnWindowFocus: false
  });

  // Mutation

const createMutation = useMutation({
  mutationFn: api.createEmployee,
  onSuccess: (data) => {
    queryClient.invalidateQueries(['employees']);
    queryClient.invalidateQueries(['employee-stats']);
    setShowAddModal(false);
    
    // Mensaje de éxito más informativo
    const message = data.message || `Empleado ${data.data?.employeeCode || ''} creado exitosamente`;
    toast.success(`✅ ${message}`, {
      duration: 4000,
      position: 'top-center',
    });
  },
  onError: (error) => {
    console.error('❌ Error al crear empleado:', error);
    
    // Extraer mensaje de error más detallado
    let errorMessage = 'Error al crear el empleado';
    
    if (error.message) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    }
    
    toast.error(`❌ ${errorMessage}`, {
      duration: 5000,
      position: 'top-center',
    });
  }
});

  const updateMutation = useMutation({
    mutationFn: api.updateEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      queryClient.invalidateQueries(['employee-stats']);
      setShowEditModal(false);
      setEditingMember(null);
      toast.success('✅ Empleado actualizado exitosamente');
    },
    onError: (error) => {
      toast.error(`❌ ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      queryClient.invalidateQueries(['employee-stats']);
      toast.success('✅ Empleado eliminado exitosamente');
    },
    onError: (error) => {
      toast.error(`❌ ${error.message}`);
    }
  });

  const exportMutation = useMutation({
    mutationFn: api.exportEmployees,
    onSuccess: (data, format) => {
      if (format === 'json' && data.data) {
        const dataStr = JSON.stringify(data.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `employees_${new Date().toISOString()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      toast.success('✅ Empleados exportados exitosamente');
    },
    onError: (error) => {
      toast.error(`❌ ${error.message}`);
    }
  });

  // Handlers
  const handleDeleteMember = useCallback((id) => {
    if (window.confirm('¿Estás seguro de eliminar este empleado?')) {
      deleteMutation.mutate(id);
    }
  }, [deleteMutation]);

  const handleEditMember = useCallback((member) => {
    setEditingMember(member);
    setShowEditModal(true);
  }, []);

  const handleExport = useCallback((format) => {
    exportMutation.mutate(format);
  }, [exportMutation]);

  // Computed values
  const employees = employeesData?.data || [];
  const stats = statsData?.data || {};

  const departments = useMemo(() => {
    if (!employees || employees.length === 0) return [];
    return [...new Set(employees.map(m => m.department))].filter(Boolean);
  }, [employees]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-purple-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
          </div>
          <p className="text-gray-600 font-medium">Cargando equipo...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Error al cargar</h3>
          <p className="text-gray-600 mb-4">{error?.message || 'No se pudo cargar la información del equipo'}</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Gestión de Equipo
            </h1>
            <p className="text-gray-600">Administra y monitorea tu equipo de trabajo</p>
          </div>

          <div className="flex gap-3">
            <ExportButton onExport={handleExport} isExporting={exportMutation.isPending} />
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Agregar Miembro
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <StatsSection stats={stats} />

        {/* Filters */}
        <FiltersSection
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterDepartment={filterDepartment}
          setFilterDepartment={setFilterDepartment}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          viewMode={viewMode}
          setViewMode={setViewMode}
          departments={departments}
        />

        {/* Members List */}
        {employees.length === 0 ? (
          <EmptyState
            onClearFilters={() => {
              setSearchTerm('');
              setFilterDepartment('all');
              setFilterStatus('all');
            }}
            onAddClick={() => setShowAddModal(true)}
          />
        ) : (
          <MembersList
            members={employees}
            viewMode={viewMode}
            onView={setSelectedMember}
            onEdit={handleEditMember}
            onDelete={handleDeleteMember}
          />
        )}

        {/* Modals */}
        <AnimatePresence>
          {showAddModal && (
            <AddMemberModal
              onClose={() => setShowAddModal(false)}
              onCreate={(data) => createMutation.mutate(data)}
              isCreating={createMutation.isPending}
              departments={departments}
            />
          )}

          {showEditModal && editingMember && (
            <EditMemberModal
              member={editingMember}
              onClose={() => {
                setShowEditModal(false);
                setEditingMember(null);
              }}
              onUpdate={(data) => updateMutation.mutate({ id: editingMember.id, data })}
              isUpdating={updateMutation.isPending}
              departments={departments}
            />
          )}

          {selectedMember && (
            <MemberDetailModal
              member={selectedMember}
              onClose={() => setSelectedMember(null)}
              onEdit={handleEditMember}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ==================== EXPORT BUTTON ====================
function ExportButton({ onExport, isExporting }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={isExporting}
        className="px-4 py-2 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-gray-400 transition-all flex items-center gap-2 disabled:opacity-50"
      >
        {isExporting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Download className="w-5 h-5" />
        )}
        Exportar
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 z-20">
            <button
              onClick={() => {
                onExport('json');
                setShowMenu(false);
              }}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors rounded-t-xl"
            >
              Exportar JSON
            </button>
            <button
              onClick={() => {
                onExport('csv');
                setShowMenu(false);
              }}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors rounded-b-xl"
            >
              Exportar CSV
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ==================== STATS SECTION ====================
function StatsSection({ stats }) {
  const statsCards = [
    {
      label: 'Total Miembros',
      value: stats.total || 0,
      icon: Users,
      color: 'blue'
    },
    {
      label: 'Activos',
      value: stats.byStatus?.ACTIVE || 0,
      icon: CheckCircle,
      color: 'green'
    },
    {
      label: 'En Vacaciones',
      value: stats.byStatus?.VACATION || 0,
      icon: Clock,
      color: 'purple'
    },
    {
      label: 'Performance Promedio',
      value: `${Math.round(stats.avgPerformance || 0)}%`,
      icon: TrendingUp,
      color: 'orange'
    }
  ];

  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {statsCards.map((stat, idx) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ y: -4, scale: 1.02 }}
          className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${colors[stat.color]}`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
          <p className="text-gray-600 text-sm">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

// ==================== FILTERS SECTION ====================
function FiltersSection({
  searchTerm,
  setSearchTerm,
  filterDepartment,
  setFilterDepartment,
  filterStatus,
  setFilterStatus,
  showFilters,
  setShowFilters,
  viewMode,
  setViewMode,
  departments
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, email o rol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
            showFilters ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Filter className="w-5 h-5" />
          Filtros
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>

        <div className="flex bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'grid' ? 'bg-white shadow-md' : 'text-gray-600'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'list' ? 'bg-white shadow-md' : 'text-gray-600'
            }`}
          >
            Lista
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Departamento</label>
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              >
                <option value="all">Todos</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              >
                <option value="all">Todos</option>
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ==================== MEMBERS LIST ====================
function MembersList({ members, viewMode, onView, onEdit, onDelete }) {
  if (viewMode === 'grid') {
    return (
      <motion.div
        key="grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {members.map((member, idx) => (
          <MemberCard
            key={member.id}
            member={member}
            index={idx}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      key="list"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Miembro</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Código</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Rol</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Departamento</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Performance</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {members.map((member, idx) => (
              <motion.tr
                key={member.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(`${member.firstName} ${member.lastName}`)}&background=random`}
                      alt={`${member.firstName} ${member.lastName}`}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{member.firstName} {member.lastName}</p>
                      <p className="text-sm text-gray-600">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                    {member.employeeCode}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-700">{member.role}</td>
                <td className="px-6 py-4 text-gray-700">{member.department}</td>
                <td className="px-6 py-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_CONFIG[member.status]?.badge || STATUS_CONFIG.ACTIVE.badge}`}>
                    {STATUS_CONFIG[member.status]?.label || 'Activo'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-[100px]">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                        style={{ width: `${member.performance}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{member.performance}%</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => onView(member)}
                      className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Ver detalles"
                    >
                      <Eye className="w-4 h-4 text-blue-600" />
                    </button>
                    <button
                      onClick={() => onEdit(member)}
                      className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4 text-purple-600" />
                    </button>
                    <button
                      onClick={() => onDelete(member.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ==================== MEMBER CARD ====================
function MemberCard({ member, index, onView, onEdit, onDelete }) {
  const statusConfig = STATUS_CONFIG[member.status] || STATUS_CONFIG.ACTIVE;
  const avatarUrl = member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(`${member.firstName} ${member.lastName}`)}&background=random`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group"
    >
      {/* Header with gradient */}
      <div className="h-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 relative">
        <div className="absolute -bottom-12 left-6">
          <div className="relative">
            <img
              src={avatarUrl}
              alt={`${member.firstName} ${member.lastName}`}
              className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl object-cover"
            />
            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white ${member.status === 'ACTIVE' ? 'bg-green-500' : 'bg-blue-500'}`} />
          </div>
        </div>

        {/* Actions */}
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-white rounded-lg shadow-lg p-1 flex gap-1">
            <button
              onClick={() => onEdit(member)}
              className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
              title="Editar"
            >
              <Edit className="w-4 h-4 text-blue-600" />
            </button>
            <button
              onClick={() => onView(member)}
              className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
              title="Ver detalles"
            >
              <Eye className="w-4 h-4 text-purple-600" />
            </button>
            <button
              onClick={() => onDelete(member.id)}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pt-16 px-6 pb-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {member.firstName} {member.lastName}
          </h3>
          <p className="text-blue-600 font-medium text-sm mb-2">{member.role}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">
              {member.employeeCode}
            </span>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.badge}`}>
              {statusConfig.label}
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Briefcase className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{member.department}</span>
          </div>
          {member.location && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{member.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span>
              Desde {new Date(member.joinDate).toLocaleDateString('es-ES', {
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Performance Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600 font-medium">Performance</span>
            <span className="text-blue-600 font-bold">{member.performance}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${member.performance}%` }}
              transition={{ duration: 1, delay: index * 0.1 }}
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-gray-900">{member.projects}</p>
            <p className="text-xs text-gray-600">Proyectos</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-gray-900">{member.tasksCompleted}</p>
            <p className="text-xs text-gray-600">Tareas</p>
          </div>
        </div>

        {/* Contact Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => window.location.href = `mailto:${member.email}`}
            className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" />
            <span className="text-sm">Email</span>
          </button>
          {member.phone && (
            <button
              onClick={() => window.location.href = `tel:${member.phone}`}
              className="flex-1 px-4 py-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-colors flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span className="text-sm">Llamar</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ==================== ADD MEMBER MODAL ====================
// Reemplaza la función AddMemberModal en Team.jsx

function AddMemberModal({ onClose, onCreate, isCreating, departments }) {
  // ID de la compañía ConnectionActive desde tu base de datos
  const CONNECTION_ACTIVE_ID = '1187801f-e4f2-469d-95d1-900044f6f3f8';
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    location: '',
    joinDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    companyId: CONNECTION_ACTIVE_ID // Ya establecemos el ID directamente
  });

  const [error, setError] = useState('');

  useEffect(() => {
    // Guardar en localStorage para futuras sesiones
    const userData = {
      companyId: CONNECTION_ACTIVE_ID,
      email: 'admin@connectionactive.com',
      role: 'ADMIN',
      companyName: 'ConnectionActive'
    };
    localStorage.setItem('user', JSON.stringify(userData));
    console.log('✅ Company ID configurado:', CONNECTION_ACTIVE_ID);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.firstName?.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    
    if (!formData.lastName?.trim()) {
      setError('El apellido es obligatorio');
      return;
    }
    
    if (!formData.email?.trim()) {
      setError('El email es obligatorio');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('El email no tiene un formato válido');
      return;
    }
    
    if (!formData.role?.trim()) {
      setError('El rol es obligatorio');
      return;
    }
    
    if (!formData.department?.trim()) {
      setError('El departamento es obligatorio');
      return;
    }

    const cleanData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone?.trim() || null,
      role: formData.role.trim(),
      department: formData.department.trim(),
      location: formData.location?.trim() || null,
      joinDate: formData.joinDate,
      status: formData.status,
      companyId: formData.companyId
    };

    console.log('📤 Enviando datos del empleado:', cleanData);
    onCreate(cleanData);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-2xl font-bold text-white">Agregar Nuevo Miembro</h2>
            <p className="text-sm text-white/80 mt-1">ConnectionActive</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <form className="p-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Cristian"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Apellido <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Durango"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="cristian.durango@connectionactive.com"
              required
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+57 304 109 9594"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Ubicación</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Bogotá, Colombia"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Rol <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="Desarrollador Full Stack"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Departamento <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Tecnología"
                required
                list="departments-list"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
              <datalist id="departments-list">
                {departments.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Ingreso</label>
              <input
                type="date"
                value={formData.joinDate}
                onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              >
                <option value="ACTIVE">Activo</option>
                <option value="VACATION">Vacaciones</option>
                <option value="INACTIVE">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Agregar Miembro
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
// ==================== EDIT MEMBER MODAL ====================
function EditMemberModal({ member, onClose, onUpdate, isUpdating, departments }) {
  const [formData, setFormData] = useState({
    firstName: member.firstName || '',
    lastName: member.lastName || '',
    email: member.email || '',
    phone: member.phone || '',
    role: member.role || '',
    department: member.department || '',
    location: member.location || '',
    status: member.status || 'ACTIVE',
    performance: member.performance || 0,
    projects: member.projects || 0,
    tasksCompleted: member.tasksCompleted || 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-2xl font-bold text-white">Editar Miembro</h2>
            <p className="text-sm text-white/80 mt-1">{member.employeeCode}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <form className="p-8 space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Apellido</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Ubicación</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Rol</label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Departamento</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                list="edit-departments-list"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
              <datalist id="edit-departments-list">
                {departments.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
            >
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 space-y-4">
            <h3 className="font-semibold text-gray-900">Métricas de Desempeño</h3>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Performance (0-100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.performance}
                onChange={(e) => setFormData({ ...formData, performance: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Proyectos</label>
                <input
                  type="number"
                  min="0"
                  value={formData.projects}
                  onChange={(e) => setFormData({ ...formData, projects: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tareas Completadas</label>
                <input
                  type="number"
                  min="0"
                  value={formData.tasksCompleted}
                  onChange={(e) => setFormData({ ...formData, tasksCompleted: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Actualizando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ==================== MEMBER DETAIL MODAL ====================
function MemberDetailModal({ member, onClose, onEdit }) {
  const statusConfig = STATUS_CONFIG[member.status] || STATUS_CONFIG.ACTIVE;
  const avatarUrl = member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(`${member.firstName} ${member.lastName}`)}&background=random`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-white">Detalles del Miembro</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-6 mb-8">
            <img
              src={avatarUrl}
              alt={`${member.firstName} ${member.lastName}`}
              className="w-24 h-24 rounded-2xl shadow-xl object-cover"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {member.firstName} {member.lastName}
              </h3>
              <p className="text-blue-600 font-medium mb-2">{member.role}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                  {member.employeeCode}
                </span>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.badge}`}>
                  {statusConfig.label}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm font-semibold text-gray-600 mb-1 block">Email</label>
              <div className="flex items-center gap-2 text-gray-900">
                <Mail className="w-4 h-4 text-blue-600" />
                <span className="break-all">{member.email}</span>
              </div>
            </div>
            {member.phone && (
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Teléfono</label>
                <div className="flex items-center gap-2 text-gray-900">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span>{member.phone}</span>
                </div>
              </div>
            )}
            {member.location && (
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Ubicación</label>
                <div className="flex items-center gap-2 text-gray-900">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>{member.location}</span>
                </div>
              </div>
            )}
            <div>
              <label className="text-sm font-semibold text-gray-600 mb-1 block">Departamento</label>
              <div className="flex items-center gap-2 text-gray-900">
                <Briefcase className="w-4 h-4 text-blue-600" />
                <span>{member.department}</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 mb-1 block">Fecha de Ingreso</label>
              <div className="flex items-center gap-2 text-gray-900">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>
                  {new Date(member.joinDate).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 mb-1 block">Performance</label>
              <div className="flex items-center gap-2 text-gray-900">
                <Award className="w-4 h-4 text-blue-600" />
                <span className="font-bold">{member.performance}%</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 mb-6">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Estadísticas</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">{member.projects}</div>
                <div className="text-sm text-gray-600">Proyectos Activos</div>
              </div>
              <div className="bg-white rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">{member.tasksCompleted}</div>
                <div className="text-sm text-gray-600">Tareas Completadas</div>
              </div>
              <div className="bg-white rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-green-600 mb-1">{member.performance}%</div>
                <div className="text-sm text-gray-600">Rendimiento</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => window.location.href = `mailto:${member.email}`}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Enviar Email
            </button>
            <button
              onClick={() => {
                onEdit(member);
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              <Edit className="w-5 h-5" />
              Editar Perfil
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ==================== EMPTY STATE ====================
function EmptyState({ onClearFilters, onAddClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-lg p-12 text-center"
    >
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Users className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">No se encontraron miembros</h3>
      <p className="text-gray-600 mb-6">
        Intenta ajustar los filtros o agregar nuevos miembros al equipo
      </p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onClearFilters}
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
        >
          Limpiar Filtros
        </button>
        <button
          onClick={onAddClick}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center gap-2"
        >
          <UserPlus className="w-5 h-5" />
          Agregar Miembro
        </button>
      </div>
    </motion.div>
  );
}

export default Team;