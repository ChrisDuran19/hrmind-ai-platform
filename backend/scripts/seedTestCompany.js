// backend/scripts/seedTestCompany.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestCompany() {
  try {
    console.log('🚀 Creando compañía de prueba...');

    // Verificar si ya existe
    const existing = await prisma.company.findFirst({
      where: { name: 'ConnectionActive' }
    });

    if (existing) {
      console.log('✅ La compañía ConnectionActive ya existe con ID:', existing.id);
      console.log('\n📋 Copia este ID para usar en tu aplicación:');
      console.log(`   COMPANY_ID="${existing.id}"`);
      return existing;
    }

    // Crear la compañía
    const company = await prisma.company.create({
      data: {
        name: 'ConnectionActive',
        industry: 'Tecnología',
        size: 50,
        country: 'CO'
      }
    });

    console.log('✅ Compañía creada exitosamente!');
    console.log('📊 Información de la compañía:');
    console.log(`   ID: ${company.id}`);
    console.log(`   Nombre: ${company.name}`);
    console.log(`   Industria: ${company.industry}`);
    console.log(`   Tamaño: ${company.size} empleados`);
    console.log(`   País: ${company.country}`);
    console.log('\n📋 Agrega esta línea a tu .env:');
    console.log(`   TEST_COMPANY_ID="${company.id}"`);
    console.log('\n💡 O guárdalo en localStorage ejecutando esto en la consola del navegador:');
    console.log(`   localStorage.setItem('user', JSON.stringify({companyId: '${company.id}', email: 'admin@connectionactive.com', role: 'ADMIN'}))`);

    return company;

  } catch (error) {
    console.error('❌ Error al crear compañía:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar el script
createTestCompany()
  .then(() => {
    console.log('\n✨ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });