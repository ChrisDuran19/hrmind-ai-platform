// backend/scripts/getCompanyId.js
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const company = await prisma.company.findFirst({
  where: { name: 'ConnectionActive' }
});

console.log('Company ID:', company.id);
await prisma.$disconnect();