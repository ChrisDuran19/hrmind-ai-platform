import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Buscar o crear compañía
    let company = await prisma.company.findFirst();
    
    if (!company) {
      company = await prisma.company.create({
        data: {
          name: 'Tech Corp',
          industry: 'Tecnología',
          size: 50,
          country: 'CO'
        }
      });
      console.log('✅ Company created:', company.name);
    }

    // Crear empleados SIN encriptación para testing
    const employees = [
      {
        employeeCode: 'EMP-00001',
        firstName: 'Test Data',
        lastName: 'Test Data',
        email: 'test@test.com',
        phone: '+57 300 000 0000',
        role: 'Desarrollador',
        department: 'Tecnología',
        location: 'Bogotá',
        status: 'ACTIVE',
        performance: 85,
        projects: 5,
        tasksCompleted: 50,
        joinDate: new Date(),
        companyId: company.id
      }
    ];

    for (const emp of employees) {
      await prisma.employee.create({ data: emp });
      console.log(`✅ Employee created: ${emp.employeeCode}`);
    }

    console.log('✅ Seed completed!');
  } catch (error) {
    console.error('❌ Seed error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seed();