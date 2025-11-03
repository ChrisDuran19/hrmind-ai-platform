import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

console.log('🔷 Cargando rutas de profesionales...');

// ==================== GET ALL PROFESSIONALS ====================
router.get('/', async (req, res) => {
  try {
    const { type, status, isActive, search, companyId } = req.query;

    console.log('📋 GET /api/professionals', { type, status, isActive, search, companyId });

    let where = {};

    if (companyId) {
      where.companyId = companyId;
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    // Convertir isActive a boolean si viene como string
    if (isActive !== undefined) {
      where.isActive = isActive === 'true' || isActive === true;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { specialty: { contains: search } }
      ];
    }

    const professionals = await prisma.professional.findMany({
      where,
      orderBy: { rating: 'desc' }
    });

    console.log(`✅ Se encontraron ${professionals.length} profesionales`);

    res.json({
      success: true,
      data: professionals,
      count: professionals.length
    });
  } catch (error) {
    console.error('❌ Error fetching professionals:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener profesionales',
      message: error.message
    });
  }
});

// ==================== GET PROFESSIONAL BY ID ====================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`📋 GET /api/professionals/${id}`);

    const professional = await prisma.professional.findUnique({
      where: { id },
      include: {
        consultations: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        },
        reviews: true,
        schedule: true
      }
    });

    if (!professional) {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }

    res.json({
      success: true,
      data: professional
    });
  } catch (error) {
    console.error('❌ Error fetching professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener profesional',
      message: error.message
    });
  }
});

// ==================== CREATE PROFESSIONAL ====================
router.post('/', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      avatar,
      type,
      specialty,
      description,
      experience,
      price,
      languages,
      certifications,
      specialties,
      availability,
      companyId
    } = req.body;

    console.log('📝 POST /api/professionals - Creando nuevo profesional');
    console.log('📋 Datos:', { firstName, lastName, email, type, specialty });

    // Validar campos requeridos
    if (!firstName || !lastName || !email || !type || !specialty || price === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Faltan campos requeridos',
        required: ['firstName', 'lastName', 'email', 'type', 'specialty', 'price']
      });
    }

    // Validar que el email no exista
    const existingProfessional = await prisma.professional.findUnique({
      where: { email }
    });

    if (existingProfessional) {
      return res.status(400).json({
        success: false,
        error: 'El email ya está registrado'
      });
    }

    // Crear profesional
    const professional = await prisma.professional.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        avatar: avatar || 'https://i.pravatar.cc/150?img=1',
        type,
        specialty,
        description,
        experience: parseInt(experience) || 0,
        price: parseInt(price),
        languages: languages || [],
        certifications: certifications || [],
        specialties: specialties || [],
        availability: availability || 'ONLINE',
        status: 'PENDING',
        isActive: true,
        companyId: companyId || null,
        rating: 0,
        reviewCount: 0,
        totalSessions: 0,
        satisfaction: 0
      }
    });

    console.log(`✅ Profesional creado: ${professional.id}`);

    res.status(201).json({
      success: true,
      message: 'Profesional creado exitosamente',
      data: professional
    });
  } catch (error) {
    console.error('❌ Error creating professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear profesional',
      message: error.message
    });
  }
});

// ==================== UPDATE PROFESSIONAL ====================
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    console.log(`🔄 PUT /api/professionals/${id} - Actualizando`);

    // No permitir actualizar ciertos campos
    delete updates.id;
    delete updates.createdAt;
    delete updates.createdBy;

    // Convertir números si es necesario
    if (updates.experience) updates.experience = parseInt(updates.experience);
    if (updates.price) updates.price = parseInt(updates.price);

    const professional = await prisma.professional.update({
      where: { id },
      data: updates
    });

    console.log(`✅ Profesional actualizado: ${id}`);

    res.json({
      success: true,
      message: 'Profesional actualizado exitosamente',
      data: professional
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }
    console.error('❌ Error updating professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar profesional',
      message: error.message
    });
  }
});

// ==================== DELETE PROFESSIONAL ====================
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🗑️  DELETE /api/professionals/${id}`);

    await prisma.professional.delete({
      where: { id }
    });

    console.log(`✅ Profesional eliminado: ${id}`);

    res.json({
      success: true,
      message: 'Profesional eliminado exitosamente'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }
    console.error('❌ Error deleting professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar profesional',
      message: error.message
    });
  }
});

// ==================== APPROVE PROFESSIONAL ====================
router.patch('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`✅ PATCH /api/professionals/${id}/approve`);

    const professional = await prisma.professional.update({
      where: { id },
      data: {
        status: 'APPROVED',
        isActive: true
      }
    });

    console.log(`✅ Profesional aprobado: ${id}`);

    res.json({
      success: true,
      message: 'Profesional aprobado exitosamente',
      data: professional
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }
    console.error('❌ Error approving professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al aprobar profesional',
      message: error.message
    });
  }
});

// ==================== REJECT PROFESSIONAL ====================
router.patch('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`❌ PATCH /api/professionals/${id}/reject`);

    const professional = await prisma.professional.update({
      where: { id },
      data: {
        status: 'REJECTED',
        isActive: false
      }
    });

    console.log(`✅ Profesional rechazado: ${id}`);

    res.json({
      success: true,
      message: 'Profesional rechazado',
      data: professional
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }
    console.error('❌ Error rejecting professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al rechazar profesional',
      message: error.message
    });
  }
});

// ==================== SUSPEND PROFESSIONAL ====================
router.patch('/:id/suspend', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`⏸️  PATCH /api/professionals/${id}/suspend`);

    const professional = await prisma.professional.update({
      where: { id },
      data: {
        status: 'SUSPENDED',
        isActive: false
      }
    });

    console.log(`✅ Profesional suspendido: ${id}`);

    res.json({
      success: true,
      message: 'Profesional suspendido',
      data: professional
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Profesional no encontrado'
      });
    }
    console.error('❌ Error suspending professional:', error);
    res.status(500).json({
      success: false,
      error: 'Error al suspender profesional',
      message: error.message
    });
  }
});

console.log('✅ Rutas de profesionales cargadas');

export default router;