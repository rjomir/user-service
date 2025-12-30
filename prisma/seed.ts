import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding from init.sql...');

  const sqlPath = path.join(__dirname, '..', 'init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const statements = sql
    .split(';')
    .map((s: string) => s.trim())
    .filter((s: string) => s.length > 0);

  for (const statement of statements) {
    try {
      console.log(`Executing: ${statement.substring(0, 50)}...`);
      await prisma.$executeRawUnsafe(statement);
    } catch (error) {
      if (error instanceof Error && (error.message.includes('already exists') || error.message.includes('unique constraint') || error.message.includes('уже существует') || error.message.includes('нарушает ограничение уникальности'))) {
        console.warn(`Skipping statement due to existing data/table: ${error.message.split('\n')[0]}`);
      } else {
        throw error;
      }
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
