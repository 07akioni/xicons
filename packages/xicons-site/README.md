# xicons site

## Build

Run from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter xicons run init
pnpm run build:cloudflare
```

The static site is written to `packages/xicons-site/site`.
Site icon loaders share one dynamic chunk per 4 icons within each icon set.
The build fails above 10,000 chunks, 20,000 files, or 25 MiB per generated asset.
Icons load as their rows become visible.

## Cloudflare Pages

Deploy `packages/xicons-site/site` to the existing `xicons` Pages project
with Wrangler:

```sh
npx wrangler@4 login --scopes account:read user:read pages:write
npx wrangler@4 pages deploy packages/xicons-site/site --project-name=xicons --branch=main
```

`main` is the production branch. The production domain is
<https://xicons.org>, and the Pages deployment URL is <https://xicons.pages.dev>.
Cloudflare DNS routes the apex and `www` to `xicons.pages.dev` through proxied
CNAME records. Both domains are registered with the Pages project.

`www.xicons.org` redirects to `https://xicons.org` with HTTP 301, preserving
the path and query string. The redirect excludes `/.well-known/acme-challenge/`
so Pages can validate and renew certificates.

Cloudflare documents a 1,000-file limit for dashboard uploads and a
20,000-file limit for Wrangler uploads, with a 25 MiB limit per file:
<https://developers.cloudflare.com/pages/get-started/direct-upload/#limits>.
Use Wrangler for this site's build output.
