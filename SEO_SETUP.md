# SEO frontend integration

The SEO workspace is implemented in the sibling Laravel application. See [Laravel SEO setup](../zaxcode_laravel/SEO_SETUP.md) for database activation, permissions, queues, and Google integrations.

Configure these server values before building/deploying this frontend:

- `LARAVEL_API_BASE_URL`: reachable Laravel origin, without `/api`.
- `NEXT_PUBLIC_SITE_URL`: exact public frontend origin, including the port in development.
- `SEO_RELAY_SECRET`: the same strong secret configured on Laravel; never prefix it with `NEXT_PUBLIC_`.
- `REVALIDATION_SECRET`: match Laravel's existing `NEXT_REVALIDATION_SECRET`.

Migrate/deploy Laravel first. The sitemap needs a successful public SEO manifest during builds and runtime regeneration. A cold upstream outage fails sitemap generation instead of returning an incomplete URL list.

When authorized, run `npm test` and `npm run build`. They were not run during implementation because the project requires explicit permission for these commands. No dependencies were added.

Public changes include managed server metadata/schema, dynamic permanent redirects, a working contact relay, consent-controlled analytics, case-study routes, image-alt data, and browser-based 404 observation reporting. Google credentials and lead data are never sent to the public manifest.
