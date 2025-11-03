import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  Search, 
  ArrowLeft, 
  FileQuestion, 
  Compass,
  MapPin,
  Users,
  BarChart3,
  Settings,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const NotFound = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const quickLinks = [
    { path: '/', label: 'Dashboard', icon: Home, color: 'blue' },
    { path: '/team', label: 'Equipo', icon: Users, color: 'purple' },
    { path: '/reports', label: 'Reportes', icon: BarChart3, color: 'green' },
    { path: '/settings', label: 'Configuración', icon: Settings, color: 'orange' },
  ];

  const floatingElements = [
    { icon: Sparkles, color: 'text-blue-400', delay: 0, duration: 3 },
    { icon: Compass, color: 'text-purple-400', delay: 0.5, duration: 4 },
    { icon: MapPin, color: 'text-pink-400', delay: 1, duration: 3.5 },
    { icon: HelpCircle, color: 'text-orange-400', delay: 1.5, duration: 4.5 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative overflow-hidden flex items-center justify-center p-6">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Circles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full opacity-20"
            style={{
              width: Math.random() * 100 + 50 + 'px',
              height: Math.random() * 100 + 50 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              background: `linear-gradient(${Math.random() * 360}deg, #3b82f6, #8b5cf6, #ec4899)`,
            }}
            animate={{
              y: [0, Math.random() * 100 - 50],
              x: [0, Math.random() * 100 - 50],
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: Math.random() * 10 + 5,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}

        {/* Floating Icons */}
        {floatingElements.map((elem, i) => (
          <motion.div
            key={i}
            className={`absolute ${elem.color}`}
            style={{
              left: `${20 + i * 20}%`,
              top: `${10 + i * 15}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 360],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: elem.duration,
              repeat: Infinity,
              delay: elem.delay,
            }}
          >
            <elem.icon className="w-12 h-12" />
          </motion.div>
        ))}
      </div>

      {/* Mouse Follow Effect */}
      <motion.div
        className="absolute w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
        transition={{ type: 'spring', damping: 30 }}
      />

      {/* Main Content */}
      <div className="relative z-10 max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          {/* 404 Number with Animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: 'spring',
              stiffness: 100,
              damping: 10,
              delay: 0.2 
            }}
            className="mb-8"
          >
            <div className="relative inline-block">
              {/* Background Glow */}
              <motion.div
                className="absolute inset-0 blur-3xl opacity-50"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <div className="w-full h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
              </motion.div>

              {/* 404 Text */}
              <h1 className="relative text-[180px] md:text-[250px] font-black leading-none">
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  404
                </span>
              </h1>

              {/* Decorative Elements */}
              <motion.div
                className="absolute -top-8 -right-8 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl rotate-12"
                animate={{ rotate: [12, 25, 12] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <motion.div
                className="absolute -bottom-8 -left-8 w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>

          {/* Error Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
            className="mb-6"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
              <FileQuestion className="w-12 h-12 text-purple-600" />
            </div>
          </motion.div>

          {/* Title and Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-8"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              ¡Oops! Página no encontrada
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Parece que te has perdido en el espacio digital. La página que buscas no existe o ha sido movida.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="max-w-2xl mx-auto mb-12"
          >
            <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar en HRMind AI..."
                className="w-full pl-16 pr-6 py-5 rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none text-lg bg-white/80 backdrop-blur-sm shadow-xl"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    navigate('/');
                  }
                }}
              />
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          >
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-3"
            >
              <Home className="w-6 h-6" />
              Ir al Inicio
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="px-8 py-4 bg-white text-gray-700 rounded-xl font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-3 border-2 border-gray-200"
            >
              <ArrowLeft className="w-6 h-6" />
              Volver Atrás
            </motion.button>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6">O explora estas secciones populares:</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickLinks.map((link, idx) => (
                <motion.button
                  key={link.path}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + idx * 0.1 }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -8,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(link.path)}
                  className={`p-6 rounded-2xl bg-gradient-to-br from-${link.color}-50 to-${link.color}-100 hover:shadow-xl transition-all group`}
                >
                  <div className={`w-14 h-14 bg-gradient-to-br from-${link.color}-500 to-${link.color}-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-2xl transition-all`}>
                    <link.icon className="w-7 h-7 text-white" />
                  </div>
                  <p className="font-bold text-gray-900">{link.label}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Help Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-8 text-gray-600"
          >
            <p className="flex items-center justify-center gap-2">
              <HelpCircle className="w-5 h-5" />
              ¿Necesitas ayuda? 
              <button 
                onClick={() => navigate('/settings')}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Contacta a soporte
              </button>
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Wave Decoration */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 120"
          className="w-full h-24 md:h-32"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            fill="url(#gradient)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Animated Stars */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-yellow-400 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            scale: [0, 1, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
};

export default NotFound;