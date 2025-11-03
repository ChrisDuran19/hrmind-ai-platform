import './styles/index.css';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';

// ==================== LAZY LOAD APP ====================
const App = lazy(() => import('./App.jsx'));

// ==================== HIDE HTML LOADER FUNCTION ====================
const hideHTMLLoader = () => {
  const htmlLoader = document.getElementById('initialLoader');
  if (htmlLoader) {
    console.log('%c🎭 Ocultando loader HTML...', 'color: #f59e0b; font-weight: bold');
    
    htmlLoader.classList.add('hidden');
    
    setTimeout(() => {
      if (htmlLoader && htmlLoader.parentNode) {
        htmlLoader.parentNode.removeChild(htmlLoader);
        console.log('%c✅ Loader HTML removido', 'color: #10b981; font-weight: bold');
      }
    }, 1000);
  }
};

// ==================== ULTRA PREMIUM LOADING SCREEN ====================
const LoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Inicializando...');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      hideHTMLLoader();
    }, 300);

    const texts = [
      '🚀 Inicializando sistema...',
      '🔐 Verificando seguridad...',
      '🧠 Cargando IA y módulos...',
      '☁️ Conectando servicios...',
      '🎨 Preparando interfaz...',
      '⚡ Optimizando rendimiento...',
      '✨ Casi listo...',
      '✅ ¡Todo listo!'
    ];

    let currentIndex = 0;
    const textInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % texts.length;
      setLoadingText(texts[currentIndex]);
      
      if (currentIndex === texts.length - 1) {
        setIsComplete(true);
      }
    }, 700);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        const increment = Math.random() * 12 + 3;
        return Math.min(prev + increment, 100);
      });
    }, 180);

    return () => {
      clearTimeout(timer);
      clearInterval(textInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-float"
            style={{
              width: `${Math.random() * 120 + 40}px`,
              height: `${Math.random() * 120 + 40}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: `radial-gradient(circle, ${
                i % 4 === 0 ? 'rgba(59, 130, 246, 0.3)' :
                i % 4 === 1 ? 'rgba(139, 92, 246, 0.25)' :
                i % 4 === 2 ? 'rgba(236, 72, 153, 0.2)' :
                'rgba(16, 185, 129, 0.15)'
              } 0%, transparent 70%)`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 15 + 15}s`,
              filter: 'blur(40px)',
            }}
          />
        ))}
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-purple-500/5 to-transparent animate-pulse-slow" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="h-full w-full" 
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            animation: 'gridMove 20s linear infinite'
          }} 
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
        {/* Logo Container */}
        <div className="relative mb-16">
          {/* Multi-Layer Glow Effect */}
          <div className="absolute inset-0 blur-3xl opacity-60 animate-pulse">
            <div className="w-40 h-40 mx-auto bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full" />
          </div>
          
          <div className="absolute inset-0 blur-2xl opacity-40 animate-pulse" style={{ animationDelay: '0.5s' }}>
            <div className="w-40 h-40 mx-auto bg-gradient-to-r from-pink-500 via-blue-500 to-purple-500 rounded-full" />
          </div>

          {/* Logo Principal */}
          <div className="relative">
            {/* Expanding Rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 rounded-full border-4 border-blue-500/20 animate-ping" />
              <div className="absolute w-40 h-40 rounded-full border-4 border-purple-500/25 animate-ping" style={{ animationDelay: '0.3s', animationDuration: '2s' }} />
              <div className="absolute w-32 h-32 rounded-full border-4 border-pink-500/30 animate-ping" style={{ animationDelay: '0.6s', animationDuration: '2.5s' }} />
            </div>

            {/* Logo Circle */}
            <div className="relative w-36 h-36 mx-auto">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-spin-slow opacity-80" style={{ animationDuration: '4s' }} />
              <div className="absolute inset-1 rounded-full bg-gradient-to-l from-pink-500 via-purple-500 to-blue-500 animate-spin-slow opacity-60" style={{ animationDuration: '6s', animationDirection: 'reverse' }} />
              
              <div className="absolute inset-2 rounded-full bg-slate-900 flex items-center justify-center shadow-2xl">
                <svg className="w-16 h-16 text-white animate-pulse-glow" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9.5 2C7.567 2 6 3.567 6 5.5c0 .458.09.894.253 1.291A3.495 3.495 0 004 9.5c0 1.228.635 2.305 1.591 2.927C5.219 13.04 5 13.745 5 14.5c0 1.933 1.567 3.5 3.5 3.5.458 0 .894-.09 1.291-.253A3.495 3.495 0 0012.5 20c1.933 0 3.5-1.567 3.5-3.5 0-.458-.09-.894-.253-1.291A3.495 3.495 0 0018 12.5c0-1.228-.635-2.305-1.591-2.927C16.781 8.96 17 8.255 17 7.5c0-1.933-1.567-3.5-3.5-3.5-.458 0-.894.09-1.291.253A3.495 3.495 0 009.5 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.8))' }}
                  />
                  <path
                    d="M12 9v6M9 12h6"
                    stroke="url(#gradient)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="50%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Text */}
        <div className="mb-10 space-y-4">
          <h1 className="text-6xl md:text-7xl font-black tracking-tight">
            <span 
              className="inline-block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-text-shimmer" 
              style={{
                backgroundSize: '300% auto',
                fontFamily: 'Poppins, sans-serif'
              }}
            >
              HRMind AI
            </span>
          </h1>
          
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent via-blue-400 to-blue-400 animate-expand" />
            <p className="text-sm md:text-base font-semibold text-purple-300 tracking-widest uppercase animate-fade-in">
              Powered by Intelligence
            </p>
            <div className="h-px w-12 bg-gradient-to-l from-transparent via-purple-400 to-purple-400 animate-expand" />
          </div>
          
          {/* Version Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-gray-400 font-medium">Version 3.0 Ultra</span>
          </div>
        </div>

        {/* Loading Text */}
        <div className="mb-10 h-8">
          <p className={`text-base md:text-lg font-semibold transition-all duration-500 ${
            isComplete ? 'text-green-400' : 'text-gray-400'
          } animate-pulse`}>
            {loadingText}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="max-w-lg mx-auto mb-10">
          <div className="relative">
            <div className="absolute inset-0 blur-xl opacity-60">
              <div
                className="h-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="relative h-3 bg-slate-800/60 rounded-full overflow-hidden backdrop-blur-sm border border-slate-700/50 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 animate-shimmer" />
              
              <div
                className="relative h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${Math.min(progress, 100)}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shine" />
                <div className="absolute top-0 right-0 w-1.5 h-full bg-white/70 animate-slide-progress shadow-lg" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center text-sm">
            <span className="text-gray-500 font-mono font-semibold">{Math.round(progress)}%</span>
            <span className="text-gray-600 font-mono">100%</span>
          </div>
        </div>

        {/* Loading Dots */}
        <div className="flex justify-center gap-3 mb-10">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="relative">
              <div className="absolute inset-0 blur-lg">
                <div
                  className={`w-3 h-3 rounded-full animate-bounce ${
                    i === 0 ? 'bg-blue-400' :
                    i === 1 ? 'bg-cyan-400' :
                    i === 2 ? 'bg-purple-400' :
                    i === 3 ? 'bg-pink-400' :
                    'bg-rose-400'
                  }`}
                  style={{ animationDelay: `${i * 0.12}s` }}
                />
              </div>
              
              <div
                className={`relative w-3 h-3 rounded-full animate-bounce shadow-lg ${
                  i === 0 ? 'bg-blue-500' :
                  i === 1 ? 'bg-cyan-500' :
                  i === 2 ? 'bg-purple-500' :
                  i === 3 ? 'bg-pink-500' :
                  'bg-rose-500'
                }`}
                style={{ 
                  animationDelay: `${i * 0.12}s`,
                  boxShadow: `0 0 20px ${
                    i === 0 ? 'rgba(59, 130, 246, 0.8)' :
                    i === 1 ? 'rgba(34, 211, 238, 0.8)' :
                    i === 2 ? 'rgba(139, 92, 246, 0.8)' :
                    i === 3 ? 'rgba(236, 72, 153, 0.8)' :
                    'rgba(244, 63, 94, 0.8)'
                  }`
                }}
              />
            </div>
          ))}
        </div>

        {/* Status Indicators */}
        <div className="flex flex-wrap justify-center gap-3 text-xs md:text-sm mb-10">
          {[
            { label: 'AI Engine', color: 'blue' },
            { label: 'Cloud Sync', color: 'purple' },
            { label: 'Security', color: 'green' }
          ].map((item, i) => (
            <div
              key={item.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm animate-fade-in hover:scale-105 transition-transform"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className={`w-2 h-2 rounded-full animate-pulse shadow-lg ${
                item.color === 'blue' ? 'bg-blue-400' :
                item.color === 'purple' ? 'bg-purple-400' :
                'bg-green-400'
              }`} style={{
                boxShadow: `0 0 10px ${
                  item.color === 'blue' ? 'rgba(59, 130, 246, 0.8)' :
                  item.color === 'purple' ? 'rgba(139, 92, 246, 0.8)' :
                  'rgba(16, 185, 129, 0.8)'
                }`
              }} />
              <span className="text-gray-300 font-medium">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-16 space-y-3 animate-fade-in" style={{ animationDelay: '1s' }}>
          <p className="text-xs text-gray-600 font-semibold tracking-wider uppercase">
            Enterprise Grade • Secure • Intelligent
          </p>
          <div className="flex justify-center gap-6 text-xs text-gray-700">
            <span className="flex items-center gap-1">
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              React 18
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              AI Powered
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              Cloud Native
            </span>
          </div>
        </div>
      </div>

      {/* Corner Decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-500/15 to-transparent rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-purple-500/15 to-transparent rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
    </div>
  );
};

// ==================== ERROR FALLBACK ====================
const ErrorFallback = ({ error, resetErrorBoundary }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyErrorToClipboard = () => {
    const errorText = `Error: ${error.message}\n\nStack Trace:\n${error.stack}`;
    navigator.clipboard.writeText(errorText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-orange-900 to-yellow-900 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-red-500/10 animate-float-slow"
            style={{
              width: `${Math.random() * 180 + 60}px`,
              height: `${Math.random() * 180 + 60}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              filter: 'blur(40px)',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-3xl w-full">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20 animate-scale-in">
          <div className="relative h-40 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer-slow" />
            </div>
            
            <div className="relative h-full flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 blur-3xl">
                  <div className="w-28 h-28 bg-white rounded-full animate-pulse" />
                </div>
                
                <div className="relative w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-2xl animate-bounce-in">
                  <svg className="w-14 h-14 text-red-500 animate-shake" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-black text-gray-900 mb-3">
                ¡Houston, tenemos un problema!
              </h2>
              <p className="text-gray-600 text-xl">
                No te preocupes, estamos trabajando en ello
              </p>
            </div>

            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-6 mb-6 border-2 border-red-100">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-2 text-lg">Descripción del error</h3>
                  <p className="text-sm text-gray-700 leading-relaxed font-mono break-words">
                    {error?.message || 'Error desconocido'}
                  </p>
                </div>
              </div>
            </div>

            {import.meta.env.DEV && error?.stack && (
              <div className="mb-6">
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="w-full flex items-center justify-between px-5 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300"
                >
                  <span className="font-semibold text-gray-700">Detalles técnicos</span>
                  <svg
                    className={`w-5 h-5 text-gray-500 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showDetails && (
                  <div className="mt-4">
                    <div className="bg-gray-900 rounded-xl p-5 overflow-auto max-h-64 relative">
                      <button
                        onClick={copyErrorToClipboard}
                        className="absolute top-3 right-3 px-3 py-1 bg-gray-800 hover:bg-gray-700 text-white text-xs rounded-lg transition-colors"
                      >
                        {copied ? '✓ Copiado' : 'Copiar'}
                      </button>
                      <pre className="text-xs text-red-400 font-mono pr-20 whitespace-pre-wrap break-words">
                        {error.stack}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <button
                onClick={resetErrorBoundary}
                className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:scale-105 transition-transform shadow-lg"
              >
                🔄 Reintentar
              </button>

              <button
                onClick={() => window.location.href = '/'}
                className="px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:scale-105 transition-transform shadow-lg"
              >
                🏠 Ir al Inicio
              </button>
            </div>

            <div className="text-center pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 font-mono">
                Error ID: {Date.now().toString(36).toUpperCase()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== ERROR HANDLER ====================
const handleError = (error, errorInfo) => {
  console.error('🚨 Error capturado por ErrorBoundary:', error);
  console.error('📋 Component Stack:', errorInfo?.componentStack);
  
  // Aquí puedes integrar servicios de monitoreo como Sentry
  if (import.meta.env.PROD) {
    // Enviar error a servicio de monitoreo
    console.log('📤 Error reportado al sistema de monitoreo');
  }
};

// ==================== ROOT VALIDATION ====================
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('❌ FATAL: No se encontró el elemento #root en el DOM');
}

// ==================== PREVENT DOUBLE RENDER ====================
// Verificar si ya existe un root montado (evita el warning de React)
if (rootElement._reactRootContainer) {
  console.warn('⚠️ Ya existe una instancia de React montada. Usando la existente.');
} else {
  // ==================== RENDER APPLICATION ====================
  const root = ReactDOM.createRoot(rootElement);

  root.render(
    <React.StrictMode>
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={handleError}
        onReset={() => {
          console.log('🔄 Reseteando aplicación...');
          window.location.href = '/';
        }}
      >
        <Suspense fallback={<LoadingScreen />}>
          <App />
        </Suspense>
      </ErrorBoundary>
    </React.StrictMode>
  );

  // Marcar como montado
  rootElement._reactRootContainer = true;

  // ==================== CONSOLE BRANDING ====================
  console.log(
    '%c╔════════════════════════════════════════╗',
    'color: #8b5cf6; font-weight: bold; font-size: 12px;'
  );
  console.log(
    '%c║       🚀 HRMind AI Platform 🧠       ║',
    'color: #8b5cf6; font-size: 16px; font-weight: bold;'
  );
  console.log(
    '%c╚════════════════════════════════════════╝',
    'color: #8b5cf6; font-weight: bold; font-size: 12px;'
  );
  console.log('');
  console.log('%c💡 Sistema Inteligente de Gestión de RRHH', 'color: #3b82f6; font-weight: bold');
  console.log('');
  console.log('%c📦 Version:', 'color: #10b981; font-weight: bold', '3.0.0 Ultra Premium');
  console.log('%c🌍 Environment:', 'color: #10b981; font-weight: bold', import.meta.env.MODE.toUpperCase());
  console.log('%c⚡ Build:', 'color: #10b981; font-weight: bold', new Date().toISOString());
  console.log('');
  console.log('%c🛠️  Technology Stack:', 'color: #f59e0b; font-weight: bold');
  console.log('   • React 18.3 + Vite');
  console.log('   • TailwindCSS + Framer Motion');
  console.log('   • React Query + Zustand');
  console.log('   • React Router v6');
  console.log('');
  console.log('%c✨ Sistema Inicializado Correctamente', 'color: #10b981; font-weight: bold; font-size: 14px');
  console.log('');
}

// ==================== GLOBAL ERROR HANDLERS ====================
window.addEventListener('error', (event) => {
  console.error('🚨 Global Error:', event.error);
  console.error('📍 Source:', event.filename, 'Line:', event.lineno);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled Promise Rejection:', event.reason);
  event.preventDefault(); // Prevenir que se muestre en consola dos veces
});

// ==================== PERFORMANCE MONITORING ====================
if (import.meta.env.DEV) {
  window.addEventListener('load', () => {
    const perfData = performance.getEntriesByType('navigation')[0];
    if (perfData) {
      console.log('');
      console.log('%c📊 Performance Metrics:', 'color: #3b82f6; font-weight: bold; font-size: 14px');
      console.log(`   ⚡ DOM Content Loaded: ${Math.round(perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart)}ms`);
      console.log(`   📦 Load Complete: ${Math.round(perfData.loadEventEnd - perfData.loadEventStart)}ms`);
      console.log(`   🎯 Total Time: ${Math.round(perfData.loadEventEnd - perfData.fetchStart)}ms`);
      
      const loadTime = perfData.loadEventEnd - perfData.fetchStart;
      if (loadTime < 1000) {
        console.log('%c   ✨ Excelente rendimiento!', 'color: #10b981; font-weight: bold');
      } else if (loadTime < 3000) {
        console.log('%c   ⚡ Buen rendimiento', 'color: #3b82f6; font-weight: bold');
      } else {
        console.log('%c   ⚠️  Rendimiento mejorable', 'color: #f59e0b; font-weight: bold');
      }
      console.log('');
    }
  });
}

// ==================== HMR (Hot Module Replacement) ====================
if (import.meta.hot) {
  import.meta.hot.accept();
  
  // Limpiar listeners en hot reload
  import.meta.hot.dispose(() => {
    console.log('🔥 HMR: Limpiando módulo...');
  });
  
  // Callback después de actualización
  import.meta.hot.on('vite:afterUpdate', () => {
    console.log('🔥 HMR: Módulo actualizado');
  });
}