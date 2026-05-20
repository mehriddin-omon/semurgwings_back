import { createClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { users } from '@/server/db/schema';

const supabaseUrl = process.env.SUPABASE_URL ?? '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false },
});

type SessionResult =
  | { user: { id: string; email: string; role: string } & Record<string, unknown> }
  | { user: null };

export async function getSession(accessToken?: string): Promise<SessionResult> {
  if (!accessToken) return { user: null };

  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  if (error || !data.user) return { user: null };

  const profile = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.id, data.user.id),
  });

  return {
    user: {
      ...data.user,
      email: data.user.email ?? '',
      role: profile?.role ?? 'student',
    },
  };
}

export async function requireAuth(accessToken?: string) {
  const session = await getSession(accessToken);
  if (!session.user) throw new Error('Unauthorized');
  return session;
}
