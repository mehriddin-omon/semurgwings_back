import { publicProcedure, router } from '../trpc';
import { achievementRouter } from './achievement';
import { adminRouter } from './admin';
import { progressRouter } from './progress';
import { taleRouter } from './tale';
import { userRouter } from './user';
import { vocabularyRouter } from './vocabulary';

export const appRouter = router({
  health: router({
    status: publicProcedure.query(() => ({ status: 'ok' })),
  }),
  tale: taleRouter,
  progress: progressRouter,
  vocabulary: vocabularyRouter,
  user: userRouter,
  achievement: achievementRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
