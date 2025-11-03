import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔐 Reseteando contraseñas...\n');

    const usersToUpdate = [
      {
        email: 'admin@aiconnection.com',
        password: 'Admin@2025!Secure'
      },
      {
        email: 'testing@aiconnection.com',
        password: 'Testing#2025$QA'
      },
      {
        email: 'tester@aiconnection.com',
        password: 'Tester*2025&Pass'
      }
    ];

    for (const userData of usersToUpdate) {
      // Hash la contraseña
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Actualizar en BD
      const updated = await prisma.user.update({
        where: { email: userData.email },
        data: { password: hashedPassword }
      });

      console.log(`✅ ${userData.email}`);
      console.log(`   Hash: ${hashedPassword}`);
      console.log(`   Password: ${userData.password}\n`);
    }

    console.log('🎉 Contraseñas actualizadas exitosamente!');
    console.log('\nAhora puedes iniciar sesión con:');
    console.log('  Email: admin@aiconnection.com');
    console.log('  Password: Admin@2025!Secure');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();