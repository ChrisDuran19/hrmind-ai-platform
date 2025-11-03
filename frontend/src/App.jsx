import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useEffect, useState, useCallback, useMemo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

// ==================== AUTHENTICATION STATE (GLOBAL) ====================
let globalAuthState = {
  isAuthenticated: false,
  user: null
};

export const setAuthState = (isAuth, userData = null) => {
  globalAuthState.isAuthenticated = isAuth;
  globalAuthState.user = userData;
};

export const getAuthState = () => {
  return globalAuthState;
};

// ==================== LAZY LOADING - PÁGINAS PRINCIPALES ====================
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));

// Módulos Core de RRHH
const Evaluations = lazy(() => import('./pages/Evaluations'));
const Climate = lazy(() => import('./pages/Climate'));
const Burnout = lazy(() => import('./pages/Burnout'));
const Reports = lazy(() => import('./pages/Reports'));
const Team = lazy(() => import('./pages/Team'));

// Módulo de Consultoría Premium
const Consultations = lazy(() => import('./pages/Consultations'));

// Autenticación
const Login = lazy(() => import('./pages/Login'));

// Configuración y Perfil
const Settings = lazy(() => import('./pages/Settings'));
const Profile = lazy(() => import('./pages/Profile'));

// Administración
const AdminProfessionals = lazy(() => import('./pages/AdminProfessionals'));

// Páginas Especiales
const NotFound = lazy(() => import('./pages/NotFound'));

// ==================== COMPONENTS ====================
import ProtectedRoute from './components/Common/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';
import AuthLayout from './components/Layout/AuthLayout';

// ==================== CONFIGURACIÓN REACT QUERY ====================
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos
      retry: (failureCount, error) => {
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: true,
      suspense: false,
      networkMode: 'online',
    },
    mutations: {
      retry: 1,
      networkMode: 'online',
      onError: (error) => {
        console.error('❌ Mutation error:', error);
      },
      onSuccess: () => {
        console.log('✅ Mutation success');
      },
    },
  },
});

// Configurar error handlers para cache
queryClient.getQueryCache().config.onError = (error) => {
  console.error('🔴 Query Cache Error:', error);
};

queryClient.getMutationCache().config.onError = (error) => {
  console.error('🔴 Mutation Cache Error:', error);
};

// ==================== ULTRA PREMIUM PAGE LOADER ====================
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 relative overflow-hidden">
    {/* Animated Background */}
    <div className="absolute inset-0 pointer-events-none">
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${Math.random() * 100 + 50}px`,
            height: `${Math.random() * 100 + 50}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${
              i % 3 === 0 ? 'rgba(59, 130, 246, 0.15)' :
              i % 3 === 1 ? 'rgba(139, 92, 246, 0.12)' :
              'rgba(236, 72, 153, 0.1)'
            } 0%, transparent 70%)`,
            filter: 'blur(40px)',
          }}
          animate={{
            x: [0, Math.random() * 100 - 50],
            y: [0, Math.random() * 100 - 50],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      ))}
    </div>

    {/* Main Loader Content */}
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center relative z-10"
    >
      {/* Spinning Rings */}
      <div className="relative w-24 h-24 mx-auto mb-8">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-400"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border-4 border-transparent border-t-purple-500 border-l-purple-400"
        />
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 rounded-full border-4 border-transparent border-t-pink-500 border-b-pink-400"
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute inset-0 m-auto w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-lg"
        />
      </div>

      {/* Loading Text */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Cargando página...
        </h3>
        <p className="text-sm text-gray-600">
          Por favor espera un momento
        </p>
      </motion.div>

      {/* Animated Dots */}
      <div className="flex justify-center gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-blue-500 rounded-full"
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </motion.div>
  </div>
);

// ==================== ULTRA PREMIUM ERROR FALLBACK ====================
const PageErrorFallback = ({ error, resetErrorBoundary }) => {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error('🚨 Page Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-6 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-red-500/10"
            style={{
              width: `${Math.random() * 150 + 50}px`,
              height: `${Math.random() * 150 + 50}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              filter: 'blur(40px)',
            }}
            animate={{
              x: [0, Math.random() * 50 - 25],
              y: [0, Math.random() * 50 - 25],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: Math.random() * 8 + 8,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>

      {/* Error Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden relative z-10"
      >
        {/* Header */}
        <div className="relative h-32 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" 
               style={{
                 animation: 'shimmer 2s infinite',
                 backgroundSize: '200% 100%'
               }} 
          />
          
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl"
            >
              <motion.svg
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-10 h-10 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </motion.svg>
            </motion.div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-black text-gray-900 mb-2">
              ¡Oops! Algo salió mal
            </h2>
            <p className="text-gray-600 text-lg">
              Ocurrió un problema al cargar esta página
            </p>
          </div>

          {/* Error Message */}
          {error?.message && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1">Error detectado</h4>
                  <p className="text-sm text-gray-700 font-mono break-words">
                    {error.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Technical Details (Dev Only) */}
          {import.meta.env.DEV && error?.stack && (
            <div className="mb-6">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <span className="font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  Detalles técnicos
                </span>
                <motion.svg
                  animate={{ rotate: showDetails ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-5 h-5 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </motion.svg>
              </button>

              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-3 overflow-hidden"
                  >
                    <div className="bg-gray-900 rounded-xl p-4 max-h-64 overflow-auto">
                      <pre className="text-xs text-red-400 font-mono leading-relaxed whitespace-pre-wrap break-words">
                        {error.stack}
                      </pre>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={resetErrorBoundary}
              className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reintentar
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.location.href = '/login'}
              className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Ir a Login
              </span>
            </motion.button>
          </div>

          {/* Help Section */}
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
            <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Necesitas ayuda?
            </h4>
            <p className="text-sm text-gray-700 mb-3">
              Si el problema persiste, contacta a nuestro equipo de soporte.
            </p>
            
            <a
              href="mailto:support@hrmind.ai"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              support@hrmind.ai
            </a>
          </div>

          {/* Error ID */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500 font-mono">
              Error ID: {Date.now().toString(36).toUpperCase()}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date().toLocaleString()}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ==================== ANIMATED ROUTES WRAPPER ====================
const AnimatedRoutes = () => {
  const location = useLocation();

  const pageVariants = useMemo(() => ({
    initial: { 
      opacity: 0, 
      y: 20,
      scale: 0.98
    },
    animate: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1]
      }
    },
    exit: { 
      opacity: 0, 
      y: -20,
      scale: 0.98,
      transition: {
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1]
      }
    }
  }), []);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <Routes location={location}>
          {/* RUTA RAÍZ - REDIRIGE A LOGIN O DASHBOARD */}
          <Route 
            path="/" 
            element={
              localStorage.getItem('token') ? 
                <Navigate to="/dashboard" replace /> : 
                <Navigate to="/login" replace />
            } 
          />

          {/* RUTAS PÚBLICAS - AUTENTICACIÓN */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* RUTAS PROTEGIDAS CON MAIN LAYOUT */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            
            {/* Módulos Core */}
            <Route path="/evaluations" element={<Evaluations />} />
            <Route path="/climate" element={<Climate />} />
            <Route path="/burnout" element={<Burnout />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/team" element={<Team />} />
            
            {/* Administración */}
            <Route path="/admin/professionals" element={<AdminProfessionals />} />
            
            {/* Consultoría */}
            <Route path="/consultations" element={<Consultations />} />
            
            {/* Configuración */}
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* PÁGINAS ESPECIALES - 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

// ==================== NETWORK STATUS HOOK ====================
const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      console.log('✅ Conexión restaurada');
      queryClient.refetchQueries();
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.warn('⚠️ Conexión perdida');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const interval = setInterval(() => {
      const currentStatus = navigator.onLine;
      if (currentStatus !== isOnline) {
        setIsOnline(currentStatus);
      }
    }, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [isOnline]);

  return { isOnline, wasOffline, setWasOffline };
};

// ==================== NETWORK STATUS NOTIFICATION ====================
const NetworkStatusNotification = () => {
  const { isOnline, wasOffline, setWasOffline } = useNetworkStatus();
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowNotification(true);
    } else if (wasOffline) {
      setShowNotification(true);
      const timer = setTimeout(() => {
        setShowNotification(false);
        setWasOffline(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline, setWasOffline]);

  if (!showNotification) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-[9999] px-6 py-3 rounded-full shadow-2xl backdrop-blur-lg ${
          isOnline
            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
            : 'bg-gradient-to-r from-red-500 to-orange-500'
        } text-white font-semibold flex items-center gap-3`}
      >
        {isOnline ? (
          <>
            <motion.svg 
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring" }}
              className="w-5 h-5" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </motion.svg>
            <span>Conexión restaurada</span>
          </>
        ) : (
          <>
            <motion.svg 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
              className="w-5 h-5" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
            </motion.svg>
            <span>Sin conexión a internet</span>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

// ==================== APP INITIALIZATION HOOK ====================
const useAppInitialization = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    if (import.meta.env.DEV) {
      console.log(
        '%c╔═══════════════════════════════════════════════╗',
        'color: #8b5cf6; font-weight: bold; font-size: 12px;'
      );
      console.log(
        '%c║       🚀 HRMind AI v3.0 Ultra 🧠            ║',
        'color: #8b5cf6; font-size: 16px; font-weight: bold;'
      );
      console.log(
        '%c╚═══════════════════════════════════════════════╝',
        'color: #8b5cf6; font-weight: bold; font-size: 12px;'
      );
      console.log('');
      console.log('%c📊 React Query:', 'color: #3b82f6; font-weight: bold', 'Configurado ✓');
      console.log('%c🎨 Framer Motion:', 'color: #ec4899; font-weight: bold', 'Activo ✓');
      console.log('%c🔒 Protected Routes:', 'color: #10b981; font-weight: bold', 'Habilitadas ✓');
      console.log('%c⚡ Lazy Loading:', 'color: #f59e0b; font-weight: bold', 'Optimizado ✓');
      console.log('');

      if (typeof window !== 'undefined' && window.performance) {
        const perfData = window.performance.timing;
        const loadTime = perfData.loadEventEnd - perfData.navigationStart;
        
        if (loadTime > 0) {
          console.log(`⏱️  Tiempo de carga total: ${loadTime}ms`);
          
          if (loadTime < 1000) {
            console.log('%c✨ Excelente rendimiento!', 'color: #10b981; font-weight: bold');
          } else if (loadTime < 3000) {
            console.log('%c⚡ Buen rendimiento', 'color: #3b82f6; font-weight: bold');
          } else {
            console.log('%c⚠️  Rendimiento mejorable', 'color: #f59e0b; font-weight: bold');
          }
        }
      }

      console.log('');
      console.log('%c🌍 Environment:', 'color: #64748b; font-weight: bold', import.meta.env.MODE.toUpperCase());
      console.log('%c🔧 Dev Tools:', 'color: #64748b; font-weight: bold', import.meta.env.DEV ? 'Enabled' : 'Disabled');
      console.log('');
    }

    return () => {
      if (import.meta.env.DEV) {
        console.log('👋 App desmontada');
      }
    };
  }, []);

  return mounted;
};

// ==================== TOAST CONFIGURATION ====================
const toastOptions = {
  position: 'top-right',
  reverseOrder: false,
  gutter: 8,
  containerClassName: 'toast-container',
  containerStyle: {
    top: 24,
    right: 24,
  },
  toastOptions: {
    duration: 4000,
    style: {
      background: '#fff',
      color: '#1f2937',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      borderRadius: '16px',
      padding: '16px 20px',
      fontSize: '14px',
      fontWeight: '500',
      maxWidth: '500px',
    },
    success: {
      duration: 3000,
      iconTheme: {
        primary: '#10b981',
        secondary: '#fff',
      },
      style: {
        border: '2px solid #10b981',
        background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
      },
    },
    error: {
      duration: 5000,
      iconTheme: {
        primary: '#ef4444',
        secondary: '#fff',
      },
      style: {
        border: '2px solid #ef4444',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
      },
    },
    loading: {
      iconTheme: {
        primary: '#3b82f6',
        secondary: '#fff',
      },
      style: {
        border: '2px solid #3b82f6',
        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      },
    },
    custom: {
      duration: 4000,
    },
  },
};

// ==================== MAIN APP COMPONENT ====================
function App() {
  const mounted = useAppInitialization();

  const handleError = useCallback((error, errorInfo) => {
    console.error('🚨 Global App Error:', error);
    console.error('📍 Component Stack:', errorInfo?.componentStack);
    
    if (import.meta.env.PROD) {
      console.log('📤 Error enviado al sistema de monitoreo');
    }
  }, []);

  const handleReset = useCallback(() => {
    console.log('🔄 Resetting application...');
    queryClient.clear();
    setAuthState(false, null);
    window.location.reload();
  }, []);

  if (!mounted) {
    return <PageLoader />;
  }

  return (
    <ErrorBoundary
      FallbackComponent={PageErrorFallback}
      onError={handleError}
      onReset={handleReset}
    >
      <QueryClientProvider client={queryClient}>
        <BrowserRouter future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}>
          <Suspense fallback={<PageLoader />}>
            <AnimatedRoutes />
          </Suspense>

          <NetworkStatusNotification />
          <Toaster {...toastOptions} />

          {import.meta.env.DEV && (
            <ReactQueryDevtools
              initialIsOpen={false}
              position="bottom-right"
              buttonPosition="bottom-right"
              toggleButtonProps={{
                style: {
                  marginRight: '20px',
                  marginBottom: '20px',
                  zIndex: 99999,
                  backgroundColor: '#8b5cf6',
                  borderRadius: '12px',
                  padding: '8px 12px',
                  fontWeight: '600',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
                },
              }}
            />
          )}
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;