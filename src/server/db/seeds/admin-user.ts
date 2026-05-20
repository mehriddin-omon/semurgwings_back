import { createClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { users } from '@/server/db/schema';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'mehriddinomonboyev@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'changeme123!';

async function seedAdminUser() {
  const supabaseUrl = process.env.SUPABASE_URL ?? '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });

  console.log(`Creating admin user: ${ADMIN_EMAIL}`);

  // Create Supabase auth user
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: { role: 'admin' },
  });

  if (authError && !authError.message.includes('already been registered')) {
    throw new Error(`Auth error: ${authError.message}`);
  }

  const userId = authData?.user?.id;
  if (!userId) {
    // User might already exist — look them up
    const { data: listData } = await supabase.auth.admin.listUsers();
    const existing = listData?.users?.find((u) => u.email === ADMIN_EMAIL);
    if (!existing) throw new Error('Could not find or create admin user');

    // Ensure DB profile exists
    const profile = await db.query.users.findFirst({
      where: (u, { eq }) => eq(u.id, existing.id),
    });

    if (!profile) {
      await db.insert(users).values({
        id: existing.id,
        email: ADMIN_EMAIL,
        displayName: 'Admin',
        role: 'admin',
      });
      console.log('✅ Admin DB profile created (existing auth user)');
    } else {
      await db.update(users).set({ role: 'admin' }).where(eq(users.id, existing.id));
      console.log('✅ Admin role updated');
    }
    return;
  }

  // Insert DB profile
  await db.insert(users)
    .values({
      id: userId,
      email: ADMIN_EMAIL,
      displayName: 'Admin',
      role: 'admin',
    })
    .onConflictDoUpdate({
      target: users.id,
      set: { role: 'admin', updatedAt: new Date() },
    });

  console.log('✅ Admin user created:', ADMIN_EMAIL);
}

seedAdminUser().catch((e) => {
  console.error('Admin seed failed:', e);
  process.exit(1);
});
