import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

console.log('✅ Evaluation routes loaded');

// ==================== GET /api/evaluations/stats ====================
router.get('/stats', async (req, res) => {
  try {
    console.log('📊 GET /api/evaluations/stats');
    
    const total = await prisma.evaluation.count();
    
    const byStatus = await prisma.evaluation.groupBy({
      by: ['status'],
      _count: true
    });

    const avgScore = await prisma.evaluation.aggregate({
      _avg: { score: true }
    });

    const statusCounts = {};
    byStatus.forEach(item => {
      statusCounts[item.status] = item._count;
    });

    res.json({
      success: true,
      data: {
        total,
        byStatus: statusCounts,
        averageScore: avgScore._avg.score || 0
      }
    });
  } catch (error) {
    console.error('❌ Error in stats:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching stats'
    });
  }
});

// ==================== GET /api/evaluations/export ====================
router.get('/export', async (req, res) => {
  try {
    console.log('📤 GET /api/evaluations/export');
    const { format = 'json' } = req.query;
    
    const evaluations = await prisma.evaluation.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (format === 'csv') {
      const headers = ['ID', 'User', 'Email', 'Type', 'Status', 'Score', 'Created'];
      const rows = evaluations.map(e => [
        e.id,
        `${e.user?.firstName} ${e.user?.lastName}`,
        e.user?.email,
        e.type,
        e.status,
        e.score || 0,
        new Date(e.createdAt).toLocaleDateString()
      ]);

      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=evaluations_${Date.now()}.csv`);
      return res.send(csv);
    }

    res.json({
      success: true,
      data: evaluations
    });
  } catch (error) {
    console.error('❌ Error in export:', error);
    res.status(500).json({
      success: false,
      error: 'Error exporting evaluations'
    });
  }
});

// ==================== GET /api/evaluations ====================
router.get('/', async (req, res) => {
  try {
    console.log('📋 GET /api/evaluations', req.query);
    
    const { search, status, type, page = 1, limit = 10 } = req.query;
    
    const where = {};
    
    if (search) {
      where.OR = [
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } }
      ];
    }
    
    if (status) where.status = status;
    if (type) where.type = type;

    const evaluations = await prisma.evaluation.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
      skip: (parseInt(page) - 1) * parseInt(limit)
    });

    const total = await prisma.evaluation.count({ where });

    res.json({
      success: true,
      data: evaluations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('❌ Error in get evaluations:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching evaluations'
    });
  }
});

// ==================== GET /api/evaluations/:id ====================
router.get('/:id', async (req, res) => {
  try {
    console.log('🔍 GET /api/evaluations/:id', req.params.id);
    
    const evaluation = await prisma.evaluation.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: 'Evaluation not found'
      });
    }

    res.json({
      success: true,
      data: evaluation
    });
  } catch (error) {
    console.error('❌ Error in get evaluation:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching evaluation'
    });
  }
});

// ==================== POST /api/evaluations ====================
router.post('/', async (req, res) => {
  try {
    console.log('➕ POST /api/evaluations', req.body);
    
    const { userId, companyId, type, dueDate } = req.body;

    // Validación
    if (!userId || !companyId || !type) {
      return res.status(400).json({
        success: false,
        error: 'userId, companyId and type are required'
      });
    }

    // Verificar que el tipo sea válido
    const validTypes = ['PERSONALITY', 'TECHNICAL', 'CULTURAL_FIT', 'PERFORMANCE'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        error: `Type must be one of: ${validTypes.join(', ')}`
      });
    }

    // Crear evaluación
    const evaluation = await prisma.evaluation.create({
      data: {
        userId,
        companyId,
        type,
        status: 'PENDING',
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    console.log('✅ Evaluation created:', evaluation.id);

    res.status(201).json({
      success: true,
      message: 'Evaluation created successfully',
      data: evaluation
    });
  } catch (error) {
    console.error('❌ Error creating evaluation:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error creating evaluation'
    });
  }
});

// ==================== PUT /api/evaluations/:id ====================
router.put('/:id', async (req, res) => {
  try {
    console.log('✏️ PUT /api/evaluations/:id', req.params.id, req.body);
    
    const { status, responses, score, aiAnalysis } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (responses) updateData.responses = responses;
    if (score !== undefined) updateData.score = score;
    if (aiAnalysis) updateData.aiAnalysis = aiAnalysis;
    
    // Si se completa, agregar fecha
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }

    const evaluation = await prisma.evaluation.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    console.log('✅ Evaluation updated:', evaluation.id);

    res.json({
      success: true,
      message: 'Evaluation updated successfully',
      data: evaluation
    });
  } catch (error) {
    console.error('❌ Error updating evaluation:', error);
    
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Evaluation not found'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Error updating evaluation'
    });
  }
});

// ==================== DELETE /api/evaluations/:id ====================
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ DELETE /api/evaluations/:id', req.params.id);
    
    await prisma.evaluation.delete({
      where: { id: req.params.id }
    });

    console.log('✅ Evaluation deleted:', req.params.id);

    res.json({
      success: true,
      message: 'Evaluation deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting evaluation:', error);
    
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Evaluation not found'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Error deleting evaluation'
    });
  }
});

// ==================== EXPORT ====================
export default router;