import nodemailer from 'nodemailer';

// Crear transportador de email
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

export const sendConsultationEmail = async (options) => {
  try {
    const { to, subject, type, data } = options;

    let htmlContent = '';

    if (type === 'client') {
      htmlContent = `
        <h2>¡Consulta Confirmada!</h2>
        <p>Hola ${data.clientName},</p>
        <p>Tu consulta ha sido confirmada con éxito.</p>
        
        <h3>Detalles de la Consulta:</h3>
        <ul>
          <li><strong>Profesional:</strong> ${data.professionalName}</li>
          <li><strong>Especialidad:</strong> ${data.professionalSpecialty}</li>
          <li><strong>Fecha:</strong> ${data.date}</li>
          <li><strong>Hora:</strong> ${data.time}</li>
          <li><strong>Plataforma:</strong> ${data.platform}</li>
          <li><strong>Precio:</strong> $${data.price}</li>
        </ul>

        <p><strong>Link de Reunión:</strong> <a href="${data.meetingLink}">${data.meetingLink}</a></p>
        
        <h3>Información del Profesional:</h3>
        <p>Email: ${data.professionalEmail}</p>
        <p>Teléfono: ${data.professionalPhone}</p>

        <h3>Notas:</h3>
        <p>${data.notes}</p>

        <p>Si tienes dudas, no dudes en contactar al profesional.</p>
        <p>¡Saludos!</p>
        <p>HRMind AI Team</p>
      `;
    } else if (type === 'professional') {
      htmlContent = `
        <h2>¡Nueva Consulta Agendada!</h2>
        <p>Hola ${data.professionalName},</p>
        <p>Tienes una nueva consulta agendada.</p>
        
        <h3>Detalles de la Consulta:</h3>
        <ul>
          <li><strong>Cliente:</strong> ${data.clientName}</li>
          <li><strong>Email del Cliente:</strong> ${data.clientEmail}</li>
          <li><strong>Teléfono del Cliente:</strong> ${data.clientPhone}</li>
          <li><strong>Fecha:</strong> ${data.date}</li>
          <li><strong>Hora:</strong> ${data.time}</li>
          <li><strong>Plataforma:</strong> ${data.platform}</li>
        </ul>

        <p><strong>Link de Reunión:</strong> <a href="${data.meetingLink}">${data.meetingLink}</a></p>

        <h3>Notas Adicionales:</h3>
        <p>${data.notes}</p>

        <p>Por favor, asegúrate de estar disponible a la hora indicada.</p>
        <p>¡Saludos!</p>
        <p>HRMind AI Team</p>
      `;
    }

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@hrmind.com',
      to,
      subject,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email enviado: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('❌ Error enviando email:', error.message);
    throw error;
  }
};