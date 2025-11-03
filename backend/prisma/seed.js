import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Limpiar datos existentes
  await prisma.employee.deleteMany();
  await prisma.company.deleteMany();

  // Crear compañía
  const company = await prisma.company.create({
    data: {
      name: 'Tech Corporation',
      industry: 'Tecnología',
      size: 50,
      country: 'CO'
    }
  });

  console.log('✅ Company created:', company.name);

  // Crear empleados
  const employees = await prisma.employee.createMany({
    data: [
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
      },
      {
        employeeCode: 'EMP-00004',
        firstName: 'Ana',
        lastName: 'Martínez',
        email: 'ana.martinez@techcorp.com',
        phone: '+57 303 456 7890',
        role: 'Data Analyst',
        department: 'Analytics',
        location: 'Cali, Colombia',
        status: 'VACATION',
        performance: 90,
        projects: 4,
        tasksCompleted: 78,
        joinDate: new Date('2022-08-05'),
        companyId: company.id
      },
      {
        employeeCode: 'EMP-00005',
        firstName: 'Luis',
        lastName: 'Hernández',
        email: 'luis.hernandez@techcorp.com',
        phone: '+57 304 567 8901',
        role: 'DevOps Engineer',
        department: 'Tecnología',
        location: 'Barranquilla, Colombia',
        status: 'ACTIVE',
        performance: 87,
        projects: 6,
        tasksCompleted: 102,
        joinDate: new Date('2023-01-12'),
        companyId: company.id
      }
    ]
  });

  console.log(`✅ Created ${employees.count} employees`);
  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });