# SemurgWings Backend

This workspace has been scaffolded as a Next.js backend for the SemurgWings storytelling platform.

## What is included

- `Next.js` App Router starter
- `tRPC` API entrypoint
- `Drizzle ORM` database scaffold
- `Supabase` client stub
- `middleware.ts` with route matcher for protected pages
- `package.json`, `tsconfig.json`, `next.config.mjs`

## Next steps

1. Run `npm install`
2. Create a `.env.local` from `.env.example`
3. Set `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`
4. Run `npm run dev`

## Notes

The original repository currently contained only documentation files. This scaffold provides the initial backend structure needed to start implementing the features described in `BACKEND.md`.
