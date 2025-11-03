import React from 'react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Shield, Users,
  BarChart3, Brain, CheckCircle, Github, Chrome, Linkedin, AlertCircle,
  Building2, Globe, Star, Loader2, Check, X, Bot, Facebook,
  TrendingUp, Award, Target, Rocket, Volume2, VolumeX, 
  Play, Sun, Moon, MessageCircle, Send
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [activeTab, setActiveTab] = useState('login');
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [successStep, setSuccessStep] = useState(0);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theme, setTheme] = useState('dark');
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: '',
    companySize: '',
  });

  // Password strength calculator
  useEffect(() => {
    const calculateStrength = (pwd) => {
      let strength = 0;
      if (pwd.length >= 8) strength += 25;
      if (pwd.match(/[a-z]/)) strength += 25;
      if (pwd.match(/[A-Z]/)) strength += 25;
      if (pwd.match(/[0-9]/)) strength += 15;
      if (pwd.match(/[^a-zA-Z0-9]/)) strength += 10;
      return Math.min(strength, 100);
    };

    if (activeTab === 'register') {
      setPasswordStrength(calculateStrength(registerData.password));
    }
  }, [registerData.password, activeTab]);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Success animation
// Success animation (handled below; demo helper removed)

  // Sound effects
  const playSuccessSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const playClickSound = () => {
    if (!soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  playClickSound();
  setIsLoading(true);
  setError('');

  try {
    // 1. Llamar al backend
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    // 2. Si falla, mostrar error
    if (!response.ok) {
      setError(data.error || 'Error en login');
      setIsLoading(false);
      return;
    }

    // ✅ 3. CRÍTICO: Guardar token INMEDIATAMENTE
    console.log('✅ Login exitoso, guardando token...');
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('user', JSON.stringify(data.data.user));

    // 4. AHORA mostrar la animación de éxito
    showSuccessAnimation();

    // 5. Redirigir DESPUÉS de la animación (3.5 segundos)
    setTimeout(() => {
      navigate('/');
    }, 3500);

  } catch (error) {
    console.error('❌ Error de conexión:', error);
    setError('Error de conexión al servidor. Verifica que esté corriendo en http://localhost:3000');
    setIsLoading(false);
  }
};
    // 🔥 Guardar el token REAL
   /* localStorage.setItem('token', data.data.token);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('user', JSON.stringify(data.data.user));*/

 const showSuccessAnimation = () => {
  if (soundEnabled) playSuccessSound();
  setShowSuccess(true);
  setSuccessStep(1);
  
  setTimeout(() => setSuccessStep(2), 1000);
  setTimeout(() => setSuccessStep(3), 2000);
  // NO hacer navigate aquí, se hace en handleSubmit
};

  const handleRegister = async (e) => {
    e.preventDefault();
    playClickSound();
    setIsLoading(true);
    setError('');

    if (registerData.password !== registerData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setIsLoading(false);
      return;
    }

    if (passwordStrength < 50) {
      setError('La contraseña es muy débil. Intenta agregar mayúsculas, números y símbolos.');
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      showSuccessAnimation();
    }, 2000);
  };

  const handleSocialLogin = (provider) => {
    playClickSound();
    setIsLoading(true);
    setTimeout(() => {
      showSuccessAnimation();
    }, 1500);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { type: 'user', text: chatInput };
    setChatMessages([...chatMessages, userMsg]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      const responses = [
        '¡Hola! 👋 Estoy aquí para ayudarte con HRMind AI.',
        'Puedes iniciar sesión con tu email o usar Google, GitHub, Facebook o LinkedIn.',
        'HRMind AI usa inteligencia artificial para transformar la gestión de RRHH.',
      ];
      const botMsg = { 
        type: 'bot', 
        text: responses[Math.floor(Math.random() * responses.length)],
      };
      setChatMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
      if (soundEnabled) playClickSound();
    }, 1500);
  };

  const testimonials = [
    { 
      text: 'HRMind AI revolucionó nuestra gestión de RRHH. Reducimos rotación en 40% en 6 meses.', 
      author: 'Ana García', 
      role: 'CEO', 
      avatar: '👩‍💼', 
      company: 'Tech Solutions'
    },
    { 
      text: 'La mejor inversión tecnológica. La productividad aumentó 300% y mejoramos el clima laboral.', 
      author: 'Carlos Ruiz', 
      role: 'Director RRHH', 
      avatar: '👨‍💼', 
      company: 'InnovateCorp'
    },
    { 
      text: 'ROI increíble desde el primer mes. La IA detectó problemas que no veíamos.', 
      author: 'María López', 
      role: 'COO', 
      avatar: '👩‍💻', 
      company: 'StartupX'
    },
  ];

  const stats = [
    { value: '15K+', label: 'Empresas', icon: Building2 },
    { value: '99.2%', label: 'Satisfacción', icon: Star },
    { value: '180+', label: 'Países', icon: Globe },
    { value: '2M+', label: 'Usuarios', icon: Users }
  ];

  const socialProviders = [
    { name: 'Google', icon: Chrome, color: 'from-red-500 to-orange-500' },
    { name: 'GitHub', icon: Github, color: 'from-gray-700 to-gray-900' },
    { name: 'Facebook', icon: Facebook, color: 'from-blue-600 to-blue-700' },
    { name: 'LinkedIn', icon: Linkedin, color: 'from-blue-500 to-blue-600' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Top controls bar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="fixed top-6 right-6 z-50 flex gap-3"
      >
        <motion.button
          whileHover={{ scale: 1.1, rotate: 180 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            setTheme(theme === 'dark' ? 'light' : 'dark');
            playClickSound();
          }}
          className="p-3 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 hover:bg-white/20 transition-all"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-purple-400" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            setSoundEnabled(!soundEnabled);
            playClickSound();
          }}
          className="p-3 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 hover:bg-white/20 transition-all"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5 text-green-400" /> : <VolumeX className="w-5 h-5 text-red-400" />}
        </motion.button>
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-[1400px]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,0.95fr] gap-12 items-start">
            
            {/* LEFT SIDE - Branding & Info */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="hidden lg:block space-y-8"
            >
              {/* Logo & Title */}
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <motion.div 
                    whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }} 
                    className="w-20 h-20 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-2xl"
                  >
                    <Brain className="w-12 h-12 text-white" />
                  </motion.div>
                  
                  <div>
                    <motion.h1 
                      className="text-6xl font-black"
                      style={{
                        backgroundImage: 'linear-gradient(90deg, #60a5fa, #a78bfa, #ec4899)',
                        backgroundSize: '200% auto',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      HRMind AI
                    </motion.h1>
                    <p className="text-blue-300 text-lg font-bold">
                      Transform your HR with AI
                    </p>
                  </div>
                </div>

                <motion.p 
                  className="text-3xl text-gray-100 leading-tight font-light mb-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Transforma la gestión de recursos humanos con el poder de la{' '}
                  <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
                    inteligencia artificial
                  </span>
                </motion.p>

                {/* Achievement badges */}
                <div className="flex gap-4 mb-8">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full shadow-lg"
                  >
                    <Award className="w-5 h-5 text-white" />
                    <span className="text-white font-bold text-sm">Premio Innovación 2024</span>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-lg"
                  >
                    <Target className="w-5 h-5 text-white" />
                    <span className="text-white font-bold text-sm">Top 10 HR Tech</span>
                  </motion.div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + idx * 0.1 }}
                    whileHover={{ scale: 1.1, y: -5 }}
                    className="text-center p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/30 transition-all cursor-pointer"
                  >
                    <stat.icon className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                    <p className="text-2xl font-black text-white">{stat.value}</p>
                    <p className="text-xs text-gray-300 font-bold uppercase">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Testimonial Carousel */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={currentTestimonial} 
                    initial={{ opacity: 0, x: 50 }} 
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }} 
                    className="p-6 bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-2xl rounded-2xl border-2 border-white/20 shadow-xl"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="text-4xl">{testimonials[currentTestimonial].avatar}</div>
                      <div className="flex-1">
                        <div className="flex gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                        <p className="text-gray-100 italic text-base mb-3">
                          "{testimonials[currentTestimonial].text}"
                        </p>
                        <div>
                          <p className="text-white font-bold">{testimonials[currentTestimonial].author}</p>
                          <p className="text-blue-300 text-sm">{testimonials[currentTestimonial].role} - {testimonials[currentTestimonial].company}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="flex gap-2 justify-center mt-4">
                  {testimonials.map((_, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => setCurrentTestimonial(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === currentTestimonial ? 'bg-blue-400 w-8' : 'bg-white/30 w-2'
                      }`} 
                    />
                  ))}
                </div>
              </div>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-4 flex-wrap">
                {[
                  { icon: Shield, text: 'ISO 27001' },
                  { icon: CheckCircle, text: 'GDPR' },
                  { icon: Award, text: 'SOC 2' },
                  { icon: Sparkles, text: 'IA Premium' },
                ].map((badge, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-full border border-white/20">
                    <badge.icon className="w-4 h-4 text-blue-400" />
                    <span className="text-white font-bold text-xs">{badge.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* RIGHT SIDE - Form */}
            <motion.div 
              initial={{ opacity: 0, x: 50 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 0.8 }}
              className="flex items-center justify-center"
            >
              <div className="w-full max-w-md">
                {/* Mobile Logo */}
                <div className="lg:hidden text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-2xl mx-auto mb-4">
                    <Brain className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    HRMind AI
                  </h1>
                </div>

                <motion.div className="relative">
                  {/* Glow Effect */}
                  <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-[2rem] blur-2xl opacity-30" />
                  
                  {/* Form Container */}
                  <div className="relative bg-gradient-to-br from-slate-900/95 to-purple-900/95 backdrop-blur-3xl rounded-[2rem] border-2 border-white/20 p-8 shadow-2xl">
                    
                    {/* Success Animation Modal */}
                    <AnimatePresence>
                      {showSuccess && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }} 
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-500/40 via-blue-500/40 to-purple-500/40 backdrop-blur-3xl rounded-[2rem] z-50"
                        >
                          <div className="text-center">
                            <motion.div className="w-32 h-32 mx-auto mb-6 relative">
                              {[0, 1, 2].map((i) => (
                                <motion.div
                                  key={i}
                                  className="absolute inset-0 rounded-full border-4 border-transparent"
                                  style={{
                                    borderTopColor: ['#10b981', '#3b82f6', '#8b5cf6'][i],
                                  }}
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 2 + i, repeat: Infinity, ease: "linear" }}
                                />
                              ))}
                              <motion.div className="absolute inset-6 rounded-full bg-gradient-to-br from-green-400 to-blue-600 flex items-center justify-center">
                                <AnimatePresence mode="wait">
                                  {successStep === 1 && <Loader2 key="1" className="w-16 h-16 text-white animate-spin" />}
                                  {successStep === 2 && <CheckCircle key="2" className="w-16 h-16 text-white" />}
                                  {successStep === 3 && <Check key="3" className="w-20 h-20 text-white" />}
                                </AnimatePresence>
                              </motion.div>
                            </motion.div>
                            
                            <AnimatePresence mode="wait">
                              {successStep === 1 && <p key="t1" className="text-3xl font-black text-white">Verificando...</p>}
                              {successStep === 2 && <p key="t2" className="text-3xl font-black text-white">Autenticado ✓</p>}
                              {successStep === 3 && <p key="t3" className="text-4xl font-black text-white">¡Bienvenido! 🎉</p>}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Tabs */}
                    <div className="relative flex gap-2 mb-6 p-2 bg-white/5 rounded-xl">
                      <motion.div
                        className="absolute inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg"
                        animate={{ x: activeTab === 'login' ? 0 : '100%' }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        style={{ width: 'calc(50% - 8px)' }}
                      />
                      
                      {['login', 'register'].map((tab) => (
                        <button 
                          key={tab} 
                          onClick={() => { setActiveTab(tab); playClickSound(); }}
                          className={`relative flex-1 py-3 rounded-lg font-bold transition-all z-10 ${
                            activeTab === tab ? 'text-white' : 'text-gray-400'
                          }`}
                        >
                          {tab === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
                        </button>
                      ))}
                    </div>

                    {/* Forms */}
                    <AnimatePresence mode="wait">
                      {activeTab === 'login' ? (
                        <motion.form 
                          key="login" 
                          initial={{ opacity: 0 }} 
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }} 
                          onSubmit={handleSubmit} 
                          className="space-y-4"
                        >
                          <div>
                            <h2 className="text-2xl font-black text-white mb-1">¡Hola de nuevo! 👋</h2>
                            <p className="text-gray-400 text-sm">Ingresa para continuar</p>
                          </div>

                          {error && (
                            <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center gap-3">
                              <AlertCircle className="w-5 h-5 text-red-400" />
                              <p className="text-red-300 text-sm flex-1">{error}</p>
                              <button onClick={() => setError('')}><X className="w-4 h-4 text-red-300" /></button>
                            </div>
                          )}

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Email</label>
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all outline-none"
                                placeholder="tu@email.com" 
                                required 
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Contraseña</label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type={showPassword ? 'text' : 'password'} 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-12 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                                placeholder="••••••••" 
                                required 
                              />
                              <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2"
                              >
                                {showPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2">
                              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="w-5 h-5 rounded" />
                              <span className="text-gray-300 text-sm">Recordarme</span>
                            </label>
                            <button type="button" className="text-blue-400 text-sm font-bold hover:text-blue-300">
                              ¿Olvidaste tu contraseña?
                            </button>
                          </div>

                          <motion.button 
                            type="submit" 
                            disabled={isLoading} 
                            whileHover={{ scale: 1.02 }} 
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {isLoading ? (
                              <><Loader2 className="w-5 h-5 animate-spin" /> Iniciando...</>
                            ) : (
                              <><span>Iniciar Sesión</span> <ArrowRight className="w-5 h-5" /></>
                            )}
                          </motion.button>

                          <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                              <div className="w-full border-t border-white/10" />
                            </div>
                            <div className="relative flex justify-center">
                              <span className="px-4 bg-transparent text-gray-400 text-sm">O continuar con</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {socialProviders.map((social) => (
                              <button 
                                key={social.name} 
                                type="button" 
                                onClick={() => handleSocialLogin(social.name)}
                                className={`p-3 bg-gradient-to-r ${social.color} rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2`}
                              >
                                <social.icon className="w-5 h-5 text-white" />
                                <span className="text-white font-bold text-sm">{social.name}</span>
                              </button>
                            ))}
                          </div>
                        </motion.form>
                      ) : (
                        <motion.form 
                          key="register" 
                          initial={{ opacity: 0}} 
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }} 
                          onSubmit={handleRegister} 
                          className="space-y-4"
                        >
                          <div>
                            <h2 className="text-2xl font-black text-white mb-1">¡Bienvenido! 🚀</h2>
                            <p className="text-gray-400 text-sm">Crea tu cuenta en segundos</p>
                          </div>

                          {error && (
                            <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center gap-3">
                              <AlertCircle className="w-5 h-5 text-red-400" />
                              <p className="text-red-300 text-sm flex-1">{error}</p>
                              <button onClick={() => setError('')}><X className="w-4 h-4 text-red-300" /></button>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm font-bold text-gray-300 mb-2">Nombre</label>
                              <input 
                                type="text" 
                                value={registerData.firstName} 
                                onChange={(e) => setRegisterData({...registerData, firstName: e.target.value})}
                                className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all outline-none"
                                placeholder="Juan" 
                                required 
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-bold text-gray-300 mb-2">Apellido</label>
                              <input 
                                type="text" 
                                value={registerData.lastName} 
                                onChange={(e) => setRegisterData({...registerData, lastName: e.target.value})}
                                className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all outline-none"
                                placeholder="Pérez" 
                                required 
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Email</label>
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type="email" 
                                value={registerData.email} 
                                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                                className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all outline-none"
                                placeholder="tu@empresa.com" 
                                required 
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Empresa</label>
                            <div className="relative">
                              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type="text" 
                                value={registerData.company} 
                                onChange={(e) => setRegisterData({...registerData, company: e.target.value})}
                                className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                                placeholder="Tu Empresa S.A." 
                                required 
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Tamaño de Empresa</label>
                            <select 
                              value={registerData.companySize} 
                              onChange={(e) => setRegisterData({...registerData, companySize: e.target.value})}
                              className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                              required
                            >
                              <option value="" className="bg-slate-800">Selecciona...</option>
                              <option value="1-10" className="bg-slate-800">1-10 empleados</option>
                              <option value="11-50" className="bg-slate-800">11-50 empleados</option>
                              <option value="51-200" className="bg-slate-800">51-200 empleados</option>
                              <option value="201-1000" className="bg-slate-800">201-1000 empleados</option>
                              <option value="1000+" className="bg-slate-800">1000+ empleados</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Contraseña</label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type={showPassword ? 'text' : 'password'} 
                                value={registerData.password} 
                                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                                className="w-full pl-12 pr-12 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                                placeholder="••••••••" 
                                required 
                              />
                              <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2"
                              >
                                {showPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                              </button>
                            </div>
                            
                            {/* Password strength indicator */}
                            <div className="mt-2">
                              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <motion.div 
                                  className={`h-full transition-all ${
                                    passwordStrength < 30 ? 'bg-red-500' :
                                    passwordStrength < 60 ? 'bg-yellow-500' :
                                    passwordStrength < 80 ? 'bg-blue-500' : 'bg-green-500'
                                  }`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${passwordStrength}%` }}
                                />
                              </div>
                              <p className="text-xs text-gray-400 mt-1">
                                Fortaleza: {
                                  passwordStrength < 30 ? 'Muy débil' :
                                  passwordStrength < 60 ? 'Débil' :
                                  passwordStrength < 80 ? 'Buena' : 'Excelente'
                                }
                              </p>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-300 mb-2">Confirmar Contraseña</label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input 
                                type={showPassword ? 'text' : 'password'} 
                                value={registerData.confirmPassword} 
                                onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                                className="w-full pl-12 pr-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                                placeholder="••••••••" 
                                required 
                              />
                            </div>
                          </div>

                          <motion.button 
                            type="submit" 
                            disabled={isLoading} 
                            whileHover={{ scale: 1.02 }} 
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {isLoading ? (
                              <><Loader2 className="w-5 h-5 animate-spin" /> Creando cuenta...</>
                            ) : (
                              <><Rocket className="w-5 h-5" /> <span>Crear Cuenta</span></>
                            )}
                          </motion.button>

                          <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                              <div className="w-full border-t border-white/10" />
                            </div>
                            <div className="relative flex justify-center">
                              <span className="px-4 bg-transparent text-gray-400 text-sm">O regístrate con</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {socialProviders.map((social) => (
                              <button 
                                key={social.name} 
                                type="button" 
                                onClick={() => handleSocialLogin(social.name)}
                                className={`p-3 bg-gradient-to-r ${social.color} rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2`}
                              >
                                <social.icon className="w-5 h-5 text-white" />
                                <span className="text-white font-bold text-sm">{social.name}</span>
                              </button>
                            ))}
                          </div>

                          <p className="text-center text-xs text-gray-400">
                            Al registrarte, aceptas nuestros{' '}
                            <button type="button" className="text-blue-400 hover:text-blue-300">Términos de Servicio</button>
                            {' '}y{' '}
                            <button type="button" className="text-blue-400 hover:text-blue-300">Política de Privacidad</button>
                          </p>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Chatbot */}
      <AnimatePresence>
        {showChatbot && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-gradient-to-br from-slate-900/95 to-purple-900/95 backdrop-blur-3xl rounded-3xl border-2 border-white/20 shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold">Asistente HRMind</p>
                  <p className="text-blue-100 text-xs">En línea</p>
                </div>
              </div>
              <button onClick={() => setShowChatbot(false)} className="text-white hover:bg-white/20 p-2 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-400 mt-20">
                  <Bot className="w-16 h-16 mx-auto mb-4 text-purple-400" />
                  <p className="font-bold">¡Hola! ¿En qué puedo ayudarte?</p>
                  <p className="text-sm mt-2">Pregúntame sobre HRMind AI</p>
                </div>
              )}
              
              {chatMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.type === 'user' 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                      : 'bg-white/10 text-gray-100'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/10 p-3 rounded-2xl">
                    <div className="flex gap-1">
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleChatSubmit} className="p-4 border-t border-white/10">
              <div className="relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Escribe tu mensaje..."
                  className="w-full px-4 py-3 pr-12 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:shadow-lg transition-all"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chatbot Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          setShowChatbot(!showChatbot);
          playClickSound();
        }}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-2xl flex items-center justify-center z-40 hover:shadow-purple-500/50 transition-all"
      >
        <AnimatePresence mode="wait">
          {showChatbot ? (
            <motion.div key="close" initial={{ rotate: -90 }} animate={{ rotate: 0 }} exit={{ rotate: 90 }}>
              <X className="w-7 h-7 text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90 }} animate={{ rotate: 0 }} exit={{ rotate: -90 }}>
              <MessageCircle className="w-7 h-7 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950" />
        
        {/* Animated gradient orbs */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/30 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -100, 0],
            y: [0, 100, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/30 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.4, 1],
            x: [0, 50, 0],
            y: [0, -100, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 right-1/3 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px]"
        />

        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>
    </div>
  );
}