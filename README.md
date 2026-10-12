# Zaxcode public website

Next.js owns the public Zaxcode website. Laravel remains the system of record and supplies published blog content as XML.

## Environment

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_SITE_URL`: canonical public origin, normally `https://zaxcode.com`.
- `NEXT_PUBLIC_DASHBOARD_URL`: Laravel/Inertia dashboard origin (`http://localhost:97` locally and `https://api.zaxcode.com` in production).
- `LARAVEL_API_BASE_URL`: server-only Laravel API origin (`http://localhost:97` locally and `https://api.zaxcode.com` in production).
- `REVALIDATION_SECRET`: shared secret matching Laravel's `NEXT_REVALIDATION_SECRET`.

Laravel should set `NEXT_REVALIDATION_URL` to the deployed Next.js `/api/revalidate` URL. Next.js never connects to the Laravel database.

The production `.env` should use:

```dotenv
NEXT_PUBLIC_SITE_URL=https://zaxcode.com
NEXT_PUBLIC_DASHBOARD_URL=https://api.zaxcode.com
LARAVEL_API_BASE_URL=https://api.zaxcode.com
PORT=1007
```

## Local commands

Install dependencies with `npm install`, then use `npm run dev`. Run `npm test`, `npm run lint`, and `npm run build` before deployment.
