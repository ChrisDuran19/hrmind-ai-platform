import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Award,
  TrendingUp,
  Target,
  CheckCircle,
  Clock,
  Activity,
  BarChart3,
  Users,
  Star,
  Edit,
  Share2,
  Download,
  Upload,
  Camera,
  Plus,
  X,
  ExternalLink,
  Github,
  Linkedin,
  Twitter,
  Globe,
  MessageSquare,
  Heart,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

// Mock API function
const fetchUserProfile = async () => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return {
    id: 1,
    name: 'Ana María García',
    role: 'Gerente de Recursos Humanos',
    department: 'Recursos Humanos',
    email: 'ana.garcia@company.com',
    phone: '+57 300 123 4567',
    location: 'Bogotá, Colombia',
    joinDate: '2020-03-15',
    birthDate: '1990-05-20',
    avatar: 'https://i.pravatar.cc/300?img=1',
    cover: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1200',
    bio: 'Apasionada por el desarrollo del talento humano y la creación de culturas organizacionales positivas. Más de 8 años de experiencia liderando equipos de RRHH en empresas tecnológicas.',
    website: 'https://anagarcia.com',
    social: {
      linkedin: 'anagarcia',
      twitter: 'anagarcia',
      github: 'anagarcia',
    },
    stats: {
      projectsCompleted: 45,
      teamMembers: 12,
      performance: 95,
      tasksCompleted: 234,
      hoursWorked: 1850,
      achievements: 18,
    },
    skills: [
      { name: 'Liderazgo', level: 95 },
      { name: 'Gestión de Talento', level: 92 },
      { name: 'Análisis de Datos', level: 88 },
      { name: 'Comunicación', level: 96 },
      { name: 'Coaching', level: 90 },
      { name: 'Resolución de Conflictos', level: 87 },
    ],
    recentActivity: [
      { id: 1, type: 'completed', title: 'Completó el reporte Q4', time: 'Hace 2 horas', icon: CheckCircle },
      { id: 2, type: 'meeting', title: 'Reunión con el equipo de Tech', time: 'Hace 5 horas', icon: Users },
      { id: 3, type: 'achievement', title: 'Alcanzó 100% en satisfacción', time: 'Hace 1 día', icon: Award },
      { id: 4, type: 'update', title: 'Actualizó perfil de empleado', time: 'Hace 2 días', icon: Activity },
    ],
    achievements: [
      { id: 1, title: 'Top Performer 2024', date: 'Enero 2025', icon: Trophy, color: 'yellow' },
      { id: 2, title: 'Líder del Mes', date: 'Diciembre 2024', icon: Star, color: 'blue' },
      { id: 3, title: '100 Proyectos', date: 'Noviembre 2024', icon: Target, color: 'purple' },
      { id: 4, title: 'Mentor Destacado', date: 'Octubre 2024', icon: Heart, color: 'red' },
    ],
    certifications: [
      { name: 'SHRM-CP Certification', issuer: 'SHRM', year: '2023', verified: true },
      { name: 'Agile HR Leadership', issuer: 'Scrum Alliance', year: '2022', verified: true },
      { name: 'Data Analytics for HR', issuer: 'Coursera', year: '2022', verified: false },
    ],
  };
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditMode, setIsEditMode] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: fetchUserProfile,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-purple-500 animate-spin" style={{ animationDirection: 'reverse' }}></div>
          </div>
          <p className="text-gray-600 font-medium">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  const Trophy = Award; // Alias para el componente

  const tabs = [
    { id: 'overview', label: 'General', icon: User },
    { id: 'activity', label: 'Actividad', icon: Activity },
    { id: 'achievements', label: 'Logros', icon: Award },
    { id: 'skills', label: 'Habilidades', icon: Target },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 pb-12">
      {/* Cover Image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-80 overflow-hidden"
      >
        <img
          src={profile.cover}
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-50"></div>
        
        {/* Edit Cover Button */}
        <button className="absolute top-6 right-6 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-xl font-semibold text-gray-700 hover:bg-white transition-all shadow-lg flex items-center gap-2">
          <Camera className="w-4 h-4" />
          Cambiar portada
        </button>
      </motion.div>

      <div className="max-w-7xl mx-auto px-6 -mt-32 relative z-10">
        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar Section */}
            <div className="relative group">
              <div className="w-40 h-40 rounded-3xl overflow-hidden shadow-xl border-4 border-white">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <button className="absolute inset-0 bg-black/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-8 h-8 text-white" />
              </button>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full border-4 border-white flex items-center justify-center shadow-lg">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                    {profile.name}
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-semibold">
                      Verificado
                    </span>
                  </h1>
                  <p className="text-xl text-blue-600 font-semibold mb-3">{profile.role}</p>
                  
                  <div className="flex flex-wrap gap-4 text-gray-600">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{profile.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Se unió en {new Date(profile.joinDate).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowShareModal(true)}
                    className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <Share2 className="w-5 h-5 text-gray-700" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toast.success('Descargando CV...')}
                    className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <Download className="w-5 h-5 text-gray-700" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditMode(!isEditMode)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <Edit className="w-5 h-5" />
                    Editar Perfil
                  </motion.button>
                </div>
              </div>

              {/* Bio */}
              <p className="text-gray-600 leading-relaxed mb-6">{profile.bio}</p>

              {/* Contact & Social */}
              <div className="flex flex-wrap gap-4">
                <a href={`mailto:${profile.email}`} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors">
                  <Mail className="w-4 h-4" />
                  <span className="font-medium">Email</span>
                </a>
                <a href={`tel:${profile.phone}`} className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors">
                  <Phone className="w-4 h-4" />
                  <span className="font-medium">Llamar</span>
                </a>
                {profile.social.linkedin && (
                  <a href={`https://linkedin.com/in/${profile.social.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {profile.social.twitter && (
                  <a href={`https://twitter.com/${profile.social.twitter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
                    <Twitter className="w-4 h-4" />
                  </a>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6"
        >
          {[
            { label: 'Proyectos', value: profile.stats.projectsCompleted, icon: Briefcase, color: 'blue' },
            { label: 'Equipo', value: profile.stats.teamMembers, icon: Users, color: 'purple' },
            { label: 'Performance', value: `${profile.stats.performance}%`, icon: TrendingUp, color: 'green' },
            { label: 'Tareas', value: profile.stats.tasksCompleted, icon: CheckCircle, color: 'orange' },
            { label: 'Horas', value: profile.stats.hoursWorked, icon: Clock, color: 'pink' },
            { label: 'Logros', value: profile.stats.achievements, icon: Award, color: 'yellow' },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -4, scale: 1.05 }}
              className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-2xl transition-all"
            >
              <div className={`w-12 h-12 bg-${stat.color}-100 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-2 mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* About */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <User className="w-6 h-6 text-blue-600" />
                    Acerca de
                  </h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Nombre Completo</label>
                        <p className="text-gray-900 font-medium">{profile.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Rol</label>
                        <p className="text-gray-900 font-medium">{profile.role}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Departamento</label>
                        <p className="text-gray-900 font-medium">{profile.department}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Ubicación</label>
                        <p className="text-gray-900 font-medium">{profile.location}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Fecha de Nacimiento</label>
                        <p className="text-gray-900 font-medium">{new Date(profile.birthDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-600 mb-1 block">Fecha de Ingreso</label>
                        <p className="text-gray-900 font-medium">{new Date(profile.joinDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <Activity className="w-6 h-6 text-blue-600" />
                    Actividad Reciente
                  </h2>
                  <div className="space-y-4">
                    {profile.recentActivity.map((activity, idx) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <activity.icon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{activity.title}</p>
                          <p className="text-sm text-gray-600">{activity.time}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Performance Chart */}
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg p-8 text-white">
                  <h3 className="text-xl font-bold mb-2">Performance Global</h3>
                  <div className="flex items-end gap-2 mb-4">
                    <span className="text-5xl font-bold">{profile.stats.performance}</span>
                    <span className="text-2xl mb-2">%</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden mb-4">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${profile.stats.performance}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-white rounded-full"
                    />
                  </div>
                  <p className="text-white/80">Top 5% en la empresa</p>
                </div>

                {/* Certifications */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600" />
                    Certificaciones
                  </h2>
                  <div className="space-y-4">
                    {profile.certifications.map((cert, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="border-l-4 border-blue-500 pl-4 py-2"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                              {cert.name}
                              {cert.verified && (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              )}
                            </h4>
                            <p className="text-sm text-gray-600">{cert.issuer}</p>
                          </div>
                          <span className="text-xs font-semibold text-gray-500">{cert.year}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Acciones Rápidas</h3>
                  <div className="space-y-2">
                    {[
                      { label: 'Enviar Mensaje', icon: MessageSquare, color: 'blue' },
                      { label: 'Ver Calendario', icon: Calendar, color: 'purple' },
                      { label: 'Exportar CV', icon: Download, color: 'green' },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={() => toast.info(action.label)}
                        className={`w-full flex items-center gap-3 px-4 py-3 bg-${action.color}-50 text-${action.color}-700 rounded-xl hover:bg-${action.color}-100 transition-colors font-medium`}
                      >
                        <action.icon className="w-5 h-5" />
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Línea de Tiempo de Actividad</h2>
              <div className="space-y-6">
                {profile.recentActivity.map((activity, idx) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                        <activity.icon className="w-6 h-6 text-white" />
                      </div>
                      {idx < profile.recentActivity.length - 1 && (
                        <div className="w-0.5 h-full bg-gradient-to-b from-blue-500 to-purple-600 my-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <div className="bg-gray-50 rounded-xl p-6">
                        <h3 className="font-bold text-gray-900 mb-1">{activity.title}</h3>
                        <p className="text-sm text-gray-600">{activity.time}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {profile.achievements.map((achievement, idx) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-2xl transition-all"
                >
                  <div className={`w-20 h-20 bg-gradient-to-br from-${achievement.color}-400 to-${achievement.color}-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl`}>
                    <achievement.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{achievement.title}</h3>
                  <p className="text-sm text-gray-600">{achievement.date}</p>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Habilidades y Competencias</h2>
              <div className="space-y-6">
                {profile.skills.map((skill, idx) => (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-semibold text-gray-900">{skill.name}</span>
                      <span className="font-bold text-blue-600">{skill.level}%</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.level}%` }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-gray-200">
                <button
                  onClick={() => toast.info('Próximamente: Agregar nueva habilidad')}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Agregar Nueva Habilidad
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Compartir Perfil</h2>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                {[
                  { name: 'LinkedIn', icon: Linkedin, color: 'blue', bg: 'bg-blue-50', text: 'text-blue-600' },
                  { name: 'Twitter', icon: Twitter, color: 'sky', bg: 'bg-sky-50', text: 'text-sky-600' },
                  { name: 'Email', icon: Mail, color: 'gray', bg: 'bg-gray-50', text: 'text-gray-600' },
                  { name: 'Copiar enlace', icon: ExternalLink, color: 'purple', bg: 'bg-purple-50', text: 'text-purple-600' },
                ].map((option) => (
                  <button
                    key={option.name}
                    onClick={() => {
                      toast.success(`Compartido en ${option.name}`);
                      setShowShareModal(false);
                    }}
                    className={`w-full flex items-center gap-4 p-4 ${option.bg} ${option.text} rounded-xl hover:scale-105 transition-all font-semibold`}
                  >
                    <option.icon className="w-6 h-6" />
                    <span>{option.name}</span>
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Enlace del perfil</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={`https://hrmind.ai/profile/${profile.id}`}
                    readOnly
                    className="flex-1 px-4 py-2 bg-gray-100 rounded-xl text-gray-700 text-sm"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://hrmind.ai/profile/${profile.id}`);
                      toast.success('Enlace copiado');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Copiar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => toast.info('Chat próximamente')}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white hover:shadow-purple-500/50 transition-shadow z-40"
      >
        <MessageSquare className="w-7 h-7" />
      </motion.button>
    </div>
  );
};

export default Profile;