import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Bell,
  Shield,
  Palette,
  Mail,
  Lock,
  Database,
  Smartphone,
  Moon,
  Sun,
  Monitor,
  Check,
  Save,
  Download,
  Upload,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  ChevronRight,
  Camera,
  Globe,
  MapPin,
  Phone,
  FileText,
  Calendar,
  Clock,
  Loader,
} from 'lucide-react';

// CORRECCIÓN: Usar import.meta.env en lugar de process.env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const API = {
  async getUser(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        credentials: 'include', // Para incluir cookies de autenticación
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  },

  async updateUser(userId, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  async updatePassword(userId, passwords) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/password`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(passwords),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  },

  async uploadAvatar(userId, file) {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await fetch(`${API_BASE_URL}/users/${userId}/avatar`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  },

  async exportData(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/export`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  },

  async deleteAccount(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  }
};

// Mock data para desarrollo cuando el backend no esté disponible
const MOCK_USER_DATA = {
  id: 'user-123',
  firstName: 'Juan',
  lastName: 'Pérez',
  email: 'juan.perez@company.com',
  phone: '+57 300 123 4567',
  bio: 'Gerente de RRHH apasionado por el desarrollo del talento.',
  location: 'Bogotá, Colombia',
  website: 'https://juanperez.com',
  avatar: null,
  role: 'HR_MANAGER',
  settings: {
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    weeklyReports: true,
    monthlyReports: true,
    teamUpdates: true,
    systemAlerts: true,
    profileVisibility: 'team',
    showEmail: true,
    showPhone: false,
    activityStatus: true,
    dataSharing: false,
    theme: 'light',
    language: 'es',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    compactMode: false,
    twoFactorAuth: false,
    sessionTimeout: '30',
    loginAlerts: true,
  }
};

const Settings = ({ userId = 'user-123' }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [useMockData, setUseMockData] = useState(false);

  const [userData, setUserData] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // Password fields
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Settings State
  const [settings, setSettings] = useState({
    // Profile
    fullName: '',
    email: '',
    phone: '',
    bio: '',
    location: '',
    website: '',

    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    weeklyReports: true,
    monthlyReports: true,
    teamUpdates: true,
    systemAlerts: true,

    // Privacy
    profileVisibility: 'team',
    showEmail: true,
    showPhone: false,
    activityStatus: true,
    dataSharing: false,

    // Appearance
    theme: 'light',
    language: 'es',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    compactMode: false,

    // Security
    twoFactorAuth: false,
    sessionTimeout: '30',
    loginAlerts: true,
  });

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'privacy', label: 'Privacidad', icon: Shield },
    { id: 'appearance', label: 'Apariencia', icon: Palette },
    { id: 'security', label: 'Seguridad', icon: Lock },
    { id: 'data', label: 'Datos', icon: Database },
  ];

  // Cargar datos del usuario al montar
  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      let user;
      
      // Intentar cargar datos reales primero
      try {
        user = await API.getUser(userId);
        setUseMockData(false);
      } catch (error) {
        console.warn('Backend no disponible, usando datos de prueba:', error);
        user = MOCK_USER_DATA;
        setUseMockData(true);
      }
      
      setUserData(user);
      
      // Transformar datos de la base de datos al formato del estado
      setSettings({
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        ...user.settings
      });

      if (user.avatar) {
        setAvatarPreview(user.avatar);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      showToast('Error al cargar los datos del usuario', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setUnsavedChanges(true);
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('La imagen no debe superar 5MB', 'error');
        return;
      }
      
      setIsUploading(true);
      try {
        // Crear preview local inmediatamente
        const reader = new FileReader();
        reader.onloadend = () => {
          setAvatarPreview(reader.result);
          setUnsavedChanges(true);
        };
        reader.readAsDataURL(file);
        
        // Intentar subir al backend si está disponible
        if (!useMockData) {
          const result = await API.uploadAvatar(userId, file);
          setAvatarPreview(result.avatarUrl);
        }
        
        showToast('Foto de perfil actualizada', 'success');
      } catch (error) {
        console.error('Error uploading avatar:', error);
        showToast('Error al subir la imagen', 'error');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Preparar datos para enviar a la base de datos
      const [firstName, ...lastNameParts] = settings.fullName.split(' ');
      const updateData = {
        firstName,
        lastName: lastNameParts.join(' '),
        email: settings.email,
        phone: settings.phone,
        bio: settings.bio,
        location: settings.location,
        website: settings.website,
        settings: {
          emailNotifications: settings.emailNotifications,
          pushNotifications: settings.pushNotifications,
          smsNotifications: settings.smsNotifications,
          weeklyReports: settings.weeklyReports,
          monthlyReports: settings.monthlyReports,
          teamUpdates: settings.teamUpdates,
          systemAlerts: settings.systemAlerts,
          profileVisibility: settings.profileVisibility,
          showEmail: settings.showEmail,
          showPhone: settings.showPhone,
          activityStatus: settings.activityStatus,
          dataSharing: settings.dataSharing,
          theme: settings.theme,
          language: settings.language,
          dateFormat: settings.dateFormat,
          timeFormat: settings.timeFormat,
          compactMode: settings.compactMode,
          twoFactorAuth: settings.twoFactorAuth,
          sessionTimeout: settings.sessionTimeout,
          loginAlerts: settings.loginAlerts,
        }
      };

      if (!useMockData) {
        await API.updateUser(userId, updateData);
      } else {
        // Simular delay en modo mock
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      setUnsavedChanges(false);
      showToast('¡Cambios guardados exitosamente!', 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      showToast('Error al guardar los cambios', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (passwordData.new !== passwordData.confirm) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }
    if (passwordData.new.length < 8) {
      showToast('La contraseña debe tener al menos 8 caracteres', 'error');
      return;
    }

    try {
      if (!useMockData) {
        await API.updatePassword(userId, passwordData);
      } else {
        // Simular delay en modo mock
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      setPasswordData({ current: '', new: '', confirm: '' });
      showToast('Contraseña actualizada correctamente', 'success');
    } catch (error) {
      console.error('Error updating password:', error);
      showToast('Error al actualizar la contraseña', 'error');
    }
  };

  const handleExportData = async () => {
    showToast('Preparando exportación de datos...', 'info');
    try {
      let result;
      
      if (!useMockData) {
        result = await API.exportData(userId);
      } else {
        // Datos mock para exportación
        result = {
          data: {
            user: { 
              id: userId, 
              name: settings.fullName,
              email: settings.email,
              phone: settings.phone,
              bio: settings.bio,
              location: settings.location,
              website: settings.website
            },
            settings: settings,
            exportDate: new Date().toISOString(),
            exportType: 'complete_user_data'
          }
        };
        
        // Simular delay
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      // Crear archivo para descargar
      const dataStr = JSON.stringify(result.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hrmind-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showToast('Datos exportados correctamente', 'success');
    } catch (error) {
      console.error('Error exporting data:', error);
      showToast('Error al exportar datos', 'error');
    }
  };

  const handleUploadAvatar = () => {
    document.getElementById('avatar-input').click();
  };

  const handleDeleteAccount = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      if (!useMockData) {
        await API.deleteAccount(userId);
      } else {
        // Simular delay en modo mock
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      showToast('Cuenta eliminada correctamente', 'success');
      // Redirigir al login o página principal
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (error) {
      console.error('Error deleting account:', error);
      showToast('Error al eliminar la cuenta', 'error');
    }
  };

  // Sistema de notificaciones
  const [toasts, setToasts] = useState([]);
  
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="mx-auto mb-4"
          >
            <Loader className="w-12 h-12 text-blue-600" />
          </motion.div>
          <p className="text-gray-600 font-medium">Cargando configuración...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      {/* Hidden file input */}
      <input
        id="avatar-input"
        type="file"
        accept="image/*"
        onChange={handleAvatarSelect}
        className="hidden"
      />

      {/* Toast Notifications */}
      <div className="fixed top-6 right-6 z-50 space-y-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 min-w-[300px] ${
                toast.type === 'success' 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                  : toast.type === 'error'
                  ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
              }`}
            >
              {toast.type === 'success' && <Check className="w-5 h-5" />}
              {toast.type === 'error' && <AlertTriangle className="w-5 h-5" />}
              {toast.type === 'info' && <Clock className="w-5 h-5" />}
              <span className="font-semibold">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modo desarrollo - indicador de datos mock */}
      {useMockData && (
        <div className="fixed top-6 left-6 z-40">
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">

            <AnimatePresence>
              {unsavedChanges && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-2xl border-2 border-orange-200"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    <span className="text-sm font-bold">Cambios sin guardar</span>
                  </motion.div>
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-2xl transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      >
                        <Loader className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSaving ? 'Guardando...' : 'Guardar'}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Configuración
              </h1>
              <p className="text-gray-600 text-lg">Administra las preferencias de tu cuenta</p>
            </div>

            <AnimatePresence>
              {unsavedChanges && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-2xl border-2 border-orange-200"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    <span className="text-sm font-bold">Cambios sin guardar</span>
                  </motion.div>
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-2xl transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      >
                        <Loader className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSaving ? 'Guardando...' : 'Guardar'}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-3 sticky top-6 border border-gray-100">
              <nav className="space-y-2">
                {tabs.map((tab, index) => (
                  <motion.button
                    key={tab.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-200'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-semibold">{tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="ml-auto"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Content Area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3"
          >
            <AnimatePresence mode="wait">
              {/* Profile Settings */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      Información Personal
                    </h2>

                    {/* Avatar Upload */}
                    <div className="flex items-center gap-8 mb-10 pb-8 border-b-2 border-gray-100">
                      <div className="relative group">
                        <motion.div 
                          whileHover={{ scale: 1.05 }}
                          className="w-32 h-32 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl overflow-hidden"
                        >
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-16 h-16 text-white" />
                          )}
                        </motion.div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleUploadAvatar}
                          disabled={isUploading}
                          className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm"
                        >
                          {isUploading ? (
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            >
                              <Camera className="w-8 h-8 text-white" />
                            </motion.div>
                          ) : (
                            <Upload className="w-8 h-8 text-white" />
                          )}
                        </motion.button>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{settings.fullName}</h3>
                        <p className="text-gray-600 mb-4 flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {settings.email}
                        </p>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleUploadAvatar}
                          className="text-blue-600 hover:text-blue-700 font-bold text-sm flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          <Camera className="w-4 h-4" />
                          Cambiar foto de perfil
                        </motion.button>
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <User className="w-4 h-4 text-blue-600" />
                          Nombre Completo
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.01 }}
                          type="text"
                          value={settings.fullName}
                          onChange={(e) => handleChange('fullName', e.target.value)}
                          placeholder="Ej: Juan Pérez"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <Mail className="w-4 h-4 text-blue-600" />
                          Email
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.01 }}
                          type="email"
                          value={settings.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          placeholder="Ej: juan.perez@company.com"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <Phone className="w-4 h-4 text-blue-600" />
                          Teléfono
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.01 }}
                          type="tel"
                          value={settings.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          placeholder="Ej: +57 300 123 4567"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <MapPin className="w-4 h-4 text-blue-600" />
                          Ubicación
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.01 }}
                          type="text"
                          value={settings.location}
                          onChange={(e) => handleChange('location', e.target.value)}
                          placeholder="Ej: Bogotá, Colombia"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <Globe className="w-4 h-4 text-blue-600" />
                          Sitio Web
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.01 }}
                          type="url"
                          value={settings.website}
                          onChange={(e) => handleChange('website', e.target.value)}
                          placeholder="Ej: https://juanperez.com"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                          <FileText className="w-4 h-4 text-blue-600" />
                          Biografía
                        </label>
                        <motion.textarea
                          whileFocus={{ scale: 1.01 }}
                          value={settings.bio}
                          onChange={(e) => handleChange('bio', e.target.value)}
                          rows={4}
                          placeholder="Ej: Gerente de RRHH apasionado por el desarrollo del talento..."
                          className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none resize-none font-medium"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Bell className="w-6 h-6 text-white" />
                      </div>
                      Preferencias de Notificaciones
                    </h2>

                    <div className="space-y-8">
                      {/* Email Notifications */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Canales de Notificación</h3>
                        <div className="space-y-4">
                          {[
                            { key: 'emailNotifications', label: 'Notificaciones por Email', icon: Mail, description: 'Recibe actualizaciones por correo electrónico' },
                            { key: 'pushNotifications', label: 'Notificaciones Push', icon: Smartphone, description: 'Recibe notificaciones en tu dispositivo' },
                            { key: 'smsNotifications', label: 'Notificaciones SMS', icon: Smartphone, description: 'Recibe mensajes de texto importantes' },
                          ].map((item) => (
                            <motion.div
                              key={item.key}
                              whileHover={{ scale: 1.01, x: 4 }}
                              className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                                  <item.icon className="w-7 h-7 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-gray-900">{item.label}</h4>
                                  <p className="text-sm text-gray-600">{item.description}</p>
                                </div>
                              </div>
                              <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleChange(item.key, !settings[item.key])}
                                className={`relative w-16 h-8 rounded-full transition-colors ${
                                  settings[item.key] ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                                }`}
                              >
                                <motion.div
                                  animate={{ x: settings[item.key] ? 32 : 4 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                                />
                              </motion.button>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Content Preferences */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Tipo de Contenido</h3>
                        <div className="space-y-4">
                          {[
                            { key: 'weeklyReports', label: 'Reportes Semanales', description: 'Resumen de actividad semanal' },
                            { key: 'monthlyReports', label: 'Reportes Mensuales', description: 'Análisis mensual completo' },
                            { key: 'teamUpdates', label: 'Actualizaciones del Equipo', description: 'Cambios y novedades del equipo' },
                            { key: 'systemAlerts', label: 'Alertas del Sistema', description: 'Notificaciones críticas' },
                          ].map((item) => (
                            <motion.div
                              key={item.key}
                              whileHover={{ scale: 1.01, x: 4 }}
                              className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                            >
                              <div>
                                <h4 className="font-bold text-gray-900">{item.label}</h4>
                                <p className="text-sm text-gray-600">{item.description}</p>
                              </div>
                              <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleChange(item.key, !settings[item.key])}
                                className={`relative w-16 h-8 rounded-full transition-colors ${
                                  settings[item.key] ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                                }`}
                              >
                                <motion.div
                                  animate={{ x: settings[item.key] ? 32 : 4 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                                />
                              </motion.button>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Privacy Settings */}
              {activeTab === 'privacy' && (
                <motion.div
                  key="privacy"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      Privacidad y Seguridad
                    </h2>

                    <div className="space-y-8">
                      {/* Profile Visibility */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Visibilidad del Perfil</h3>
                        <div className="space-y-4">
                          {[
                            { value: 'public', label: 'Público', description: 'Todos pueden ver tu perfil' },
                            { value: 'team', label: 'Solo Equipo', description: 'Solo miembros del equipo' },
                            { value: 'private', label: 'Privado', description: 'Solo tú puedes verlo' },
                          ].map((option) => (
                            <motion.label
                              key={option.value}
                              whileHover={{ scale: 1.01, x: 4 }}
                              className={`flex items-center justify-between p-5 rounded-2xl cursor-pointer transition-all border-2 ${
                                settings.profileVisibility === option.value
                                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-500 shadow-lg shadow-blue-100'
                                  : 'bg-white border-gray-200 hover:border-blue-200'
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <input
                                  type="radio"
                                  name="profileVisibility"
                                  value={option.value}
                                  checked={settings.profileVisibility === option.value}
                                  onChange={(e) => handleChange('profileVisibility', e.target.value)}
                                  className="w-5 h-5 text-blue-600 accent-blue-600"
                                />
                                <div>
                                  <h4 className="font-bold text-gray-900">{option.label}</h4>
                                  <p className="text-sm text-gray-600">{option.description}</p>
                                </div>
                              </div>
                              {settings.profileVisibility === option.value && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center"
                                >
                                  <Check className="w-5 h-5 text-white" />
                                </motion.div>
                              )}
                            </motion.label>
                          ))}
                        </div>
                      </div>

                      {/* Information Sharing */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Compartir Información</h3>
                        <div className="space-y-4">
                          {[
                            { key: 'showEmail', label: 'Mostrar Email', description: 'Visible en tu perfil público' },
                            { key: 'showPhone', label: 'Mostrar Teléfono', description: 'Visible en tu perfil público' },
                            { key: 'activityStatus', label: 'Estado de Actividad', description: 'Muestra cuando estás online' },
                            { key: 'dataSharing', label: 'Compartir Datos Analíticos', description: 'Para mejorar la experiencia' },
                          ].map((item) => (
                            <motion.div
                              key={item.key}
                              whileHover={{ scale: 1.01, x: 4 }}
                              className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                            >
                              <div>
                                <h4 className="font-bold text-gray-900">{item.label}</h4>
                                <p className="text-sm text-gray-600">{item.description}</p>
                              </div>
                              <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleChange(item.key, !settings[item.key])}
                                className={`relative w-16 h-8 rounded-full transition-colors ${
                                  settings[item.key] ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                                }`}
                              >
                                <motion.div
                                  animate={{ x: settings[item.key] ? 32 : 4 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                                />
                              </motion.button>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Appearance Settings */}
              {activeTab === 'appearance' && (
                <motion.div
                  key="appearance"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Palette className="w-6 h-6 text-white" />
                      </div>
                      Apariencia y Personalización
                    </h2>

                    <div className="space-y-8">
                      {/* Theme Selection */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Tema</h3>
                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { value: 'light', label: 'Claro', icon: Sun, color: 'from-yellow-400 to-orange-400' },
                            { value: 'dark', label: 'Oscuro', icon: Moon, color: 'from-indigo-600 to-purple-600' },
                            { value: 'auto', label: 'Auto', icon: Monitor, color: 'from-blue-500 to-cyan-500' },
                          ].map((theme) => (
                            <motion.button
                              key={theme.value}
                              whileHover={{ scale: 1.05, y: -4 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleChange('theme', theme.value)}
                              className={`p-6 rounded-2xl border-2 transition-all ${
                                settings.theme === theme.value
                                  ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-xl'
                                  : 'border-gray-200 bg-white hover:border-blue-200 hover:shadow-lg'
                              }`}
                            >
                              <div className={`w-12 h-12 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${theme.color} flex items-center justify-center`}>
                                <theme.icon className="w-6 h-6 text-white" />
                              </div>
                              <p className="font-bold text-gray-900">{theme.label}</p>
                              {settings.theme === theme.value && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="mt-2"
                                >
                                  <Check className="w-5 h-5 text-blue-600 mx-auto" />
                                </motion.div>
                              )}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Language & Region */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Idioma y Región</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <Globe className="w-4 h-4 text-blue-600" />
                              Idioma
                            </label>
                            <motion.select
                              whileFocus={{ scale: 1.01 }}
                              value={settings.language}
                              onChange={(e) => handleChange('language', e.target.value)}
                              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                            >
                              <option value="es">🇪🇸 Español</option>
                              <option value="en">🇺🇸 English</option>
                              <option value="pt">🇧🇷 Português</option>
                              <option value="fr">🇫🇷 Français</option>
                            </motion.select>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <Calendar className="w-4 h-4 text-blue-600" />
                              Formato de Fecha
                            </label>
                            <motion.select
                              whileFocus={{ scale: 1.01 }}
                              value={settings.dateFormat}
                              onChange={(e) => handleChange('dateFormat', e.target.value)}
                              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                            >
                              <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2025)</option>
                              <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2025)</option>
                              <option value="YYYY-MM-DD">YYYY-MM-DD (2025-12-31)</option>
                            </motion.select>
                          </div>
                        </div>
                      </div>

                      {/* Display Options */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Opciones de Visualización</h3>
                        <motion.div
                          whileHover={{ scale: 1.01, x: 4 }}
                          className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                        >
                          <div>
                            <h4 className="font-bold text-gray-900">Modo Compacto</h4>
                            <p className="text-sm text-gray-600">Muestra más información en menos espacio</p>
                          </div>
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleChange('compactMode', !settings.compactMode)}
                            className={`relative w-16 h-8 rounded-full transition-colors ${
                              settings.compactMode ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                            }`}
                          >
                            <motion.div
                              animate={{ x: settings.compactMode ? 32 : 4 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                              className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                            />
                          </motion.button>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Lock className="w-6 h-6 text-white" />
                      </div>
                      Seguridad
                    </h2>

                    <div className="space-y-8">
                      {/* Change Password */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Cambiar Contraseña</h3>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <Lock className="w-4 h-4 text-blue-600" />
                              Contraseña Actual
                            </label>
                            <div className="relative">
                              <motion.input
                                whileFocus={{ scale: 1.01 }}
                                type={showPassword ? 'text' : 'password'}
                                value={passwordData.current}
                                onChange={(e) => handlePasswordChange('current', e.target.value)}
                                placeholder="Ingresa tu contraseña actual"
                                className="w-full px-5 py-4 pr-12 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                              />
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                              >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </motion.button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <Lock className="w-4 h-4 text-blue-600" />
                              Nueva Contraseña
                            </label>
                            <div className="relative">
                              <motion.input
                                whileFocus={{ scale: 1.01 }}
                                type={showNewPassword ? 'text' : 'password'}
                                value={passwordData.new}
                                onChange={(e) => handlePasswordChange('new', e.target.value)}
                                placeholder="Mínimo 8 caracteres"
                                className="w-full px-5 py-4 pr-12 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                              />
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                              >
                                {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </motion.button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                              <Lock className="w-4 h-4 text-blue-600" />
                              Confirmar Nueva Contraseña
                            </label>
                            <div className="relative">
                              <motion.input
                                whileFocus={{ scale: 1.01 }}
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={passwordData.confirm}
                                onChange={(e) => handlePasswordChange('confirm', e.target.value)}
                                placeholder="Confirma tu nueva contraseña"
                                className="w-full px-5 py-4 pr-12 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                              />
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                              >
                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </motion.button>
                            </div>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleUpdatePassword}
                            className="w-full mt-4 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-2xl transition-all flex items-center justify-center gap-2"
                          >
                            <Lock className="w-5 h-5" />
                            Actualizar Contraseña
                          </motion.button>
                        </div>
                      </div>

                      {/* Security Features */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Funciones de Seguridad</h3>
                        <div className="space-y-4">
                          <motion.div
                            whileHover={{ scale: 1.01, x: 4 }}
                            className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                          >
                            <div>
                              <h4 className="font-bold text-gray-900">Autenticación en Dos Pasos</h4>
                              <p className="text-sm text-gray-600">Agrega una capa adicional de seguridad</p>
                            </div>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleChange('twoFactorAuth', !settings.twoFactorAuth)}
                              className={`relative w-16 h-8 rounded-full transition-colors ${
                                settings.twoFactorAuth ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                              }`}
                            >
                              <motion.div
                                animate={{ x: settings.twoFactorAuth ? 32 : 4 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                              />
                            </motion.button>
                          </motion.div>

                          <motion.div
                            whileHover={{ scale: 1.01, x: 4 }}
                            className="flex items-center justify-between p-5 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all border-2 border-transparent hover:border-blue-100"
                          >
                            <div>
                              <h4 className="font-bold text-gray-900">Alertas de Inicio de Sesión</h4>
                              <p className="text-sm text-gray-600">Notifícame en cada inicio de sesión nuevo</p>
                            </div>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleChange('loginAlerts', !settings.loginAlerts)}
                              className={`relative w-16 h-8 rounded-full transition-colors ${
                                settings.loginAlerts ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-300'
                              }`}
                            >
                              <motion.div
                                animate={{ x: settings.loginAlerts ? 32 : 4 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                              />
                            </motion.button>
                          </motion.div>
                        </div>
                      </div>

                      {/* Session Settings */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Configuración de Sesión</h3>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                            <Clock className="w-4 h-4 text-blue-600" />
                            Tiempo de Inactividad
                          </label>
                          <motion.select
                            whileFocus={{ scale: 1.01 }}
                            value={settings.sessionTimeout}
                            onChange={(e) => handleChange('sessionTimeout', e.target.value)}
                            className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none font-medium"
                          >
                            <option value="15">⏱️ 15 minutos</option>
                            <option value="30">⏱️ 30 minutos</option>
                            <option value="60">⏱️ 1 hora</option>
                            <option value="0">♾️ Nunca cerrar sesión</option>
                          </motion.select>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Data Settings */}
              {activeTab === 'data' && (
                <motion.div
                  key="data"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Database className="w-6 h-6 text-white" />
                      </div>
                      Datos y Privacidad
                    </h2>

                    <div className="space-y-8">
                      {/* Data Export */}
                      <div className="pb-8 border-b-2 border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Exportar Datos</h3>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                          Descarga una copia completa de todos tus datos personales, configuraciones y actividad en la plataforma.
                        </p>
                        <motion.button
                          whileHover={{ scale: 1.02, boxShadow: "0 20px 40px rgba(0,0,0,0.15)" }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleExportData}
                          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-2xl transition-all flex items-center gap-3"
                        >
                          <Download className="w-5 h-5" />
                          Exportar Mis Datos
                        </motion.button>
                      </div>

                      {/* Account Deletion */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Zona de Peligro</h3>
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-2xl p-6"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                              <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold text-red-900 mb-2 text-lg">Eliminar Cuenta Permanentemente</h4>
                              <p className="text-red-700 text-sm mb-6 leading-relaxed">
                                Esta acción eliminará permanentemente tu cuenta y todos tus datos asociados. Esta operación es irreversible y no se puede deshacer bajo ninguna circunstancia.
                              </p>
                              <motion.button
                                whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(220,38,38,0.3)" }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleDeleteAccount}
                                className="px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-bold hover:from-red-700 hover:to-rose-700 transition-all flex items-center gap-2"
                              >
                                <Trash2 className="w-5 h-5" />
                                Eliminar Cuenta Permanentemente
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Settings;