import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  CloudSun,
  Flame,
  FileText,
  BarChart3,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  User,
  ChevronDown,
  Shield,
  TrendingUp,
  Brain,
  Sparkles,
  Crown,
  Moon,
  Sun,
  Zap,
  Star,
  Heart,
  AlertCircle,
  CheckCircle,
  Info,
  HelpCircle,
  Globe,
  Maximize2,
  Minimize2
} from 'lucide-react';

// ==================== CUSTOM SCROLLBAR STYLES ====================
const injectScrollbarStyles = () => {
  if (typeof document === 'undefined') return;
  
  const styleId = 'custom-scrollbar-styles';
  if (document.getElementById(styleId)) return;

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(156, 163, 175, 0.3);
      border-radius: 10px;
    }
    
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: rgba(156, 163, 175, 0.5);
    }

    .dark .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(75, 85, 99, 0.5);
    }

    .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: rgba(75, 85, 99, 0.7);
    }
  `;
  document.head.appendChild(style);
};

const MainLayout = () => {
  // ==================== STATE ====================
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  
  // ==================== REFS ====================
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const searchRef = useRef(null);

  // ==================== INJECT STYLES ====================
  useEffect(() => {
    injectScrollbarStyles();
  }, []);

  // ==================== MOCK DATA ====================
  const currentUser = useMemo(() => ({
    name: 'Admin User',
    email: 'admin@hrmind.ai',
    role: 'ADMIN',
    avatar: 'https://i.pravatar.cc/150?img=1',
    company: 'HRMind Corp',
    plan: 'Premium',
    credits: 450,
    notifications: 12
  }), []);

  const notifications = useMemo(() => [
    {
      id: 1,
      type: 'success',
      title: 'Evaluación completada',
      message: 'Juan Pérez completó su evaluación de desempeño',
      time: 'Hace 5 minutos',
      unread: true,
      icon: CheckCircle,
      color: 'text-green-500',
      bg: 'bg-green-50'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Riesgo de burnout detectado',
      message: 'María García muestra señales de agotamiento',
      time: 'Hace 1 hora',
      unread: true,
      icon: AlertCircle,
      color: 'text-orange-500',
      bg: 'bg-orange-50'
    },
    {
      id: 3,
      type: 'info',
      title: 'Nueva consulta legal',
      message: 'Tienes una consulta pendiente de revisión',
      time: 'Hace 2 horas',
      unread: false,
      icon: Info,
      color: 'text-blue-500',
      bg: 'bg-blue-50'
    },
    {
      id: 4,
      type: 'success',
      title: 'Reporte generado',
      message: 'El reporte mensual está listo para descargar',
      time: 'Hace 3 horas',
      unread: false,
      icon: FileText,
      color: 'text-purple-500',
      bg: 'bg-purple-50'
    }
  ], []);

  const menuItems = useMemo(() => [
    { 
      path: '/', 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      badge: null,
      shortcut: '⌘D'
    },
    { 
      path: '/analytics', 
      icon: BarChart3, 
      label: 'Analytics', 
      badge: null,
      shortcut: '⌘A'
    },
    { 
      path: '/evaluations', 
      icon: ClipboardList, 
      label: 'Evaluaciones', 
      badge: '3',
      shortcut: '⌘E'
    },
    { 
      path: '/climate', 
      icon: CloudSun, 
      label: 'Clima Laboral', 
      badge: null,
      shortcut: '⌘C'
    },
    { 
      path: '/burnout', 
      icon: Flame, 
      label: 'Burnout', 
      badge: 'NEW',
      shortcut: '⌘B'
    },
    { 
      path: '/consultations', 
      icon: Sparkles, 
      label: 'Consultoría Premium', 
      badge: 'PRO',
      isPremium: true,
      description: 'Psicología y Derecho',
      shortcut: '⌘P'
    },
    { 
      path: '/reports', 
      icon: FileText, 
      label: 'Reportes', 
      badge: null,
      shortcut: '⌘R'
    },
    { 
      path: '/team', 
      icon: Users, 
      label: 'Equipo', 
      badge: null,
      shortcut: '⌘T'
    },
  ], []);

  const adminMenuItems = useMemo(() => 
    currentUser.role === 'ADMIN' ? [
      { 
        path: '/admin/professionals', 
        icon: Shield, 
        label: 'Gestionar Profesionales',
        badge: 'ADMIN',
        description: 'Panel de administración',
        shortcut: '⌘⇧P'
      }
    ] : []
  , [currentUser.role]);

  const unreadCount = useMemo(() => 
    notifications.filter(n => n.unread).length
  , [notifications]);

  // ==================== HANDLERS ====================
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn('Error entering fullscreen:', err);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  // ==================== EFFECTS ====================
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Command/Ctrl + Key shortcuts
      if (e.metaKey || e.ctrlKey) {
        const key = e.key.toLowerCase();
        const shortcuts = {
          'd': '/',
          'a': '/analytics',
          'e': '/evaluations',
          'c': '/climate',
          'b': '/burnout',
          'p': '/consultations',
          'r': '/reports',
          't': '/team'
        };

        if (shortcuts[key]) {
          e.preventDefault();
          navigate(shortcuts[key]);
          return;
        }

        if (key === 'k') {
          e.preventDefault();
          setSearchOpen(true);
          return;
        }
      }
      
      // ESC to close modals
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setNotificationsOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [navigate]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // ==================== RENDER ====================
  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50'}`}>
      {/* ==================== SIDEBAR DESKTOP ==================== */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed left-0 top-0 h-full ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl z-40 hidden lg:block border-r ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={`h-20 flex items-center justify-between px-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <AnimatePresence mode="wait">
              {sidebarOpen ? (
                <motion.div
                  key="full-logo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center relative">
                    <Brain className="w-6 h-6 text-white" />
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"
                    />
                  </div>
                  <div>
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      HRMind AI
                    </span>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>v3.0 Premium</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="mini-logo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mx-auto relative"
                >
                  <Brain className="w-6 h-6 text-white" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Credits - Premium Badge */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="px-3 py-4"
              >
                <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 rounded-xl p-4 text-white relative overflow-hidden">
                  <motion.div
                    animate={{ 
                      x: ['-100%', '100%']
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold flex items-center gap-1">
                        <Crown className="w-4 h-4" />
                        {currentUser.plan}
                      </span>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black">{currentUser.credits}</span>
                      <span className="text-xs opacity-90">créditos</span>
                    </div>
                    <div className="mt-2 h-1.5 bg-white/30 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '75%' }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full bg-white rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
            <ul className="space-y-1.5">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <Link to={item.path}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group ${
                        isActive(item.path)
                          ? item.isPremium
                            ? 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white shadow-lg'
                            : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : darkMode
                          ? 'text-gray-300 hover:bg-gray-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <AnimatePresence mode="wait">
                        {sidebarOpen && (
                          <motion.div
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex-1 flex items-center justify-between overflow-hidden"
                          >
                            <div className="flex-1 min-w-0">
                              <span className="font-medium whitespace-nowrap block">
                                {item.label}
                              </span>
                              {item.description && (
                                <p className="text-xs opacity-80 whitespace-nowrap truncate">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              {item.badge && (
                                <span className={`text-xs px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${
                                  item.badge === 'PRO' || item.badge === 'ADMIN'
                                    ? 'bg-white/20 text-white'
                                    : item.badge === 'NEW'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-blue-500 text-white'
                                }`}>
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Premium sparkle effect */}
                      {item.isPremium && isActive(item.path) && (
                        <motion.div
                          animate={{ 
                            scale: [1, 1.2, 1],
                            rotate: [0, 180, 360]
                          }}
                          transition={{ 
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                          className="absolute -top-1 -right-1"
                        >
                          <Sparkles className="w-4 h-4 text-yellow-300" />
                        </motion.div>
                      )}

                      {/* Active indicator */}
                      {isActive(item.path) && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                    </motion.div>
                  </Link>
                </li>
              ))}

              {/* Admin Divider */}
              {adminMenuItems.length > 0 && (
                <li className="py-3">
                  <div className={`flex items-center gap-2 px-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    {sidebarOpen ? (
                      <>
                        <hr className="flex-1 border-t border-current opacity-20" />
                        <span className="text-xs font-semibold flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          ADMIN
                        </span>
                        <hr className="flex-1 border-t border-current opacity-20" />
                      </>
                    ) : (
                      <hr className="w-full border-t border-current opacity-20" />
                    )}
                  </div>
                </li>
              )}

              {/* Admin Menu Items */}
              {adminMenuItems.map((item) => (
                <li key={item.path}>
                  <Link to={item.path}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${
                        isActive(item.path)
                          ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg'
                          : darkMode
                          ? 'text-gray-300 hover:bg-gray-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <AnimatePresence mode="wait">
                        {sidebarOpen && (
                          <motion.div
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex-1 flex items-center justify-between overflow-hidden"
                          >
                            <div className="flex-1 min-w-0">
                              <span className="font-medium whitespace-nowrap block">
                                {item.label}
                              </span>
                              {item.description && (
                                <p className="text-xs opacity-80 whitespace-nowrap truncate">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            {item.badge && (
                              <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-white/20 text-white ml-2 whitespace-nowrap">
                                {item.badge}
                              </span>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Admin crown icon */}
                      {isActive(item.path) && (
                        <motion.div
                          animate={{ y: [0, -3, 0] }}
                          transition={{ 
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                          className="absolute -top-1 -right-1"
                        >
                          <Crown className="w-4 h-4 text-yellow-300" />
                        </motion.div>
                      )}
                    </motion.div>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Quick Stats */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="px-3 pb-4"
              >
                <div className={`${darkMode ? 'bg-gray-700' : 'bg-gradient-to-br from-blue-50 to-purple-50'} rounded-xl p-4`}>
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className={`w-4 h-4 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                    <span className={`text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Esta Semana
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Evaluaciones</span>
                      <span className={`text-xs font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>+12</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Consultas</span>
                      <span className={`text-xs font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>8</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Satisfacción</span>
                      <span className={`text-xs font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>98%</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Settings */}
          <div className={`p-3 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <Link to="/settings">
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings className="w-5 h-5 flex-shrink-0" />
                <AnimatePresence mode="wait">
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-medium whitespace-nowrap overflow-hidden"
                    >
                      Configuración
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Toggle Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`absolute -right-4 top-20 w-8 h-8 ${darkMode ? 'bg-gray-700' : 'bg-white'} rounded-full shadow-lg flex items-center justify-center ${darkMode ? 'text-gray-300' : 'text-gray-600'} hover:text-blue-600 transition-colors z-50`}
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${sidebarOpen ? 'rotate-90' : '-rotate-90'}`} />
        </motion.button>
      </motion.aside>

      {/* ==================== MOBILE SIDEBAR ==================== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            
            {/* Mobile Menu */}
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={`fixed left-0 top-0 h-full w-72 ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl z-50 lg:hidden overflow-y-auto custom-scrollbar`}
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className={`h-20 flex items-center justify-between px-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex-shrink-0`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        HRMind AI
                      </span>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>v3.0 Premium</p>
                    </div>
                  </div>
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  >
                    <X className={`w-6 h-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                  </motion.button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
                  <ul className="space-y-2">
                    {menuItems.map((item) => (
                      <li key={item.path}>
                        <Link to={item.path} onClick={() => setMobileMenuOpen(false)}>
                          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                              isActive(item.path)
                                ? item.isPremium
                                  ? 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white shadow-lg'
                                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                                : darkMode
                                ? 'text-gray-300 hover:bg-gray-700'
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            <item.icon className="w-5 h-5 flex-shrink-0" />
                            <div className="flex-1 flex items-center justify-between min-w-0">
                              <div className="flex-1 min-w-0">
                                <span className="font-medium block truncate">{item.label}</span>
                                {item.description && (
                                  <p className="text-xs opacity-80 truncate">{item.description}</p>
                                )}
                              </div>
                              {item.badge && (
                                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ml-2 flex-shrink-0 ${
                                  item.badge === 'PRO' || item.badge === 'ADMIN'
                                    ? 'bg-white/20 text-white'
                                    : item.badge === 'NEW'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-blue-500 text-white'
                                }`}>
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}

                    {adminMenuItems.length > 0 && (
                      <>
                        <li className="py-3">
                          <div className={`flex items-center gap-2 px-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                            <hr className="flex-1 border-t border-current opacity-20" />
                            <span className="text-xs font-semibold flex items-center gap-1">
                              <Shield className="w-3 h-3" />
                              ADMIN
                            </span>
                            <hr className="flex-1 border-t border-current opacity-20" />
                          </div>
                        </li>
                        {adminMenuItems.map((item) => (
                          <li key={item.path}>
                            <Link to={item.path} onClick={() => setMobileMenuOpen(false)}>
                              <div
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                  isActive(item.path)
                                    ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg'
                                    : darkMode
                                    ? 'text-gray-300 hover:bg-gray-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                              >
                                <item.icon className="w-5 h-5 flex-shrink-0" />
                                <div className="flex-1 flex items-center justify-between min-w-0">
                                  <div className="flex-1 min-w-0">
                                    <span className="font-medium block truncate">{item.label}</span>
                                    {item.description && (
                                      <p className="text-xs opacity-80 truncate">{item.description}</p>
                                    )}
                                  </div>
                                  {item.badge && (
                                    <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-white/20 text-white ml-2 flex-shrink-0">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </>
                    )}
                  </ul>
                </nav>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ==================== MAIN CONTENT ==================== */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : 'lg:ml-[80px]'}`}>
        {/* ==================== TOP HEADER ==================== */}
        <header className={`sticky top-0 z-30 ${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-xl border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm`}>
          <div className="h-20 px-4 md:px-6 flex items-center justify-between gap-4">
            {/* Left Section */}
            <div className="flex items-center gap-4">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setMobileMenuOpen(true)}
                className={`lg:hidden p-2 rounded-xl ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              >
                <Menu className={`w-6 h-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
              </motion.button>

              {/* Breadcrumb */}
              <div className="hidden md:flex items-center gap-2 text-sm">
                <Link to="/" className={`${darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'} transition-colors`}>
                  Inicio
                </Link>
                {location.pathname !== '/' && (
                  <>
                    <ChevronDown className={`w-4 h-4 -rotate-90 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                    <span className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                      {menuItems.find(item => item.path === location.pathname)?.label || 'Página'}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden lg:flex items-center flex-1 max-w-xl mx-6 relative" ref={searchRef}>
              <div className="relative w-full">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'} pointer-events-none`} />
                <input
                  type="text"
                  placeholder="Buscar... (⌘K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-gray-200 placeholder-gray-500 focus:border-blue-500' 
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                  } focus:ring-4 focus:ring-blue-100 transition-all outline-none`}
                />
                {searchQuery && (
                  <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setSearchQuery('')}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-200'}`}
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                )}
              </div>

              {/* Search Results Dropdown */}
              <AnimatePresence>
                {searchOpen && searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={`absolute top-full left-0 right-0 mt-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden max-h-96 overflow-y-auto custom-scrollbar`}
                  >
                    <div className="p-4">
                      <p className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-3`}>
                        Resultados de búsqueda
                      </p>
                      <div className="space-y-2">
                        {menuItems.filter(item => 
                          item.label.toLowerCase().includes(searchQuery.toLowerCase())
                        ).map(item => (
                          <Link 
                            key={item.path}
                            to={item.path}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className={`flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}
                          >
                            <item.icon className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                            <div className="flex-1">
                              <p className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>{item.label}</p>
                              {item.description && (
                                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{item.description}</p>
                              )}
                            </div>
                          </Link>
                        ))}
                        {menuItems.filter(item => 
                          item.label.toLowerCase().includes(searchQuery.toLowerCase())
                        ).length === 0 && (
                          <div className="text-center py-8">
                            <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                              No se encontraron resultados
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Quick Actions */}
              <Link to="/consultations">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Consultoría</span>
                </motion.button>
              </Link>

              {/* Dark Mode Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2.5 rounded-xl ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
              >
                <AnimatePresence mode="wait">
                  {darkMode ? (
                    <motion.div
                      key="sun"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun className="w-5 h-5 text-yellow-400" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon className="w-5 h-5 text-gray-600" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Fullscreen Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleFullscreen}
                className={`hidden md:block p-2.5 rounded-xl ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
              >
                {isFullscreen ? (
                  <Minimize2 className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                ) : (
                  <Maximize2 className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                )}
              </motion.button>

              {/* Notifications */}
              <div className="relative" ref={notificationRef}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className={`p-2.5 rounded-xl ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} relative transition-colors`}
                >
                  <Bell className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </motion.button>

                {/* Notifications Dropdown */}
                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={`absolute right-0 mt-2 w-96 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden`}
                    >
                      {/* Header */}
                      <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'} flex items-center justify-between`}>
                        <div>
                          <h3 className={`font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                            Notificaciones
                          </h3>
                          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                            Tienes {unreadCount} sin leer
                          </p>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`text-xs font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'} hover:underline`}
                        >
                          Marcar todas
                        </motion.button>
                      </div>

                      {/* Notifications List */}
                      <div className="max-h-96 overflow-y-auto custom-scrollbar">
                        {notifications.map((notification) => {
                          const Icon = notification.icon;
                          return (
                            <motion.div
                              key={notification.id}
                              whileHover={{ backgroundColor: darkMode ? 'rgba(55, 65, 81, 0.5)' : 'rgba(249, 250, 251, 1)' }}
                              className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'} cursor-pointer transition-colors ${
                                notification.unread ? (darkMode ? 'bg-gray-700/30' : 'bg-blue-50/50') : ''
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-lg ${notification.bg} ${darkMode ? 'opacity-80' : ''} flex-shrink-0`}>
                                  <Icon className={`w-5 h-5 ${notification.color}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <h4 className={`font-semibold text-sm ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                                      {notification.title}
                                    </h4>
                                    {notification.unread && (
                                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />
                                    )}
                                  </div>
                                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                                    {notification.message}
                                  </p>
                                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                                    {notification.time}
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Footer */}
                      <div className={`px-4 py-3 border-t ${darkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
                        <button className={`w-full text-center text-sm font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'} hover:underline`}>
                          Ver todas las notificaciones
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center gap-3 p-1.5 pr-3 rounded-xl ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
                >
                  <div className="relative flex-shrink-0">
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
                    />
                    {currentUser.role === 'ADMIN' && (
                      <motion.div 
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center border-2 border-white"
                      >
                        <Crown className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </div>
                  <div className="hidden sm:block text-left min-w-0">
                    <p className={`text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-900'} truncate`}>
                      {currentUser.name}
                    </p>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      {currentUser.role}
                    </p>
                  </div>
                  <ChevronDown className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'} transition-transform flex-shrink-0 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </motion.button>

                {/* User Dropdown */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={`absolute right-0 mt-2 w-72 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden`}
                    >
                      {/* User Info */}
                      <div className={`px-4 py-4 ${darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-750' : 'bg-gradient-to-r from-blue-50 to-purple-50'} border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <div className="flex items-center gap-3 mb-3">
                          <img 
                            src={currentUser.avatar} 
                            alt={currentUser.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className={`font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'} truncate`}>
                              {currentUser.name}
                            </p>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} truncate`}>
                              {currentUser.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0 ${
                            currentUser.role === 'ADMIN' 
                              ? 'bg-red-500 text-white'
                              : currentUser.role === 'HR_MANAGER'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-500 text-white'
                          }`}>
                            {currentUser.role}
                          </span>
                          <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-gradient-to-r from-yellow-400 to-orange-500 text-white flex-shrink-0">
                            {currentUser.plan}
                          </span>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-2">
                        <Link
                          to="/profile"
                          className={`flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'} flex-shrink-0`} />
                          <div className="flex-1 min-w-0">
                            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Mi Perfil</span>
                            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Configuración personal</p>
                          </div>
                        </Link>

                        <Link
                          to="/settings"
                          className={`flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'} flex-shrink-0`} />
                          <div className="flex-1 min-w-0">
                            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Configuración</span>
                            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Preferencias del sistema</p>
                          </div>
                        </Link>

                        <button className={`w-full flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}>
                          <HelpCircle className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'} flex-shrink-0`} />
                          <div className="flex-1 text-left min-w-0">
                            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Ayuda y Soporte</span>
                            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Centro de ayuda</p>
                          </div>
                        </button>

                        {currentUser.role === 'ADMIN' && (
                          <>
                            <div className={`my-2 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`} />
                            <Link
                              to="/admin/professionals"
                              className={`flex items-center gap-3 px-4 py-3 ${darkMode ? 'hover:bg-red-900/20' : 'hover:bg-red-50'} transition-colors`}
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <Shield className="w-5 h-5 text-red-600 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <span className="font-medium text-red-600">Panel Admin</span>
                                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-red-500'}`}>Gestionar profesionales</p>
                              </div>
                              <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                            </Link>
                          </>
                        )}

                        <div className={`my-2 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`} />

                        <motion.button
                          whileHover={{ backgroundColor: darkMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(254, 242, 242, 1)' }}
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 transition-colors"
                        >
                          <LogOut className="w-5 h-5 flex-shrink-0" />
                          <div className="flex-1 text-left min-w-0">
                            <span className="font-medium">Cerrar Sesión</span>
                            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-red-500'}`}>Salir de tu cuenta</p>
                          </div>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* ==================== PAGE CONTENT ==================== */}
        <main className="min-h-[calc(100vh-5rem)] p-4 md:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </main>

        {/* ==================== FOOTER ==================== */}
        <footer className={`${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-xl border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} py-6 px-4 md:px-6`}>
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className={`text-sm font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                    HRMind AI
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Powered by Intelligence
                  </p>
                </div>
              </div>

              {/* Links */}
              <div className={`flex flex-wrap items-center justify-center gap-4 md:gap-6 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <a href="#" className={`${darkMode ? 'hover:text-blue-400' : 'hover:text-blue-600'} transition-colors`}>
                  Términos
                </a>
                <a href="#" className={`${darkMode ? 'hover:text-blue-400' : 'hover:text-blue-600'} transition-colors`}>
                  Privacidad
                </a>
                <a href="#" className={`${darkMode ? 'hover:text-blue-400' : 'hover:text-blue-600'} transition-colors flex items-center gap-1`}>
                  <HelpCircle className="w-4 h-4" />
                  Soporte
                </a>
                <a href="#" className={`${darkMode ? 'hover:text-blue-400' : 'hover:text-blue-600'} transition-colors flex items-center gap-1`}>
                  <FileText className="w-4 h-4" />
                  Docs
                </a>
              </div>

              {/* Copyright */}
              <div className={`flex items-center gap-2 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                <Heart className="w-3 h-3 text-red-500 fill-current" />
                <span>© 2024 HRMind AI. Todos los derechos reservados.</span>
              </div>
            </div>

            {/* Extra Info */}
            <div className={`mt-4 pt-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex flex-col md:flex-row items-center justify-between gap-2 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  Español (CO)
                </span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-green-500" />
                  Todos los sistemas operativos
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span>v3.0.0 Build 2024.10.13</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  4.9/5 Valoración
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Keyboard Shortcuts Hint */}
      <AnimatePresence>
        {(location.pathname === '/' || location.pathname === '/dashboard') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 right-6 z-20 hidden xl:block"
          >
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} p-4 max-w-xs`}>
              <div className="flex items-center gap-2 mb-3">
                <Zap className={`w-4 h-4 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
                <span className={`text-sm font-bold ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                  Atajos de teclado
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Buscar</span>
                  <kbd className={`px-2 py-1 rounded ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} font-mono`}>⌘K</kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Dashboard</span>
                  <kbd className={`px-2 py-1 rounded ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} font-mono`}>⌘D</kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Consultoría</span>
                  <kbd className={`px-2 py-1 rounded ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'} font-mono`}>⌘P</kbd>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MainLayout;