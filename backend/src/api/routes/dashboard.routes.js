import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middlewares/auth.js';
import { logger } from '../../utils/logger.js';

const router = express.Router();
const prisma = new PrismaClient();

// ==================== HELPER FUNCTION ====================
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  if (seconds < 60) return 'Hace un momento';
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} hora${Math.floor(seconds / 3600) > 1 ? 's' : ''}`;
  if (seconds < 604800) return `Hace ${Math.floor(seconds / 86400)} día${Math.floor(seconds / 86400) > 1 ? 's' : ''}`;
  return `Hace ${Math.floor(seconds / 604800)} semana${Math.floor(seconds / 604800) > 1 ? 's' : ''}`;
}

// ==================== GET DASHBOARD DATA ====================
router.get('/', authenticate, async (req, res) => {
  try {
    console.log('📊 Dashboard Request - User:', req.user);
    
    // Obtener companyId del usuario autenticado
    let companyId = req.user.companyId;
    
    // Si no tiene companyId en el token, intentar obtenerlo de la BD
    if (!companyId) {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { companyId: true }
      });
      companyId = user?.companyId;
    }

    if (!companyId) {
      console.warn('❌ Dashboard request sin companyId', { userId: req.user.id });
      return res.status(400).json({ 
        success: false,
        error: 'CompanyId no disponible. Por favor contacta al administrador.' 
      });
    }

    console.log('✅ CompanyId encontrado:', companyId);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

    console.log('📅 Fechas calculadas:', { startOfMonth, thirtyDaysAgo, lastMonth });

    // ===== ESTADÍSTICAS GENERALES =====
    const [
      totalEmployees,
      activeEmployees,
      onLeave,
      newHires,
      climateScores,
      burnoutAtRisk,
      evaluationsPending,
      tasksCompleted
    ] = await Promise.all([
      prisma.employee.count({ where: { companyId } }),
      prisma.employee.count({ where: { companyId, status: 'ACTIVE' } }),
      prisma.employee.count({ where: { companyId, status: 'VACATION' } }),
      prisma.employee.count({
        where: { companyId, joinDate: { gte: startOfMonth } }
      }),
      prisma.climateSurvey.aggregate({
        where: {
          user: { companyId },
          createdAt: { gte: thirtyDaysAgo }
        },
        _avg: { score: true }
      }),
      prisma.burnoutMetric.count({
        where: {
          user: { companyId },
          riskLevel: { in: ['HIGH', 'CRITICAL'] },
          createdAt: { gte: thirtyDaysAgo }
        }
      }),
      prisma.evaluation.count({
        where: { companyId, status: { in: ['PENDING', 'IN_PROGRESS'] } }
      }),
      prisma.evaluation.count({
        where: { companyId, status: 'COMPLETED', completedAt: { gte: startOfMonth } }
      })
    ]);

    console.log('📊 Stats básicas:', { totalEmployees, activeEmployees, onLeave, newHires });

    const stats = {
      totalEmployees: totalEmployees || 0,
      activeEmployees: activeEmployees || 0,
      onLeave: onLeave || 0,
      newHires: newHires || 0,
      climateScore: climateScores._avg.score ? Number(climateScores._avg.score.toFixed(1)) : 0,
      burnoutRisk: totalEmployees > 0 ? Math.round((burnoutAtRisk / totalEmployees) * 100) : 0,
      evaluationsPending: evaluationsPending || 0,
      tasksCompleted: tasksCompleted || 0
    };

    // ===== TENDENCIAS =====
    const [
      employeesThisMonth,
      employeesLastMonth,
      climateThisMonth,
      climateLastMonth,
      burnoutThisMonth,
      burnoutLastMonth,
      evaluationsThisMonth,
      evaluationsLastMonth
    ] = await Promise.all([
      prisma.employee.count({ where: { companyId, createdAt: { gte: lastMonth } } }),
      prisma.employee.count({ where: { companyId, createdAt: { gte: twoMonthsAgo, lt: lastMonth } } }),
      prisma.climateSurvey.aggregate({
        where: { user: { companyId }, createdAt: { gte: lastMonth } },
        _avg: { score: true }
      }),
      prisma.climateSurvey.aggregate({
        where: { user: { companyId }, createdAt: { gte: twoMonthsAgo, lt: lastMonth } },
        _avg: { score: true }
      }),
      prisma.burnoutMetric.count({
        where: { user: { companyId }, riskLevel: { in: ['HIGH', 'CRITICAL'] }, createdAt: { gte: lastMonth } }
      }),
      prisma.burnoutMetric.count({
        where: { user: { companyId }, riskLevel: { in: ['HIGH', 'CRITICAL'] }, createdAt: { gte: twoMonthsAgo, lt: lastMonth } }
      }),
      prisma.evaluation.count({
        where: { companyId, status: 'COMPLETED', completedAt: { gte: lastMonth } }
      }),
      prisma.evaluation.count({
        where: { companyId, status: 'COMPLETED', completedAt: { gte: twoMonthsAgo, lt: lastMonth } }
      })
    ]);

    const calculateTrend = (current, previous) => {
      if (!previous || previous === 0) return 0;
      return Number(((current - previous) / previous * 100).toFixed(1));
    };

    const trends = {
      employees: calculateTrend(employeesThisMonth, employeesLastMonth),
      climate: calculateTrend(climateThisMonth._avg.score, climateLastMonth._avg.score),
      burnout: calculateTrend(burnoutThisMonth, burnoutLastMonth),
      evaluations: calculateTrend(evaluationsThisMonth, evaluationsLastMonth)
    };

    console.log('📈 Tendencias:', trends);

    // ===== ESTADÍSTICAS POR DEPARTAMENTO =====
    const departments = await prisma.employee.groupBy({
      by: ['department'],
      where: { companyId, status: 'ACTIVE' },
      _count: true
    });

    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const [climateData, burnoutCount] = await Promise.all([
          prisma.climateSurvey.aggregate({
            where: {
              user: {
                companyId,
                employee: { department: dept.department }
              },
              createdAt: { gte: thirtyDaysAgo }
            },
            _avg: { score: true }
          }),
          prisma.burnoutMetric.count({
            where: {
              user: {
                companyId,
                employee: { department: dept.department }
              },
              riskLevel: { in: ['HIGH', 'CRITICAL'] },
              createdAt: { gte: thirtyDaysAgo }
            }
          })
        ]);

        return {
          name: dept.department || 'Sin Departamento',
          employees: dept._count,
          satisfaction: climateData._avg.score ? Number(climateData._avg.score.toFixed(1)) : 0,
          productivity: 85,
          burnoutRisk: dept._count > 0 ? Math.round((burnoutCount / dept._count) * 100) : 0,
          color: ['blue', 'green', 'purple', 'pink', 'orange'][Math.floor(Math.random() * 5)]
        };
      })
    );

    console.log('🏢 Departamentos:', departmentStats.length);

    // ===== ACTIVIDAD RECIENTE =====
    const recentEvaluations = await prisma.evaluation.findMany({
      where: { companyId, status: 'COMPLETED' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            employee: { select: { avatar: true } }
          }
        }
      },
      orderBy: { completedAt: 'desc' },
      take: 3
    });

    const recentEmployees = await prisma.employee.findMany({
      where: { companyId, joinDate: { gte: thirtyDaysAgo } },
      orderBy: { joinDate: 'desc' },
      take: 2
    });

    const recentActivities = [
      ...recentEvaluations.map(evaluation => ({
        id: `eval-${evaluation.id}`,
        type: 'evaluation',
        user: `${evaluation.user.firstName} ${evaluation.user.lastName}`,
        action: 'completó una evaluación',
        time: getTimeAgo(evaluation.completedAt),
        avatar: '👤',
        department: 'RRHH'
      })),
      ...recentEmployees.map(emp => ({
        id: `emp-${emp.id}`,
        type: 'hire',
        user: `${emp.firstName} ${emp.lastName}`,
        action: 'se unió al equipo',
        time: getTimeAgo(emp.joinDate),
        avatar: '👥',
        department: emp.department
      }))
    ].slice(0, 5);

    // ===== TENDENCIA DE SENTIMIENTOS =====
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    const climateSurveys = await prisma.climateSurvey.findMany({
      where: {
        user: { companyId },
        createdAt: { gte: sixMonthsAgo }
      },
      select: {
        sentiment: true,
        score: true,
        createdAt: true
      }
    });

    const sentimentTrend = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthName = monthDate.toLocaleDateString('es-ES', { month: 'short' });
      
      const monthSurveys = climateSurveys.filter(s => 
        s.createdAt >= monthDate && s.createdAt < nextMonth
      );

      let positive = 0, neutral = 0, negative = 0;
      
      if (monthSurveys.length > 0) {
        monthSurveys.forEach(survey => {
          if (survey.score >= 7) positive++;
          else if (survey.score >= 4) neutral++;
          else negative++;
        });
      } else {
        positive = 70;
        neutral = 20;
        negative = 10;
      }

      const total = monthSurveys.length || 100;
      sentimentTrend.push({
        month: monthName.charAt(0).toUpperCase() + monthName.slice(1),
        period: monthName,
        positive: Math.round((positive / total) * 100),
        neutral: Math.round((neutral / total) * 100),
        negative: Math.round((negative / total) * 100)
      });
    }

    // ===== TOP PERFORMERS =====
    const topPerformers = await prisma.employee.findMany({
      where: { companyId, status: 'ACTIVE' },
      orderBy: { performance: 'desc' },
      take: 5,
      select: {
        firstName: true,
        lastName: true,
        role: true,
        department: true,
        performance: true,
        avatar: true,
        projects: true
      }
    });

    const topPerformersData = topPerformers.map(emp => ({
      name: `${emp.firstName} ${emp.lastName}`,
      role: emp.role || 'Sin Rol',
      department: emp.department,
      score: Math.round(emp.performance || 0),
      avatar: '⭐',
      projects: emp.projects || 0
    }));

    // ===== ALERTAS =====
    const alerts = [];
    
    const highRiskCount = await prisma.burnoutMetric.count({
      where: {
        user: { companyId },
        riskLevel: 'CRITICAL',
        createdAt: { gte: thirtyDaysAgo }
      }
    });
    
    if (highRiskCount > 0) {
      alerts.push({
        id: 'burnout-critical',
        type: 'critical',
        priority: 'high',
        message: `${highRiskCount} empleados con riesgo crítico de burnout`,
        category: 'burnout',
        affected: highRiskCount,
        department: 'Todas'
      });
    }

    const lowClimateDepts = departmentStats.filter(d => d.satisfaction < 7);
    if (lowClimateDepts.length > 0) {
      alerts.push({
        id: 'climate-low',
        type: 'warning',
        priority: 'medium',
        message: `Clima laboral bajo en ${lowClimateDepts[0].name}`,
        category: 'climate',
        affected: lowClimateDepts[0].employees,
        department: lowClimateDepts[0].name
      });
    }

    const highBurnoutDepts = departmentStats.filter(d => d.burnoutRisk > 15);
    if (highBurnoutDepts.length > 0) {
      alerts.push({
        id: 'burnout-dept',
        type: 'warning',
        priority: 'high',
        message: `Pico de burnout en ${highBurnoutDepts[0].name} (${highBurnoutDepts[0].burnoutRisk}%)`,
        category: 'burnout',
        affected: highBurnoutDepts[0].employees,
        department: highBurnoutDepts[0].name
      });
    }

    logger.info('Dashboard data fetched successfully', { companyId, userId: req.user.id });

    console.log('✅ Dashboard completamente cargado');

    // Respuesta completa
    res.json({
      success: true,
      data: {
        stats,
        trends,
        departmentStats,
        recentActivities,
        sentimentTrend,
        topPerformers: topPerformersData,
        alerts,
        upcomingTasks: []
      }
    });

  } catch (error) {
    console.error('❌ Error en dashboard:', error);
    logger.error('Error fetching dashboard data:', {
      error: error.message,
      userId: req.user?.id,
      companyId: req.user?.companyId,
      stack: error.stack
    });

    res.status(500).json({ 
      success: false,
      error: 'Error al obtener datos del dashboard: ' + error.message
    });
  }
});

// ==================== HEALTH CHECK ====================
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Dashboard service is running',
    timestamp: new Date().toISOString()
  });
});

export default router;