import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

console.log('🔷 Cargando rutas de consultas...');

// POST /api/consultations - Crear nueva consulta
router.post('/', async (req, res) => {
  try {
    const {
      professionalId,
      userId,
      companyId,
      clientName,
      clientEmail,
      clientPhone,
      date,
      time,
      platform,
      notes,
      price
    } = req.body;

    console.log('📝 POST /api/consultations - Creando nueva consulta');

    // Validaciones
    if (!professionalId || !clientName || !clientEmail || !date || !time || !platform) {
      return res.status(400).json({
        success: false,
        error: 'Faltan campos requeridos'
      });
    }

    // Validar que el profesional exista y esté activo
    const professional = await prisma.professional.findFirst({
      where: {
        id: professionalId,
        isActive: true,
        status: 'APPROVED'
      }
    });

    if (!professional) {
      console.log(`❌ Profesional no encontrado: ${professionalId}`);
      return res.status(404).json({ 
        success: false,
        error: 'Profesional no encontrado o no disponible' 
      });
    }

    // Validar que no haya otra consulta en la misma fecha y hora
    const existingConsultation = await prisma.consultation.findFirst({
      where: {
        professionalId,
        date: new Date(date),
        time,
        status: {
          notIn: ['CANCELLED']
        }
      }
    });

    if (existingConsultation) {
      console.log(`⚠️ Horario no disponible: ${date} ${time}`);
      return res.status(400).json({ 
        success: false,
        error: 'El profesional ya tiene una consulta agendada en ese horario' 
      });
    }

    // Generar link de reunión simulado
    const meetingLink = `https://meeting.hrmind.ai/consultation/${Date.now()}`;
    console.log(`🔗 Link generado: ${meetingLink}`);

    // Crear la consulta en la base de datos
    const consultation = await prisma.consultation.create({
      data: {
        professionalId,
        userId: userId || companyId,
        companyId: companyId || null,
        date: new Date(date),
        time,
        duration: 60,
        type: 'VIDEO',
        status: 'PENDING',
        price: parseInt(price),
        paymentStatus: 'PENDING',
        notes,
        employeeName: clientName,
        employeeEmail: clientEmail,
        meetingLink
      },
      include: {
        professional: true
      }
    });

    console.log(`✅ Consulta creada: ${consultation.id}`);

    // Emails deshabilitados temporalmente
    console.log('📧 Notificación: Los emails están deshabilitados temporalmente');

    // Actualizar estadísticas del profesional
    await prisma.professional.update({
      where: { id: professionalId },
      data: {
        totalSessions: { increment: 1 }
      }
    });

    console.log('✅ Estadísticas actualizadas');

    res.status(201).json({
      success: true,
      message: 'Consulta creada exitosamente',
      data: {
        consultation,
        meetingLink
      }
    });

  } catch (error) {
    console.error('❌ Error creating consultation:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al crear la consulta',
      message: error.message 
    });
  }
});

// GET /api/consultations - Obtener consultas
router.get('/', async (req, res) => {
  try {
    const { userId, professionalId, companyId, status } = req.query;

    console.log('📋 GET /api/consultations', { userId, professionalId, companyId, status });

    let where = {};
    if (userId) where.userId = userId;
    if (professionalId) where.professionalId = professionalId;
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;

    const consultations = await prisma.consultation.findMany({
      where,
      include: {
        professional: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    console.log(`✅ Se encontraron ${consultations.length} consultas`);

    res.json({
      success: true,
      data: consultations,
      count: consultations.length
    });
  } catch (error) {
    console.error('❌ Error fetching consultations:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al cargar consultas',
      message: error.message 
    });
  }
});

// GET /api/consultations/:id - Obtener una consulta específica
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`📋 GET /api/consultations/${id}`);

    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: {
        professional: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        review: true
      }
    });

    if (!consultation) {
      return res.status(404).json({
        success: false,
        error: 'Consulta no encontrada'
      });
    }

    res.json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('❌ Error fetching consultation:', error);
    res.status(500).json({
      success: false,
      error: 'Error al cargar consulta',
      message: error.message
    });
  }
});

// PATCH /api/consultations/:id/status - Actualizar estado
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    console.log(`🔄 PATCH /api/consultations/${id}/status - New status: ${status}`);

    const consultation = await prisma.consultation.update({
      where: { id },
      data: { 
        status,
        ...(status === 'COMPLETED' && {
          completedAt: new Date()
        }),
        ...(status === 'CANCELLED' && {
          cancelledAt: new Date()
        })
      },
      include: {
        professional: true,
        user: true
      }
    });

    console.log(`✅ Estado actualizado: ${status}`);

    res.json({
      success: true,
      message: 'Estado actualizado exitosamente',
      data: consultation
    });
  } catch (error) {
    console.error('❌ Error updating consultation:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al actualizar consulta',
      message: error.message 
    });
  }
});

// Helper function
function getPlatformName(platform) {
  const platforms = {
    meet: 'Google Meet',
    zoom: 'Zoom',
    teams: 'Microsoft Teams'
  };
  return platforms[platform] || platform;
}

console.log('✅ Rutas de consultas cargadas');

export default router;