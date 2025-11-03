import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Brain, 
  Scale, 
  Calendar, 
  Clock, 
  Star, 
  Award, 
  Video, 
  MessageSquare, 
  Check,
  X,
  ChevronRight,
  Sparkles,
  Shield,
  Crown,
  TrendingUp,
  Users,
  Heart,
  BookOpen,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  Filter,
  Search,
  Zap,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function Consultations() {
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [bookingDetails, setBookingDetails] = useState(null);
  // Form data
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [consultationNotes, setConsultationNotes] = useState('');
  // Chatbot state
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatProfessional, setChatProfessional] = useState(null);

  // Cargar profesionales reales desde la API con React Query
  const { 
    data: professionals = [], 
    isLoading: loading, 
    error 
  } = useQuery({
    queryKey: ['professionals-active'],
    queryFn: async () => {
    try {
      const response = await fetch('/api/professionals?status=APPROVED&isActive=true');
      if (!response.ok) throw new Error('Error cargando profesionales');
      const result = await response.json();
      return result.data; // Retorna solo el array de datos
    } catch (err) {
      console.error('Error:', err);
      return [];
    }
  },
    staleTime: 30 * 1000, // 30 segundos de caché
    refetchOnWindowFocus: true,
  });

  // Filtrar y ordenar profesionales - CON VALIDACIÓN
  const filteredProfessionals = (Array.isArray(professionals) ? professionals : [])
    .filter(p => {
      const matchesType = selectedType === 'ALL' || p.type === selectedType;
      const matchesSearch = searchTerm === '' || 
        p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.specialty.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesSearch && p.isActive && p.status === 'APPROVED';
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'experience') return b.experience - a.experience;
      return 0;
    });

  // Generar horarios disponibles
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 18) slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Generar link de reunión según plataforma
  const generateMeetingLink = (platform, consultationId) => {
    const baseUrls = {
      meet: 'https://meet.google.com/',
      zoom: 'https://zoom.us/j/',
      teams: 'https://teams.microsoft.com/l/meetup-join/'
    };
    const randomId = Math.random().toString(36).substring(2, 15);
    return `${baseUrls[platform]}${consultationId || randomId}`;
  };

  // Función para reservar consulta
  const handleBooking = async () => {
    if (!selectedProfessional || !selectedDate || !selectedTime || !selectedPlatform) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }
    if (!clientName || !clientEmail) {
      alert('Por favor ingresa tu nombre y correo electrónico');
      return;
    }
    setBookingLoading(true);
    try {
      const meetingLink = generateMeetingLink(selectedPlatform);
      const consultationData = {
        professionalId: selectedProfessional.id,
        clientName,
        clientEmail,
        clientPhone,
        date: selectedDate,
        time: selectedTime,
        platform: selectedPlatform,
        meetingLink,
        price: selectedProfessional.price,
        notes: consultationNotes,
        professionalEmail: selectedProfessional.email,
        professionalName: `${selectedProfessional.firstName} ${selectedProfessional.lastName}`
      };
      // Llamada a la API para crear la consulta
      const response = await fetch('/api/consultations/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consultationData)
      });
      if (!response.ok) throw new Error('Error al crear la consulta');
      const result = await response.json();
      setBookingDetails({
        ...consultationData,
        id: result.id
      });
      // Cerrar modal de reserva y mostrar modal de éxito
      setShowBookingModal(false);
      setShowSuccessModal(true);
      // Limpiar formulario
      setTimeout(() => {
        resetBookingForm();
      }, 500);
    } catch (error) {
      console.error('Error al reservar consulta:', error);
      alert('Hubo un error al procesar tu reserva. Por favor intenta de nuevo.');
    } finally {
      setBookingLoading(false);
    }
  };

  const resetBookingForm = () => {
    setSelectedProfessional(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setSelectedPlatform('');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setConsultationNotes('');
  };

  const platformOptions = [
    { value: 'meet', label: 'Google Meet', icon: '🎥', color: 'bg-green-500' },
    { value: 'zoom', label: 'Zoom', icon: '📹', color: 'bg-blue-500' },
    { value: 'teams', label: 'Microsoft Teams', icon: '💼', color: 'bg-purple-500' }
  ];

  // Función para abrir chatbot con profesional específico
  const openChatbot = (professional) => {
    setChatProfessional(professional);
    setShowChatbot(true);
    // Mensaje de bienvenida personalizado
    const welcomeMessage = {
      id: Date.now(),
      text: `¡Hola! Soy el asistente virtual de ${professional.firstName} ${professional.lastName}, ${professional.specialty}. ¿En qué puedo ayudarte hoy?`,
      sender: 'bot',
      timestamp: new Date()
    };
    setChatMessages([welcomeMessage]);
  };

  // Función para enviar mensaje al chatbot
  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMessage = {
      id: Date.now(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);
    try {
      // Llamada a la API del chatbot con IA
      const response = await fetch('/api/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatInput,
          professionalId: chatProfessional.id,
          professionalType: chatProfessional.type,
          specialty: chatProfessional.specialty,
          context: {
            experience: chatProfessional.experience,
            specialties: chatProfessional.specialties,
            certifications: chatProfessional.certifications
          }
        })
      });
      if (!response.ok) throw new Error('Error en la respuesta del chatbot');
      const data = await response.json();
      const botMessage = {
        id: Date.now() + 1,
        text: data.response,
        sender: 'bot',
        timestamp: new Date(),
        suggestions: data.suggestions || []
      };
      setChatMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      // Respuesta de fallback con IA simulada
      const fallbackResponse = generateFallbackResponse(chatInput, chatProfessional);
      const botMessage = {
        id: Date.now() + 1,
        text: fallbackResponse,
        sender: 'bot',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  // Generar respuesta de fallback inteligente
  const generateFallbackResponse = (message, professional) => {
    const lowerMessage = message.toLowerCase();
    // Respuestas para psicólogos
    if (professional.type === 'PSYCHOLOGY') {
      if (lowerMessage.includes('burnout') || lowerMessage.includes('agotamiento')) {
        return `Como especialista en ${professional.specialty}, puedo ayudarte con el manejo del burnout. Este síndrome incluye agotamiento emocional, despersonalización y baja realización personal. ¿Te gustaría agendar una consulta para evaluar tu situación específica?`;
      }
      if (lowerMessage.includes('estrés') || lowerMessage.includes('ansiedad')) {
        return `El manejo del estrés laboral es una de mis especialidades. Trabajo con técnicas de terapia cognitivo-conductual y mindfulness. ¿Quieres que hablemos sobre estrategias específicas para tu caso?`;
      }
      if (lowerMessage.includes('clima laboral') || lowerMessage.includes('equipo')) {
        return `El clima organizacional es fundamental para el bienestar. Puedo ayudarte a evaluar y mejorar las dinámicas de tu equipo. ¿Te interesa una evaluación del clima laboral?`;
      }
      if (lowerMessage.includes('precio') || lowerMessage.includes('costo') || lowerMessage.includes('tarifa')) {
        return `Mi tarifa por sesión es de ${professional.price.toLocaleString('es-CO')} COP. La primera sesión incluye evaluación completa y plan de trabajo personalizado. ¿Te gustaría reservar una cita?`;
      }
      return `Con ${professional.experience} años de experiencia en ${professional.specialty}, puedo ayudarte con temas de ${professional.specialties.join(', ')}. ¿Sobre qué aspecto específico te gustaría hablar?`;
    }
    // Respuestas para abogados
    if (professional.type === 'LAW') {
      if (lowerMessage.includes('contrato') || lowerMessage.includes('contratos')) {
        return `Como experto en derecho laboral, puedo asesorarte en la elaboración y revisión de contratos de trabajo. Manejo contratos a término fijo, indefinido, por obra y prestación de servicios. ¿Qué tipo de contrato necesitas revisar?`;
      }
      if (lowerMessage.includes('despido') || lowerMessage.includes('terminación')) {
        return `El proceso de terminación laboral debe seguir protocolos legales estrictos. Puedo asesorarte sobre justas causas, indemnizaciones y procedimientos correctos. ¿Necesitas asesoría sobre un caso específico?`;
      }
      if (lowerMessage.includes('nómina') || lowerMessage.includes('salario') || lowerMessage.includes('prestaciones')) {
        return `La gestión de nómina incluye salarios, prestaciones sociales, aportes parafiscales y liquidaciones. Puedo ayudarte a asegurar el cumplimiento legal. ¿Tienes dudas sobre algún componente específico?`;
      }
      if (lowerMessage.includes('seguridad social') || lowerMessage.includes('pensión')) {
        return `Los aportes a seguridad social son obligatorios y tienen requisitos específicos. Puedo asesorarte sobre salud, pensión y riesgos laborales. ¿Qué aspecto necesitas aclarar?`;
      }
      if (lowerMessage.includes('precio') || lowerMessage.includes('costo') || lowerMessage.includes('honorarios')) {
        return `Mis honorarios por consulta son de ${professional.price.toLocaleString('es-CO')} COP. Incluye análisis del caso y recomendaciones legales. ¿Deseas agendar una asesoría?`;
      }
      return `Con ${professional.experience} años en derecho laboral, me especializo en ${professional.specialties.join(', ')}. ¿En qué aspecto legal necesitas asesoría?`;
    }
    return `Gracias por tu mensaje. Como ${professional.specialty} con experiencia en ${professional.specialties.slice(0, 2).join(' y ')}, estoy aquí para ayudarte. ¿Podrías darme más detalles sobre tu consulta?`;
  };

  // Manejar sugerencias rápidas
  const handleSuggestion = (suggestion) => {
    setChatInput(suggestion);
  };

  // Cerrar chatbot
  const closeChatbot = () => {
    setShowChatbot(false);
    setChatMessages([]);
    setChatProfessional(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
        }
        .animate-slide-in-up {
          animation: slideInUp 0.6s ease-out forwards;
        }
        .animate-slide-in-right {
          animation: slideInRight 0.6s ease-out forwards;
        }
        .animate-pulse-slow {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .animate-bounce-slow {
          animation: bounce 2s ease-in-out infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
        .animate-rotate {
          animation: rotate 20s linear infinite;
        }
        .animate-scale-in {
          animation: scaleIn 0.4s ease-out forwards;
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }
        .professional-card {
          background: white;
          border-radius: 24px;
          padding: 28px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .professional-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #8B5CF6, #EC4899);
          transform: scaleX(0);
          transition: transform 0.4s ease;
        }
        .professional-card:hover::before {
          transform: scaleX(1);
        }
        .professional-card:hover {
          transform: translateY(-12px) scale(1.02);
          box-shadow: 0 25px 70px rgba(139, 92, 246, 0.25);
        }
        .glass-effect {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        .gradient-text {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .gradient-psychology {
          background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .gradient-law {
          background: linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        .btn::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        .btn:hover::before {
          width: 300px;
          height: 300px;
        }
        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
        }
        .btn-psychology {
          background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
        }
        .btn-psychology:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.6);
        }
        .btn-law {
          background: linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
        }
        .btn-law:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(6, 182, 212, 0.6);
        }
        .btn-outline {
          background: white;
          color: #4B5563;
          border: 2px solid #E5E7EB;
        }
        .btn-outline:hover {
          background: #F9FAFB;
          border-color: #9CA3AF;
          transform: translateY(-2px);
        }
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          z-index: 50;
          animation: fadeIn 0.3s ease-out;
        }
        .modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          border-radius: 24px;
          max-width: 800px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          z-index: 51;
          animation: scaleIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.25);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #F3F4F6;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          border-radius: 10px;
        }
        .status-online {
          width: 14px;
          height: 14px;
          background: #10B981;
          border: 3px solid white;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        .badge-premium {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: linear-gradient(135deg, #FBBF24, #F59E0B);
          color: white;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
          animation: float 3s ease-in-out infinite;
        }
        .input-field {
          width: 100%;
          padding: 14px 18px;
          border: 2px solid #E5E7EB;
          border-radius: 12px;
          font-size: 15px;
          transition: all 0.3s ease;
          background: white;
        }
        .input-field:focus {
          outline: none;
          border-color: #8B5CF6;
          box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
          transform: translateY(-2px);
        }
        .time-slot {
          padding: 12px 16px;
          border: 2px solid #E5E7EB;
          border-radius: 10px;
          background: white;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
          text-align: center;
        }
        .time-slot:hover:not(.unavailable) {
          border-color: #8B5CF6;
          background: #F5F3FF;
          transform: translateY(-2px);
        }
        .time-slot.selected {
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
        }
        .time-slot.unavailable {
          background: #F3F4F6;
          color: #9CA3AF;
          cursor: not-allowed;
          opacity: 0.5;
        }
        .calendar-day {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 12px 8px;
          border: 2px solid #E5E7EB;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: white;
          min-width: 70px;
        }
        .calendar-day:hover:not(.unavailable) {
          border-color: #8B5CF6;
          background: #F5F3FF;
          transform: translateY(-4px);
          box-shadow: 0 6px 20px rgba(139, 92, 246, 0.2);
        }
        .calendar-day.selected {
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          border-color: transparent;
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
        }
        .platform-option {
          padding: 16px;
          border: 2px solid #E5E7EB;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: white;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .platform-option:hover {
          border-color: #8B5CF6;
          background: #F5F3FF;
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.2);
        }
        .platform-option.selected {
          border-color: #8B5CF6;
          background: linear-gradient(135deg, #F5F3FF, #FDF4FF);
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
        }
        .hero-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
          border-radius: 32px;
          padding: 60px 40px;
          position: relative;
          overflow: hidden;
        }
        .hero-gradient::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          animation: rotate 30s linear infinite;
        }
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #E5E7EB;
          border-top-color: #8B5CF6;
          border-radius: 50%;
          animation: rotate 1s linear infinite;
        }
        .success-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #10B981, #059669);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          animation: scaleIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .stat-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          transition: all 0.4s ease;
        }
        .stat-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }
        /* Chatbot Styles */
        .chatbot-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 380px;
          max-width: calc(100vw - 48px);
          height: 600px;
          max-height: calc(100vh - 100px);
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          animation: scaleIn 0.3s ease-out;
          overflow: hidden;
        }
        .chatbot-header {
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 20px 20px 0 0;
        }
        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          background: #F9FAFB;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .chat-message {
          display: flex;
          gap: 10px;
          animation: slideInUp 0.3s ease-out;
        }
        .chat-message.user {
          flex-direction: row-reverse;
        }
        .chat-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          font-weight: bold;
        }
        .chat-message.user .chat-avatar {
          background: linear-gradient(135deg, #06B6D4, #3B82F6);
        }
        .chat-bubble {
          max-width: 75%;
          padding: 12px 16px;
          border-radius: 16px;
          word-wrap: break-word;
        }
        .chat-message.bot .chat-bubble {
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 16px 16px 16px 4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }
        .chat-message.user .chat-bubble {
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          border-radius: 16px 16px 4px 16px;
          text-align: right;
        }
        .chat-suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }
        .chat-suggestion-btn {
          padding: 6px 12px;
          background: white;
          border: 2px solid #E5E7EB;
          border-radius: 20px;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .chat-suggestion-btn:hover {
          border-color: #8B5CF6;
          background: #F5F3FF;
          transform: translateY(-2px);
        }
        .chatbot-input-container {
          padding: 16px 20px;
          background: white;
          border-top: 1px solid #E5E7EB;
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .chatbot-input {
          flex: 1;
          padding: 12px 16px;
          border: 2px solid #E5E7EB;
          border-radius: 24px;
          font-size: 14px;
          outline: none;
          transition: all 0.3s ease;
        }
        .chatbot-input:focus {
          border-color: #8B5CF6;
          box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
        }
        .chatbot-send-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }
        .chatbot-send-btn:hover:not(:disabled) {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
        }
        .chatbot-send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .chatbot-fab {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #8B5CF6, #EC4899);
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(139, 92, 246, 0.4);
          z-index: 999;
          transition: all 0.3s ease;
          animation: float 3s ease-in-out infinite;
        }
        .chatbot-fab:hover {
          transform: scale(1.1);
          box-shadow: 0 12px 32px rgba(139, 92, 246, 0.6);
        }
        .chat-typing {
          display: flex;
          gap: 4px;
          padding: 12px;
        }
        .chat-typing span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #8B5CF6;
          animation: typing 1.4s infinite;
        }
        .chat-typing span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .chat-typing span:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.5;
          }
          30% {
            transform: translateY(-10px);
            opacity: 1;
          }
        }
        @media (max-width: 640px) {
          .chatbot-container {
            width: calc(100vw - 32px);
            height: calc(100vh - 120px);
            bottom: 16px;
            right: 16px;
          }
          .chatbot-fab {
            bottom: 16px;
            right: 16px;
          }
        }
      `}</style>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="hero-gradient animate-fade-in">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <Crown className="w-12 h-12 text-white animate-bounce-slow" />
              <span className="badge-premium">
                <Sparkles className="w-4 h-4" />
                Premium Service
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-white mb-4 drop-shadow-lg">
              Consultoría Profesional
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mb-8">
              Accede a asesoría especializada en psicología organizacional y derecho laboral. 
              Profesionales certificados disponibles para tu empresa.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="glass-effect px-6 py-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-gray-800">100% Confidencial</span>
                </div>
              </div>
              <div className="glass-effect px-6 py-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-gray-800">Profesionales Certificados</span>
                </div>
              </div>
              <div className="glass-effect px-6 py-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-gray-800">Sesiones Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: Users, label: "Profesionales", value: professionals.length || "0+", color: "blue", delay: "delay-100" },
            { icon: Star, label: "Satisfacción", value: professionals.length > 0 ? `${(professionals.reduce((acc, p) => acc + (p.satisfaction || 0), 0) / professionals.length).toFixed(0)}%` : "0%", color: "yellow", delay: "delay-200" },
            { icon: Calendar, label: "Sesiones/mes", value: professionals.reduce((acc, p) => acc + (p.totalSessions || 0), 0) || "0+", color: "green", delay: "delay-300" },
            { icon: TrendingUp, label: "Casos Resueltos", value: professionals.reduce((acc, p) => acc + (p.totalSessions || 0), 0) || "0+", color: "purple", delay: "delay-400" }
          ].map((stat, index) => (
            <div key={index} className={`stat-card animate-fade-in ${stat.delay}`}>
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl bg-gradient-to-br from-${stat.color}-400 to-${stat.color}-600 animate-float`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-3xl font-black gradient-text">{stat.value}</p>
                  <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="card animate-slide-in-up">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nombre o especialidad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12"
              />
            </div>
            {/* Sort */}
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field pl-12 pr-10 appearance-none cursor-pointer"
              >
                <option value="rating">Mayor Calificación</option>
                <option value="price-low">Menor Precio</option>
                <option value="price-high">Mayor Precio</option>
                <option value="experience">Mayor Experiencia</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-wrap gap-4 justify-center">
          {[
            { value: 'ALL', label: 'Todos los Profesionales', icon: Users },
            { value: 'PSYCHOLOGY', label: 'Psicología', icon: Brain },
            { value: 'LAW', label: 'Derecho', icon: Scale }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setSelectedType(tab.value)}
              className={`btn ${
                selectedType === tab.value 
                  ? tab.value === 'PSYCHOLOGY' ? 'btn-psychology' : tab.value === 'LAW' ? 'btn-law' : 'btn-primary'
                  : 'btn-outline'
              } animate-slide-in-up`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-20">
          <div className="loading-spinner"></div>
        </div>
      )}

      {/* Professionals Grid */}
      {!loading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          {filteredProfessionals.length === 0 ? (
            <div className="text-center py-20">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600">No se encontraron profesionales</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProfessionals.map((professional, index) => (
                <div 
                  key={professional.id} 
                  className={`professional-card animate-slide-in-up delay-${Math.min(index * 100, 400)}`}
                >
                  {/* Premium Badge */}
                  {professional.rating >= 4.9 && (
                    <div className="absolute top-4 right-4 z-10">
                      <div className="badge-premium">
                        <Crown className="w-4 h-4" />
                        Top Rated
                      </div>
                    </div>
                  )}
                  {/* Avatar & Basic Info */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-purple-100">
                        <img 
                          src={professional.avatar || `https://i.pravatar.cc/150?img=${(professional.id || 1) % 70}`} 
                          alt={`${professional.firstName} ${professional.lastName}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="status-online absolute bottom-0 right-0"></div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {professional.firstName} {professional.lastName}
                      </h3>
                      <p className={`text-sm font-semibold mb-2 ${
                        professional.type === 'PSYCHOLOGY' 
                          ? 'gradient-psychology' 
                          : 'gradient-law'
                      }`}>
                        {professional.specialty}
                      </p>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-bold text-gray-900">{professional.rating || 0}</span>
                          <span className="text-xs text-gray-500">({professional.reviewCount || 0})</span>
                        </div>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-600 font-medium">
                          {professional.experience} años
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {professional.description || 'Sin descripción disponible.'}
                  </p>
                  {/* Specialties */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(professional.specialties || []).slice(0, 3).map((spec, idx) => (
                      <span 
                        key={idx} 
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          professional.type === 'PSYCHOLOGY' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-cyan-100 text-cyan-700'
                        }`}
                      >
                        {spec}
                      </span>
                    ))}
                    {(professional.specialties || []).length > 3 && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                        +{(professional.specialties || []).length - 3}
                      </span>
                    )}
                  </div>
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gradient-to-br from-gray-50 to-purple-50 rounded-xl">
                    <div className="text-center">
                      <p className="text-2xl font-bold gradient-text">{professional.totalSessions || 0}</p>
                      <p className="text-xs text-gray-600">Sesiones</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold gradient-text">{professional.satisfaction || 0}%</p>
                      <p className="text-xs text-gray-600">Satisfacción</p>
                    </div>
                  </div>
                  {/* Languages & Contact */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <MessageSquare className="w-4 h-4 text-gray-400" />
                      <span>{(professional.languages || []).join(', ') || 'Español'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{professional.email || 'No disponible'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{professional.phone || 'No disponible'}</span>
                    </div>
                  </div>
                  {/* Price & Booking */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-2xl font-black gradient-text">
                        ${professional.price?.toLocaleString('es-CO') || '0'}
                      </p>
                      <p className="text-xs text-gray-500">por sesión</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedProfessional(professional);
                        setShowBookingModal(true);
                      }}
                      className={`btn ${
                        professional.type === 'PSYCHOLOGY' ? 'btn-psychology' : 'btn-law'
                      }`}
                    >
                      Reservar
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openChatbot(professional)}
                      className="btn btn-outline"
                      title="Chat con el asistente"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chatbot Component */}
      {showChatbot && chatProfessional && (
        <div className="chatbot-container">
          {/* Chatbot Header */}
          <div className="chatbot-header">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white">
                <img 
                  src={chatProfessional.avatar || `https://i.pravatar.cc/150?img=${(chatProfessional.id || 1) % 70}`} 
                  alt={`${chatProfessional.firstName} ${chatProfessional.lastName}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-bold text-sm">
                  Asistente de {chatProfessional.firstName}
                </h3>
                <p className="text-xs opacity-90">{chatProfessional.specialty}</p>
              </div>
            </div>
            <button
              onClick={closeChatbot}
              className="p-2 hover:bg-white/20 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {/* Chat Messages */}
          <div className="chatbot-messages custom-scrollbar">
            {chatMessages.map((message) => (
              <div key={message.id} className={`chat-message ${message.sender}`}>
                <div className="chat-avatar">
                  {message.sender === 'bot' ? '🤖' : '👤'}
                </div>
                <div>
                  <div className="chat-bubble">
                    <p className="text-sm">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString('es-CO', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="chat-suggestions">
                      {message.suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestion(suggestion)}
                          className="chat-suggestion-btn"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {/* Typing Indicator */}
            {chatLoading && (
              <div className="chat-message bot">
                <div className="chat-avatar">🤖</div>
                <div className="chat-bubble">
                  <div className="chat-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Chat Input */}
          <div className="chatbot-input-container">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
              placeholder="Escribe tu mensaje..."
              className="chatbot-input"
              disabled={chatLoading}
            />
            <button
              onClick={sendChatMessage}
              disabled={!chatInput.trim() || chatLoading}
              className="chatbot-send-btn"
            >
              {chatLoading ? (
                <div className="loading-spinner !w-5 !h-5 !border-2"></div>
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Chatbot FAB (Floating Action Button) */}
      {!showChatbot && professionals.length > 0 && (
        <button
          onClick={() => openChatbot(professionals[0])}
          className="chatbot-fab"
          title="Chat con asistente virtual"
        >
          <MessageSquare className="w-7 h-7" />
        </button>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedProfessional && (
        <>
          <div 
            className="modal-backdrop"
            onClick={() => !bookingLoading && setShowBookingModal(false)}
          ></div>
          <div className="modal custom-scrollbar">
            {/* Modal Header */}
            <div className={`p-6 rounded-t-2xl ${
              selectedProfessional.type === 'PSYCHOLOGY' 
                ? 'bg-gradient-to-r from-purple-600 to-pink-600' 
                : 'bg-gradient-to-r from-cyan-600 to-blue-600'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-white">
                    <img 
                      src={selectedProfessional.avatar || `https://i.pravatar.cc/150?img=${(selectedProfessional.id || 1) % 70}`} 
                      alt={`${selectedProfessional.firstName} ${selectedProfessional.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-1">
                      {selectedProfessional.firstName} {selectedProfessional.lastName}
                    </h2>
                    <p className="text-white/90 text-sm mb-2">
                      {selectedProfessional.specialty}
                    </p>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                      <span className="text-white font-semibold text-sm">
                        {selectedProfessional.rating || 0} ({selectedProfessional.reviewCount || 0} reseñas)
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => !bookingLoading && setShowBookingModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all"
                  disabled={bookingLoading}
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>
            {/* Modal Body */}
            <div className="p-6">
              {/* Professional Details */}
              <div className="mb-6 animate-slide-in-up">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Sobre el Profesional
                </h3>
                <p className="text-gray-600 mb-4">
                  {selectedProfessional.description || 'Sin descripción disponible.'}
                </p>
                {/* Certifications */}
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-2">Certificaciones:</h4>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProfessional.certifications || []).map((cert, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-xs font-semibold">
                        <Award className="w-3 h-3" />
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
                {/* All Specialties */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 mb-2">Especialidades:</h4>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProfessional.specialties || []).map((spec, idx) => (
                      <span key={idx} className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedProfessional.type === 'PSYCHOLOGY' 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'bg-cyan-100 text-cyan-700'
                      }`}>
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent mb-6"></div>
              {/* Client Information Form */}
              <div className="mb-6 animate-slide-in-up delay-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Información del Cliente
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Juan Pérez"
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="juan.perez@empresa.com"
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Teléfono (Opcional)
                    </label>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+57 300 123 4567"
                      className="input-field"
                    />
                  </div>
                </div>
              </div>
              {/* Date Selection */}
              <div className="mb-6 animate-slide-in-up delay-200">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Selecciona una Fecha *
                </h3>
                <div className="flex gap-3 overflow-x-auto pb-4">
                  {[...Array(14)].map((_, index) => {
                    const date = new Date();
                    date.setDate(date.getDate() + index);
                    const dateStr = date.toISOString().split('T')[0];
                    const isSelected = selectedDate === dateStr;
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(dateStr)}
                        className={`calendar-day ${isSelected ? 'selected' : ''}`}
                      >
                        <div className="text-lg font-bold">{date.getDate()}</div>
                        <div className="text-xs opacity-70">
                          {date.toLocaleDateString('es-CO', { weekday: 'short' }).slice(0, 3)}
                        </div>
                        <div className="text-xs opacity-60">
                          {date.toLocaleDateString('es-CO', { month: 'short' })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Time Selection */}
              {selectedDate && (
                <div className="mb-6 animate-slide-in-up">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Selecciona una Hora *
                  </h3>
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {timeSlots.map((time) => {
                      const isSelected = selectedTime === time;
                      const isUnavailable = Math.random() > 0.7;
                      return (
                        <button
                          key={time}
                          onClick={() => !isUnavailable && setSelectedTime(time)}
                          disabled={isUnavailable}
                          className={`time-slot ${
                            isSelected ? 'selected' : isUnavailable ? 'unavailable' : ''
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Platform Selection */}
              {selectedDate && selectedTime && (
                <div className="mb-6 animate-slide-in-up">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Video className="w-5 h-5" />
                    Selecciona la Plataforma *
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {platformOptions.map((platform) => (
                      <button
                        key={platform.value}
                        onClick={() => setSelectedPlatform(platform.value)}
                        className={`platform-option ${
                          selectedPlatform === platform.value ? 'selected' : ''
                        }`}
                      >
                        <div className={`w-12 h-12 ${platform.color} rounded-xl flex items-center justify-center text-2xl`}>
                          {platform.icon}
                        </div>
                        <div className="flex-1 text-left">
                          <p className="font-semibold text-gray-900">{platform.label}</p>
                          <p className="text-xs text-gray-500">Videoconferencia</p>
                        </div>
                        {selectedPlatform === platform.value && (
                          <CheckCircle className="w-6 h-6 text-purple-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {/* Notes */}
              {selectedPlatform && (
                <div className="mb-6 animate-slide-in-up">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notas Adicionales (Opcional)
                  </label>
                  <textarea
                    value={consultationNotes}
                    onChange={(e) => setConsultationNotes(e.target.value)}
                    placeholder="Describe brevemente el motivo de la consulta o temas que deseas abordar..."
                    className="input-field resize-none"
                    rows="4"
                  ></textarea>
                </div>
              )}
              {/* Summary & Confirm */}
              {selectedDate && selectedTime && selectedPlatform && clientName && clientEmail && (
                <div className="animate-slide-in-up">
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 mb-6 border-2 border-purple-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      Resumen de la Reserva
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Profesional:</span>
                        <span className="font-semibold text-gray-900 text-right">
                          {selectedProfessional.firstName} {selectedProfessional.lastName}
                        </span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Cliente:</span>
                        <span className="font-semibold text-gray-900 text-right">{clientName}</span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Email:</span>
                        <span className="font-semibold text-gray-900 text-right text-sm">{clientEmail}</span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Fecha:</span>
                        <span className="font-semibold text-gray-900 text-right">
                          {new Date(selectedDate).toLocaleDateString('es-CO', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Hora:</span>
                        <span className="font-semibold text-gray-900">{selectedTime}</span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 text-sm">Plataforma:</span>
                        <span className="font-semibold text-gray-900 flex items-center gap-2">
                          {platformOptions.find(p => p.value === selectedPlatform)?.icon}
                          {platformOptions.find(p => p.value === selectedPlatform)?.label}
                        </span>
                      </div>
                      <div className="h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent my-3"></div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900 text-lg">Total:</span>
                        <span className="text-3xl font-black gradient-text">
                          ${selectedProfessional.price?.toLocaleString('es-CO') || '0'} COP
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={() => !bookingLoading && setShowBookingModal(false)}
                      className="btn btn-outline flex-1"
                      disabled={bookingLoading}
                    >
                      <X className="w-5 h-5" />
                      Cancelar
                    </button>
                    <button
                      onClick={handleBooking}
                      disabled={bookingLoading}
                      className={`btn flex-1 ${
                        selectedProfessional.type === 'PSYCHOLOGY' 
                          ? 'btn-psychology' 
                          : 'btn-law'
                      } ${bookingLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {bookingLoading ? (
                        <>
                          <div className="loading-spinner !w-5 !h-5 !border-2"></div>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Check className="w-5 h-5" />
                          Confirmar Reserva
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Success Modal */}
      {showSuccessModal && bookingDetails && (
        <>
          <div 
            className="modal-backdrop"
            onClick={() => setShowSuccessModal(false)}
          ></div>
          <div className="modal custom-scrollbar animate-scale-in">
            <div className="p-8 text-center">
              <div className="success-icon">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-3">
                ¡Reserva Confirmada!
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                Tu consulta ha sido agendada exitosamente
              </p>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 mb-6 border-2 border-green-200 text-left">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-green-600" />
                  Hemos enviado un correo con los detalles
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-700">
                    ✉️ <strong>Correo enviado a:</strong> {bookingDetails.clientEmail}
                  </p>
                  <p className="text-gray-700">
                    ✉️ <strong>Profesional notificado:</strong> {bookingDetails.professionalEmail}
                  </p>
                  <div className="mt-4 p-4 bg-white rounded-xl">
                    <p className="text-xs text-gray-500 mb-2">Link de la reunión:</p>
                    <a 
                      href={bookingDetails.meetingLink} 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 hover:text-purple-700 font-semibold break-all underline"
                    >
                      {bookingDetails.meetingLink}
                    </a>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-purple-50 rounded-xl p-4">
                  <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">Fecha</p>
                  <p className="font-bold text-gray-900 text-sm">
                    {new Date(bookingDetails.date).toLocaleDateString('es-CO', { 
                      day: 'numeric',
                      month: 'short'
                    })}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4">
                  <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">Hora</p>
                  <p className="font-bold text-gray-900 text-sm">{bookingDetails.time}</p>
                </div>
              </div>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="btn btn-primary w-full"
              >
                <CheckCircle className="w-5 h-5" />
                Entendido
              </button>
              <p className="text-xs text-gray-500 mt-4">
                Recibirás un recordatorio 24 horas antes de la consulta
              </p>
            </div>
          </div>
        </>
      )}

      {/* Benefits Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-white/50 rounded-3xl my-12">
        <h2 className="text-4xl font-black text-center mb-4 gradient-text">
          ¿Por qué elegir nuestro servicio?
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Ofrecemos la mejor experiencia en consultoría profesional con garantía de calidad
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Shield,
              title: "Confidencialidad Garantizada",
              description: "Todas las consultas son 100% privadas y protegidas bajo acuerdos de confidencialidad estrictos.",
              color: "blue"
            },
            {
              icon: Award,
              title: "Profesionales Certificados",
              description: "Expertos con certificaciones internacionales y amplia experiencia en el sector corporativo.",
              color: "purple"
            },
            {
              icon: Video,
              title: "Consultas Online",
              description: "Accede desde cualquier lugar con sesiones por videollamada de alta calidad en múltiples plataformas.",
              color: "pink"
            },
            {
              icon: Heart,
              title: "Enfoque Humano",
              description: "Tratamiento personalizado adaptado a las necesidades específicas de tu organización.",
              color: "red"
            },
            {
              icon: BookOpen,
              title: "Recursos Adicionales",
              description: "Acceso a material educativo, guías prácticas y herramientas complementarias post-consulta.",
              color: "green"
            },
            {
              icon: Briefcase,
              title: "Planes Corporativos",
              description: "Paquetes especiales para empresas con descuentos y beneficios exclusivos para tu equipo.",
              color: "yellow"
            }
          ].map((benefit, index) => (
            <div key={index} className={`card animate-fade-in delay-${index * 100}`}>
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-${benefit.color}-400 to-${benefit.color}-600 flex items-center justify-center mb-4 animate-float`}>
                <benefit.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {benefit.title}
              </h3>
              <p className="text-gray-600">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-4xl font-black text-center mb-4 gradient-text">
          Lo que dicen nuestros clientes
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Miles de profesionales confían en nuestro servicio
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Laura Martínez",
              role: "Directora de RRHH",
              company: "Tech Solutions",
              avatar: "https://i.pravatar.cc/150?img=10",
              rating: 5,
              comment: "El servicio superó todas mis expectativas. La Dra. Rodríguez nos ayudó a mejorar significativamente el clima laboral en nuestra empresa."
            },
            {
              name: "Carlos Ruiz",
              role: "CEO",
              company: "Innovation Corp",
              avatar: "https://i.pravatar.cc/150?img=15",
              rating: 5,
              comment: "Excelente asesoría legal. El Dr. Silva resolvió todas nuestras dudas sobre contratos laborales de forma clara y profesional."
            },
            {
              name: "María González",
              role: "Gerente de Operaciones",
              company: "Global Services",
              avatar: "https://i.pravatar.cc/150?img=20",
              rating: 5,
              comment: "Muy recomendado. Las sesiones de psicología positiva con la Dra. Gómez han transformado la productividad de nuestro equipo."
            }
          ].map((testimonial, index) => (
            <div key={index} className={`card animate-slide-in-up delay-${index * 100}`}>
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full ring-2 ring-purple-100"
                />
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                  <p className="text-xs text-gray-600">{testimonial.role}</p>
                  <p className="text-xs text-gray-500">{testimonial.company}</p>
                </div>
              </div>
              <div className="flex gap-1 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-600 text-sm italic">
                "{testimonial.comment}"
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 p-12 text-center">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <Zap className="w-5 h-5 text-yellow-300" />
              <span className="text-white font-semibold text-sm">Oferta Especial</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              ¿Listo para transformar tu organización?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Agenda tu primera consulta hoy y descubre cómo podemos ayudarte a crear 
              un ambiente laboral más saludable y productivo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn bg-white text-purple-600 hover:bg-gray-50 text-lg px-8 py-4 shadow-2xl">
                <Sparkles className="w-6 h-6" />
                Comenzar Ahora
                <ChevronRight className="w-6 h-6" />
              </button>
              <button className="btn bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 hover:bg-white/20 text-lg px-8 py-4">
                <Phone className="w-6 h-6" />
                Contactar Ventas
              </button>
            </div>
            <p className="text-white/70 text-sm mt-6">
              🎁 Primera consulta con 20% de descuento para nuevos clientes
            </p>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>Pagos Seguros</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            <span>Certificados ISO</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4" />
            <span>98% Satisfacción</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>2,500+ Clientes</span>
          </div>
        </div>
      </div>
    </div>
  );
}