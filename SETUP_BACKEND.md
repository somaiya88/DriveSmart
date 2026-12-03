# DriveSmart — Backend Integration Notes

This project now has two parts:

- The Next.js app (project root) — your simulator, levels, dashboard, everything, unchanged.
- `/backend` — the Express + MySQL login/register API, copied in from your backend zip, unchanged.

Only 4 frontend files were touched to wire the login screen up to the real backend:
- `components/auth-gate.tsx` — now has Login/Register tabs and calls the API instead of faking a login.
- `lib/context.tsx` — `login()` now stores the real user/token the server returns.
- `lib/types.ts` — `UserSession` now matches the real user shape (phone, role, token).
- `lib/api.ts` — new file, small helper that calls `/api/auth/login` and `/api/auth/register`.
- `.env.local` — new file, tells the frontend where the backend is running.

No simulator, level, dashboard, or admin-panel files were touched.

See the chat response for full step-by-step run instructions.
