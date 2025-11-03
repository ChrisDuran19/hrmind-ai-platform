// backend/src/controllers/employeeController.js
import { asyncHandler } from '../middlewares/errorHandler.js';
import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';
import { encrypt, decrypt, encryptEmployeeData, decryptEmployeeData } from '../../utils/encryption.js';


/**
 * Generate unique employee code
 */
async function generateEmployeeCode() {
  const lastEmployee = await prisma.employee.findFirst({
    orderBy: { employeeCode: 'desc' },
    select: { employeeCode: true }
  });

  let nextNumber = 1;
  if (lastEmployee && lastEmployee.employeeCode) {
    const match = lastEmployee.employeeCode.match(/EMP-(\d+)/);
    if (match) {
      nextNumber = parseInt(match[1]) + 1;
    }
  }

  return `EMP-${String(nextNumber).padStart(5, '0')}`;
}

/**
 * Helper: Check if a query param is valid for filtering
 */
const isValidQueryParam = (param) => {
  if (!param) return false;
  const str = String(param).trim();
  return str !== '' && str !== 'all' && str !== 'undefined' && str !== 'null';
};

/**
 * @desc    Get all employees
 * @route   GET /api/employees
 * @access  Private
 */
export const getAllEmployees = asyncHandler(async (req, res) => {
  try {
    const {
      search,
      department,
      status,
      page = 1,
      limit = 100
    } = req.query;

    const where = {};

    if (isValidQueryParam(department)) {
      where.department = department;
    }

    if (isValidQueryParam(status)) {
      where.status = status;
    }

    console.log('📊 Fetching employees with filters:', { search, department, status });

    const employees = await prisma.employee.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    console.log(`✅ Found ${employees.length} employees`);

    const decryptedEmployees = employees.map(emp => {
      try {
        return decryptEmployeeData(emp);
      } catch (error) {
        console.error('Error decrypting employee:', emp.id, error);
        return {
          ...emp,
          firstName: 'Error',
          lastName: 'Decrypting',
          email: 'error@example.com',
          phone: null
        };
      }
    });

    let filteredEmployees = decryptedEmployees;
    if (isValidQueryParam(search)) {
      const searchLower = search.toLowerCase();
      filteredEmployees = decryptedEmployees.filter(emp =>
        emp.firstName?.toLowerCase().includes(searchLower) ||
        emp.lastName?.toLowerCase().includes(searchLower) ||
        emp.email?.toLowerCase().includes(searchLower) ||
        emp.employeeCode?.toLowerCase().includes(searchLower) ||
        emp.role?.toLowerCase().includes(searchLower)
      );
    }

    const stats = {
      total: filteredEmployees.length,
      active: filteredEmployees.filter(e => e.status === 'ACTIVE').length,
      onVacation: filteredEmployees.filter(e => e.status === 'VACATION').length,
      inactive: filteredEmployees.filter(e => e.status === 'INACTIVE').length,
      avgPerformance: filteredEmployees.length > 0
        ? filteredEmployees.reduce((acc, e) => acc + (e.performance || 0), 0) / filteredEmployees.length
        : 0
    };

    res.status(200).json({
      success: true,
      data: filteredEmployees,
      stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredEmployees.length
      }
    });

  } catch (error) {
    console.error('❌ Error in getAllEmployees:', error);
    logger.error('Error fetching employees', { 
      error: error.message,
      stack: error.stack 
    });
    
    res.status(500).json({
      success: false,
      error: 'Error al obtener empleados',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// --- Resto de funciones (sin cambios necesarios) ---

export const getEmployeeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      company: true,
      user: {
        select: {
          id: true,
          email: true,
          role: true
        }
      }
    }
  });

  if (!employee) {
    return res.status(404).json({ success: false, error: 'Empleado no encontrado' });
  }

  const decryptedEmployee = decryptEmployeeData(employee);
  res.status(200).json({ success: true, data: decryptedEmployee });
});

export const createEmployee = asyncHandler(async (req, res) => {
  console.log('📥 Request body recibido:', req.body);
  
  const {
    firstName, lastName, email, phone, role, department, location,
    joinDate, status = 'ACTIVE', companyId
  } = req.body;

  // Validación de campos obligatorios
  const missingFields = [];
  if (!firstName) missingFields.push('firstName');
  if (!lastName) missingFields.push('lastName');
  if (!email) missingFields.push('email');
  if (!role) missingFields.push('role');
  if (!department) missingFields.push('department');
  if (!companyId) missingFields.push('companyId');

  if (missingFields.length > 0) {
    console.error('❌ Campos faltantes:', missingFields);
    return res.status(400).json({ 
      success: false, 
      error: `Campos obligatorios faltantes: ${missingFields.join(', ')}`,
      missingFields 
    });
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.error('❌ Email inválido:', email);
    return res.status(400).json({
      success: false,
      error: 'El formato del email no es válido'
    });
  }

  try {
    // Verificar si el email ya existe
    const existingEmployees = await prisma.employee.findMany();
    const decryptedEmployees = existingEmployees.map(emp => {
      try {
        return decryptEmployeeData(emp);
      } catch (error) {
        console.error('Error al desencriptar empleado para verificación:', error);
        return null;
      }
    }).filter(Boolean);

    const emailExists = decryptedEmployees.some(emp => 
      emp.email && emp.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
      console.error('❌ Email duplicado:', email);
      return res.status(400).json({ 
        success: false, 
        error: 'El email ya está registrado en el sistema' 
      });
    }

    // Verificar que la compañía existe
    const companyExists = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!companyExists) {
      console.error('❌ Compañía no encontrada:', companyId);
      return res.status(400).json({
        success: false,
        error: 'La compañía especificada no existe'
      });
    }

    // Generar código de empleado
    const employeeCode = await generateEmployeeCode();
    console.log('✅ Código generado:', employeeCode);

    // Encriptar datos sensibles
    const encryptedData = {
      firstName: encrypt(firstName.trim()),
      lastName: encrypt(lastName.trim()),
      email: encrypt(email.trim().toLowerCase()),
      phone: phone ? encrypt(phone.trim()) : null
    };

    // Crear empleado
    const employee = await prisma.employee.create({
      data: {
        employeeCode,
        ...encryptedData,
        role: role.trim(),
        department: department.trim(),
        location: location ? location.trim() : null,
        joinDate: joinDate ? new Date(joinDate) : new Date(),
        status,
        companyId,
        performance: 0,
        projects: 0,
        tasksCompleted: 0
      },
      include: { 
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    console.log('✅ Empleado creado exitosamente:', employee.id, employeeCode);

    // Desencriptar para la respuesta
    const decryptedEmployee = decryptEmployeeData(employee);
    
    logger.info('Employee created', { 
      employeeId: employee.id, 
      employeeCode: employee.employeeCode,
      companyId 
    });

    res.status(201).json({
      success: true,
      data: decryptedEmployee,
      message: `Empleado creado exitosamente con código ${employeeCode}`
    });

  } catch (error) {
    console.error('❌ Error al crear empleado:', error);
    logger.error('Error creating employee', { 
      error: error.message,
      stack: error.stack,
      body: req.body
    });
    
    // Errores específicos de Prisma
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        error: 'Ya existe un empleado con ese email o código'
      });
    }

    if (error.code === 'P2003') {
      return res.status(400).json({
        success: false,
        error: 'La compañía especificada no es válida'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al crear el empleado',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    firstName, lastName, email, phone, role, department, location,
    status, performance, projects, tasksCompleted
  } = req.body;

  const existingEmployee = await prisma.employee.findUnique({ where: { id } });
  if (!existingEmployee) {
    return res.status(404).json({ success: false, error: 'Empleado no encontrado' });
  }

  const updateData = {};
  if (firstName) updateData.firstName = encrypt(firstName);
  if (lastName) updateData.lastName = encrypt(lastName);
  if (email) updateData.email = encrypt(email);
  if (phone !== undefined) updateData.phone = phone ? encrypt(phone) : null;
  if (role) updateData.role = role;
  if (department) updateData.department = department;
  if (location !== undefined) updateData.location = location;
  if (status) updateData.status = status;
  if (performance !== undefined) updateData.performance = performance;
  if (projects !== undefined) updateData.projects = projects;
  if (tasksCompleted !== undefined) updateData.tasksCompleted = tasksCompleted;

  const employee = await prisma.employee.update({
    where: { id },
    data: updateData,
    include: { company: true }
  });

  const decryptedEmployee = decryptEmployeeData(employee);
  logger.info('Employee updated', { employeeId: id });

  res.status(200).json({
    success: true,
    data: decryptedEmployee,
    message: 'Empleado actualizado exitosamente'
  });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) {
    return res.status(404).json({ success: false, error: 'Empleado no encontrado' });
  }

  await prisma.employee.delete({ where: { id } });
  logger.info('Employee deleted', { employeeId: id });

  res.status(200).json({ success: true, message: 'Empleado eliminado exitosamente' });
});

export const getEmployeeStats = asyncHandler(async (req, res) => {
  try {
    console.log('📊 Fetching employee stats...');
    const employees = await prisma.employee.findMany();
    console.log(`✅ Found ${employees.length} employees for stats`);

    if (employees.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          total: 0,
          byStatus: { ACTIVE: 0, VACATION: 0, INACTIVE: 0, TERMINATED: 0 },
          byDepartment: {},
          avgPerformance: 0,
          totalProjects: 0,
          totalTasks: 0
        }
      });
    }

    const decryptedEmployees = employees.map(emp => {
      try {
        return decryptEmployeeData(emp);
      } catch (error) {
        console.error('Error decrypting employee for stats:', emp.id);
        return emp;
      }
    });

    const stats = {
      total: decryptedEmployees.length,
      byStatus: {
        ACTIVE: decryptedEmployees.filter(e => e.status === 'ACTIVE').length,
        VACATION: decryptedEmployees.filter(e => e.status === 'VACATION').length,
        INACTIVE: decryptedEmployees.filter(e => e.status === 'INACTIVE').length,
        TERMINATED: decryptedEmployees.filter(e => e.status === 'TERMINATED').length
      },
      byDepartment: decryptedEmployees.reduce((acc, emp) => {
        if (emp.department) acc[emp.department] = (acc[emp.department] || 0) + 1;
        return acc;
      }, {}),
      avgPerformance: decryptedEmployees.length > 0
        ? decryptedEmployees.reduce((acc, e) => acc + (e.performance || 0), 0) / decryptedEmployees.length
        : 0,
      totalProjects: decryptedEmployees.reduce((acc, e) => acc + (e.projects || 0), 0),
      totalTasks: decryptedEmployees.reduce((acc, e) => acc + (e.tasksCompleted || 0), 0)
    };

    console.log('✅ Stats calculated:', stats);
    res.status(200).json({ success: true, data: stats });

  } catch (error) {
    console.error('❌ Error in getEmployeeStats:', error);
    logger.error('Error fetching stats', { error: error.message, stack: error.stack });
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export const exportEmployees = asyncHandler(async (req, res) => {
  const { format = 'json' } = req.query;
  const employees = await prisma.employee.findMany({
    include: { company: { select: { name: true } } },
    orderBy: { createdAt: 'desc' }
  });

  const decryptedEmployees = employees.map(emp => decryptEmployeeData(emp));

  if (format === 'csv') {
    const csv = [
      ['Código','Nombre','Apellido','Email','Teléfono','Rol','Departamento','Ubicación','Estado','Performance','Proyectos','Tareas','Fecha Ingreso'],
      ...decryptedEmployees.map(emp => [
        emp.employeeCode,
        emp.firstName,
        emp.lastName,
        emp.email,
        emp.phone || 'N/A',
        emp.role,
        emp.department,
        emp.location || 'N/A',
        emp.status,
        emp.performance,
        emp.projects,
        emp.tasksCompleted,
        new Date(emp.joinDate).toLocaleDateString()
      ].map(cell => `"${cell}"`))
    ].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=employees_${new Date().toISOString()}.csv`);
    return res.send(csv);
  }

  res.status(200).json({
    success: true,
    data: decryptedEmployees,
    exportedAt: new Date().toISOString()
  });
});