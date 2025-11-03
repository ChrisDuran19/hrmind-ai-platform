const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET todos los profesionales con filtros
router.get('/', async (req, res) => {
  try {
    const { status, isActive } = req.query;
    
    const where = {};
    if (status) where.status = status;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    
    const professionals = await prisma.professional.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        type: true,
        specialty: true,
        description: true,
        experience: true,
        rating: true,
        reviewCount: true,
        price: true,
        languages: true,
        certifications: true,
        specialties: true,
        availability: true,
        totalSessions: true,
        satisfaction: true,
        isActive: true,
        status: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { rating: 'desc' }
    });
    
    res.json(professionals);
  } catch (error) {
    console.error('Error fetching professionals:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET un profesional por ID
router.get('/:id', async (req, res) => {
  try {
    const professional = await prisma.professional.findUnique({
      where: { id: req.params.id }
    });
    
    if (!professional) {
      return res.status(404).json({ error: 'Professional not found' });
    }
    
    res.json(professional);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST crear profesional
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
        experience: parseInt(experience),
        rating: 0,
        reviewCount: 0,
        price: parseInt(price),
        languages: languages || [],
        certifications: certifications || [],
        specialties: specialties || [],
        availability,
        totalSessions: 0,
        satisfaction: 0,
        isActive: false,
        status: 'PENDING',
        companyId: companyId || null
      }
    });

    res.status(201).json(professional);
  } catch (error) {
    console.error('Error creating professional:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT actualizar profesional
router.put('/:id', async (req, res) => {
  try {
    const professional = await prisma.professional.update({
      where: { id: req.params.id },
      data: req.body
    });

    res.json(professional);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH aprobar profesional
router.patch('/:id/approve', async (req, res) => {
  try {
    const professional = await prisma.professional.update({
      where: { id: req.params.id },
      data: {
        status: 'APPROVED',
        isActive: true
      }
    });

    res.json(professional);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH rechazar profesional
router.patch('/:id/reject', async (req, res) => {
  try {
    const professional = await prisma.professional.update({
      where: { id: req.params.id },
      data: {
        status: 'REJECTED',
        isActive: false
      }
    });

    res.json(professional);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE profesional
router.delete('/:id', async (req, res) => {
  try {
    const professional = await prisma.professional.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Professional deleted', professional });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;