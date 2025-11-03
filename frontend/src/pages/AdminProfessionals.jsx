import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Check,
  X,
  Brain,
  Scale,
  Star,
  Clock,
  Users,
  AlertCircle
} from 'lucide-react';
import { professionalService } from '../services/professionalService';

export default function AdminProfessionals() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState(null);

  // Estado para el formulario
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    type: 'PSYCHOLOGY',
    specialty: '',
    description: '',
    experience: 0,
    price: 0,
    languages: [],
    certifications: [],
    specialties: [],
    availability: 'ONLINE'
  });

  // Obtener profesionales con React Query
  const { data: professionals = [], isLoading: isProfessionalsLoading, error, refetch } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => professionalService.getProfessionals(),
    staleTime: 5 * 60 * 1000,
  });

  // Mutation para crear profesional
  const createMutation = useMutation({
    mutationFn: (data) => professionalService.createProfessional(data),
    onSuccess: () => {
      toast.success('Profesional agregado exitosamente');
      setShowAddModal(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Mutation para actualizar profesional
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => professionalService.updateProfessional(id, data),
    onSuccess: () => {
      toast.success('Profesional actualizado exitosamente');
      setShowEditModal(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Mutation para aprobar profesional
  const approveMutation = useMutation({
    mutationFn: (id) => professionalService.approveProfessional(id),
    onSuccess: () => {
      toast.success('Profesional aprobado');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Mutation para rechazar profesional
  const rejectMutation = useMutation({
    mutationFn: (id) => professionalService.rejectProfessional(id),
    onSuccess: () => {
      toast.success('Profesional rechazado');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Mutation para eliminar profesional
  const deleteMutation = useMutation({
    mutationFn: (id) => professionalService.deleteProfessional(id),
    onSuccess: () => {
      toast.success('Profesional eliminado');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Estadísticas
  const stats = {
    total: professionals.length,
    active: professionals.filter(p => p.isActive).length,
    pending: professionals.filter(p => p.status === 'PENDING').length,
    psychology: professionals.filter(p => p.type === 'PSYCHOLOGY').length,
    law: professionals.filter(p => p.type === 'LAW').length,
    avgRating: professionals.length > 0 
      ? (professionals.reduce((acc, p) => acc + (p.rating || 0), 0) / professionals.length).toFixed(1)
      : 0,
    totalSessions: professionals.reduce((acc, p) => acc + (p.totalSessions || 0), 0),
    avgSatisfaction: professionals.length > 0
      ? (professionals.reduce((acc, p) => acc + (p.satisfaction || 0), 0) / professionals.length).toFixed(1)
      : 0
  };

  // Filtrar profesionales
  const filteredProfessionals = professionals.filter(prof => {
    const matchesSearch = 
      prof.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || prof.type === filterType;
    const matchesStatus = filterStatus === 'all' || prof.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  // Resetear formulario
  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      type: 'PSYCHOLOGY',
      specialty: '',
      description: '',
      experience: 0,
      price: 0,
      languages: [],
      certifications: [],
      specialties: [],
      availability: 'ONLINE'
    });
    setSelectedProfessional(null);
  };

  // Abrir modal de edición
  const handleEditProfessional = (prof) => {
    setFormData(prof);
    setSelectedProfessional(prof);
    setShowEditModal(true);
  };

  // Guardar cambios
  const handleSaveChanges = (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.specialty) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }
    updateMutation.mutate({
      id: selectedProfessional.id,
      data: formData
    });
  };

  // Ver detalles
  const handleViewDetails = (prof) => {
    setSelectedProfessional(prof);
    setShowDetailsModal(true);
  };

  // Agregar profesional
  const handleAddProfessional = (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.specialty) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }
    createMutation.mutate(formData);
  };

  // Aprobar
  const handleApprove = (id) => {
    if (confirm('¿Estás seguro de que deseas aprobar este profesional?')) {
      approveMutation.mutate(id);
    }
  };

  // Rechazar
  const handleReject = (id) => {
    if (confirm('¿Estás seguro de que deseas rechazar este profesional?')) {
      rejectMutation.mutate(id);
    }
  };

  // Eliminar
  const handleDelete = (id) => {
    if (confirm('¿Estás seguro de eliminar este profesional? Esta acción no se puede deshacer.')) {
      deleteMutation.mutate(id);
    }
  };

  // Manejo de error
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <AlertCircle className="w-8 h-8 text-red-600 mb-4" />
            <h2 className="text-xl font-bold text-red-900 mb-2">Error al cargar datos</h2>
            <p className="text-red-700 mb-4">{error.message}</p>
            <button 
              onClick={() => refetch()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Función auxiliar para obtener clases de color
  const getColorClasses = (color) => {
    const bgMap = {
      blue: 'bg-blue-100',
      green: 'bg-green-100',
      yellow: 'bg-yellow-100',
      purple: 'bg-purple-100'
    };
    const textMap = {
      blue: 'text-blue-600',
      green: 'text-green-600',
      yellow: 'text-yellow-600',
      purple: 'text-purple-600'
    };
    return {
      bg: bgMap[color] || 'bg-gray-100',
      text: textMap[color] || 'text-gray-600'
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-black text-gray-900 mb-2">
                Gestión de Profesionales
              </h1>
              <p className="text-gray-600">
                Administra psicólogos y abogados de la plataforma
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowAddModal(true);
              }}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-5 h-5" />
              Agregar Profesional
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Profesionales", value: stats.total, icon: Users, color: "blue" },
            { label: "Activos", value: stats.active, icon: Check, color: "green" },
            { label: "Pendientes", value: stats.pending, icon: Clock, color: "yellow" },
            { label: "Rating Promedio", value: stats.avgRating, icon: Star, color: "purple" }
          ].map((stat, index) => {
            const { bg, text } = getColorClasses(stat.color);
            return (
              <div key={index} className="bg-white rounded-lg p-6 shadow hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${bg}`}>
                    <stat.icon className={`w-6 h-6 ${text}`} />
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-gray-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg p-6 shadow mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por nombre, email o especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los tipos</option>
              <option value="PSYCHOLOGY">Psicología</option>
              <option value="LAW">Derecho</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="APPROVED">Aprobados</option>
              <option value="PENDING">Pendientes</option>
              <option value="REJECTED">Rechazados</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isProfessionalsLoading && (
          <div className="bg-white rounded-lg p-12 shadow text-center">
            <Clock className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando profesionales...</p>
          </div>
        )}

        {/* Professionals Table */}
        {!isProfessionalsLoading && filteredProfessionals.length > 0 && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Profesional</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Tipo</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Experiencia</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Rating</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Sesiones</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Precio</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Estado</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredProfessionals.map((prof) => (
                    <tr key={prof.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">{prof.firstName} {prof.lastName}</p>
                        <p className="text-sm text-gray-500">{prof.email}</p>
                        <p className="text-xs text-gray-400">{prof.specialty}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {prof.type === 'PSYCHOLOGY' ? <Brain className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
                          {prof.type === 'PSYCHOLOGY' ? 'Psicología' : 'Derecho'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-900">{prof.experience} años</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-bold text-gray-900">{prof.rating || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-900">{prof.totalSessions || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-blue-600">${prof.price?.toLocaleString('es-CO') || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                          prof.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                          prof.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {prof.status === 'APPROVED' && <Check className="w-3 h-3" />}
                          {prof.status === 'PENDING' && <Clock className="w-3 h-3" />}
                          {prof.status === 'REJECTED' && <X className="w-3 h-3" />}
                          {prof.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {prof.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleApprove(prof.id)}
                                className="p-2 hover:bg-green-50 rounded-lg transition-all"
                                title="Aprobar"
                              >
                                <Check className="w-5 h-5 text-green-600" />
                              </button>
                              <button
                                onClick={() => handleReject(prof.id)}
                                className="p-2 hover:bg-red-50 rounded-lg transition-all"
                                title="Rechazar"
                              >
                                <X className="w-5 h-5 text-red-600" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewDetails(prof)}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-all"
                            title="Ver detalles"
                          >
                            <Eye className="w-5 h-5 text-blue-600" />
                          </button>
                          <button
                            onClick={() => handleEditProfessional(prof)}
                            className="p-2 hover:bg-purple-50 rounded-lg transition-all"
                            title="Editar"
                          >
                            <Edit className="w-5 h-5 text-purple-600" />
                          </button>
                          <button
                            onClick={() => handleDelete(prof.id)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-all"
                            title="Eliminar"
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isProfessionalsLoading && filteredProfessionals.length === 0 && (
          <div className="bg-white rounded-lg p-12 shadow text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg font-medium">No se encontraron profesionales</p>
            <p className="text-gray-500 text-sm mt-2">Intenta ajustar los filtros de búsqueda</p>
          </div>
        )}

        {/* Add Professional Modal */}
        {showAddModal && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowAddModal(false)}></div>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Agregar Nuevo Profesional</h2>
                    <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                      <X className="w-6 h-6 text-gray-600" />
                    </button>
                  </div>
                </div>
                <form onSubmit={handleAddProfessional} className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Ana María"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Apellido *</label>
                      <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Rodríguez"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="email@ejemplo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="+57 300 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo *</label>
                      <select
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="PSYCHOLOGY">Psicología</option>
                        <option value="LAW">Derecho</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Especialidad *</label>
                      <input
                        type="text"
                        required
                        value={formData.specialty}
                        onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Psicología Organizacional"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Años de Experiencia *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.experience}
                        onChange={(e) => setFormData({...formData, experience: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="15"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Precio por Sesión (COP) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="80000"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Disponibilidad *</label>
                      <select
                        required
                        value={formData.availability}
                        onChange={(e) => setFormData({...formData, availability: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="ONLINE">Online</option>
                        <option value="IN_PERSON">Presencial</option>
                        <option value="BOTH">Ambos</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción *</label>
                      <textarea
                        required
                        rows="4"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="Describe la experiencia y enfoque del profesional..."
                      ></textarea>
                    </div>
                  </div>
                  <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors disabled:opacity-50"
                    >
                      {createMutation.isPending ? 'Guardando...' : 'Agregar Profesional'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* Edit Professional Modal */}
        {showEditModal && selectedProfessional && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowEditModal(false)}></div>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Editar Profesional</h2>
                    <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                      <X className="w-6 h-6 text-gray-600" />
                    </button>
                  </div>
                </div>
                <form onSubmit={handleSaveChanges} className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Ana María"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Apellido *</label>
                      <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Rodríguez"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="email@ejemplo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="+57 300 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo *</label>
                      <select
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="PSYCHOLOGY">Psicología</option>
                        <option value="LAW">Derecho</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Especialidad *</label>
                      <input
                        type="text"
                        required
                        value={formData.specialty}
                        onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Psicología Organizacional"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Años de Experiencia *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.experience}
                        onChange={(e) => setFormData({...formData, experience: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="15"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Precio por Sesión (COP) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="80000"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Disponibilidad *</label>
                      <select
                        required
                        value={formData.availability}
                        onChange={(e) => setFormData({...formData, availability: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="ONLINE">Online</option>
                        <option value="IN_PERSON">Presencial</option>
                        <option value="BOTH">Ambos</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción *</label>
                      <textarea
                        required
                        rows="4"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="Describe la experiencia y enfoque del profesional..."
                      ></textarea>
                    </div>
                  </div>
                  <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={updateMutation.isPending}
                      className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors disabled:opacity-50"
                    >
                      {updateMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* Details Modal */}
        {showDetailsModal && selectedProfessional && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowDetailsModal(false)}></div>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Detalles del Profesional</h2>
                    <button onClick={() => setShowDetailsModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                      <X className="w-6 h-6 text-gray-600" />
                    </button>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Nombre</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.firstName} {selectedProfessional.lastName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tipo</p>
                      <p className="font-semibold text-gray-900">
                        {selectedProfessional.type === 'PSYCHOLOGY' ? 'Psicología' : 'Derecho'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Teléfono</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Especialidad</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.specialty}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Experiencia</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.experience} años</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precio</p>
                      <p className="font-semibold text-gray-900">${selectedProfessional.price?.toLocaleString('es-CO')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Rating</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.rating || 0} ⭐</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Sesiones</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.totalSessions || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Satisfacción</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.satisfaction || 0}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Disponibilidad</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.availability}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Estado</p>
                      <p className="font-semibold text-gray-900">{selectedProfessional.status}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Descripción</p>
                    <p className="text-gray-900">{selectedProfessional.description}</p>
                  </div>
                  {selectedProfessional.certifications && selectedProfessional.certifications.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Certificaciones</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProfessional.certifications.map((cert, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedProfessional.languages && selectedProfessional.languages.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Idiomas</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProfessional.languages.map((lang, idx) => (
                          <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedProfessional.specialties && selectedProfessional.specialties.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Especialidades</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProfessional.specialties.map((spec, idx) => (
                          <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 border-t border-gray-200 flex gap-4">
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="flex-1 px-6 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 font-semibold transition-colors"
                  >
                    Cerrar
                  </button>
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      handleEditProfessional(selectedProfessional);
                    }}
                    className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors"
                  >
                    Editar
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}