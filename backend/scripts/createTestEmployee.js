import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🌱 Creating test data...');

    // Crear o buscar compañía
    let company = await prisma.company.findFirst();
    
    if (!company) {
      company = await prisma.company.create({
        data: {
          name: 'Tech Corporation',
          industry: 'Tecnología',
          size: 50,
          country: 'CO'
        }
      });
      console.log('✅ Company created:', company.name);
    } else {
      console.log('✅ Using existing company:', company.name);
    }

    // Verificar si ya existe un empleado
    const existingEmployee = await prisma.employee.findFirst();
    
    if (existingEmployee) {
      console.log('✅ Employee already exists:', existingEmployee.employeeCode);
      return;
    }

    // Crear empleados de prueba
    const employees = [
      {
        employeeCode: 'EMP-00001',
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@techcorp.com',
        phone: '+57 300 123 4567',
        role: 'Desarrollador Senior',
        department: 'Tecnología',
        location: 'Bogotá, Colombia',
        status: 'ACTIVE',
        performance: 92,
        projects: 5,
        tasksCompleted: 87,
        joinDate: new Date('2022-01-15'),
        companyId: company.id
      },
      {
        employeeCode: 'EMP-00002',
        firstName: 'María',
        lastName: 'García',
        email: 'maria.garcia@techcorp.com',
        phone: '+57 301 234 5678',
        role: 'Diseñadora UX/UI',
        department: 'Diseño',
        location: 'Medellín, Colombia',
        status: 'ACTIVE',
        performance: 88,
        projects: 3,
        tasksCompleted: 65,
        joinDate: new Date('2023-03-20'),
        companyId: company.id
      },
      {
        employeeCode: 'EMP-00003',
        firstName: 'Carlos',
        lastName: 'Rodríguez',
        email: 'carlos.rodriguez@techcorp.com',
        phone: '+57 302 345 6789',
        role: 'Product Manager',
        department: 'Producto',
        location: 'Bogotá, Colombia',
        status: 'ACTIVE',
        performance: 95,
        projects: 7,
        tasksCompleted: 134,
        joinDate: new Date('2021-06-10'),
        companyId: company.id
      }
    ];

    for (const empData of employees) {
      const employee = await prisma.employee.create({
        data: empData
      });
      console.log('✅ Employee created:', employee.employeeCode, '-', employee.firstName, employee.lastName);
    }

    console.log('\n🎉 Test data created successfully!');

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });