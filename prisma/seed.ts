import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const SYSTEM_ROLES = [
  {
    code: 'CUSTOMER',
    name: 'Customer',
    description: 'Default role for registered customers',
    isSystem: true,
    isActive: true,
  },
  {
    code: 'STAFF',
    name: 'Staff',
    description: 'Pitch facility staff member',
    isSystem: true,
    isActive: true,
  },
  {
    code: 'ADMIN',
    name: 'Admin',
    description: 'System administrator',
    isSystem: true,
    isActive: true,
  },
  {
    code: 'OWNER',
    name: 'Owner',
    description: 'Business owner with full control',
    isSystem: true,
    isActive: true,
  },
] as const;

async function main() {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    for (const role of SYSTEM_ROLES) {
      await prisma.role.upsert({
        where: { code: role.code },
        update: {
          name: role.name,
          description: role.description,
          isSystem: role.isSystem,
          isActive: role.isActive,
        },
        create: role,
      });
    }
    console.log(
      `Seeded roles: ${SYSTEM_ROLES.map((r) => r.code).join(', ')}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

await main();
