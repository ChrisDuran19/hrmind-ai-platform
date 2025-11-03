// backend/src/routes/companies.js
import { Router } from 'express';
import prisma from '../config/database.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

const router = Router();

// Get company by name (público para el setup inicial)
router.get('/by-name/:name', asyncHandler(async (req, res) => {
  const { name } = req.params;
  
  const company = await prisma.company.findFirst({
    where: {
      name: {
        equals: name,
        mode: 'insensitive'
      }
    },
    select: {
      id: true,
      name: true,
      industry: true,
      size: true,
      country: true,
      createdAt: true
    }
  });

  if (!company) {
    return res.status(404).json({
      success: false,
      error: `Compañía "${name}" no encontrada`
    });
  }

  res.json({
    success: true,
    data: company
  });
}));

// Get all companies
router.get('/', asyncHandler(async (req, res) => {
  const companies = await prisma.company.findMany({
    select: {
      id: true,
      name: true,
      industry: true,
      size: true,
      country: true,
      createdAt: true,
      _count: {
        select: {
          users: true,
          employees: true
        }
      }
    },
    orderBy: {
      name: 'asc'
    }
  });

  res.json({
    success: true,
    data: companies
  });
}));

export default router;