// Servicio para generar links de reunión según la plataforma

export const generateMeetingLink = async (platform, data) => {
  try {
    const { date, time, professionalName, clientName, professionalEmail, clientEmail } = data;

    console.log(`🔗 Generando link de ${platform}...`);

    switch (platform) {
      case 'meet':
        return generateGoogleMeetLink(date, time, professionalName, clientName);
      
      case 'zoom':
        return generateZoomLink(date, time, professionalName, clientName);
      
      case 'teams':
        return generateTeamsLink(date, time, professionalName, clientName);
      
      default:
        // Link genérico si no se especifica plataforma
        return `https://meeting.hrmind.ai/consultation/${generateMeetingId()}`;
    }
  } catch (error) {
    console.error('❌ Error generating meeting link:', error);
    return `https://meeting.hrmind.ai/consultation/${generateMeetingId()}`;
  }
};

// Generar link de Google Meet
const generateGoogleMeetLink = (date, time, professionalName, clientName) => {
  // En producción, usar Google Calendar API
  // Por ahora, generar un link simulado
  const meetingId = generateMeetingId();
  return `https://meet.google.com/abc-${meetingId}`;
};

// Generar link de Zoom
const generateZoomLink = (date, time, professionalName, clientName) => {
  // En producción, usar Zoom API
  // Por ahora, generar un link simulado
  const meetingId = generateMeetingId();
  return `https://zoom.us/j/${meetingId}`;
};

// Generar link de Microsoft Teams
const generateTeamsLink = (date, time, professionalName, clientName) => {
  // En producción, usar Microsoft Graph API
  // Por ahora, generar un link simulado
  const meetingId = generateMeetingId();
  return `https://teams.microsoft.com/l/meetup-join/${meetingId}`;
};

// Generar un ID único para la reunión
const generateMeetingId = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};