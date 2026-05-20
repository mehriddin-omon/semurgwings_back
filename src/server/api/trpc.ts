import { TRPCError, initTRPC } from '@trpc/server';
import { z } from 'zod';
import { getSession } from '@/server/lib/auth';
import { db } from '@/server/db';
import { users } from '@/server/db/schema';

export const createTRPCContext = async (opts: { headers: Record<string, string | string[] | undefined> }) => {
  const authHeader = Array.isArray(opts.headers.authorization)
    ? opts.headers.authorization[0]
    : opts.headers.authorization ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const session = await getSession(token);
  return {
    session,
    db,
  };
};

type Context = Awaited<ReturnType<typeof createTRPCContext>>;
const t = initTRPC.context<Context>().create({ isServer: true });

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { ...ctx, session: ctx.session } });
});

export const adminProcedure = t.procedure.use(({ ctx, next }) => {
  if (ctx.session?.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
  return next();
});

export const router = t.router;
export const createCallerFactory = t.createCallerFactory;
