/**
 * Run all seeds in order.
 * Usage: npx tsx src/server/db/seeds/initial.ts
 */

async function main() {
  const { execSync } = await import('child_process');
  console.log('Running all seeds...\n');

  try {
    execSync('npx tsx src/server/db/seeds/achievements.ts', { stdio: 'inherit' });
    execSync('npx tsx src/server/db/seeds/admin-user.ts', { stdio: 'inherit' });
    console.log('\n✅ All seeds complete');
  } catch (e) {
    console.error('Seed error:', e);
    process.exit(1);
  }
}

main();
