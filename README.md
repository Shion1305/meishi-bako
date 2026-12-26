# Meishi Bako

A self-hosted business card directory built with Next.js and Go. The goal is to keep the original cards, contact profiles and the story of each meeting together on a server you control.

**Current milestone · M0** — An interactive preview with 18 fictional contacts. Search for `Kyoto courtyard`, open a profile, filter by company or location, try the sample review flow or star a contact. Changes reset on reload. The preview has no accounts, persistent storage, uploads, live OCR or contact imports. Keep real contact data out of this build.

[Product plan](docs/product-plan.md) · [Competitive research](docs/competitive-research.md) · [OpenAPI contract](api/openapi.yaml)

![Preview of the directory with fictional business cards](docs/preview.png)

## Run with Docker Compose

From the repository root, run the following command.

```sh
docker compose up --build --wait
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Only the Next.js port is published and it binds to loopback. Go runs on the private Compose network. Set `WEB_PORT` to change the host port. Keep this unauthenticated preview on the local machine.

```sh
docker compose ps
docker compose logs -f
docker compose down
```

## Develop locally

Use Node.js 24 or later, pnpm 12.23.0 and Go 1.26. The workspace pins pnpm in the root package manifest. On Node 24, `corepack enable` makes its pnpm shim available if needed. Go manages its own module.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The web app listens on [127.0.0.1:3000](http://127.0.0.1:3000). The API listens on [127.0.0.1:8080](http://127.0.0.1:8080/readyz). Stop both with Ctrl+C. To change the API address, set `API_ADDR` for Go and the corresponding server-side `API_ORIGIN` URL for Next.js. The browser does not need direct API access.

| Command | Purpose |
| --- | --- |
| `pnpm dev:api` / `pnpm dev:web` | Start individual processes. Restart Go after editing embedded data. |
| `pnpm generate` | Regenerate TypeScript definitions after editing the API contract. |
| `pnpm check` | Check generated types and the embedded fixture, lint, run Go vet, type-check Next.js and run Go tests with the race detector. |
| `pnpm build` | Build the Go binary under `bin/` and standalone Next.js output under `apps/web/.next/`. |
| `pnpm test:e2e` | Run browser checks. Starts the development servers if needed. Set `E2E_BASE_URL` to target a running deployment. |

Install Chromium once for the browser suite. Linux hosts may need Playwright's `--with-deps` option.

```sh
pnpm --filter @meishi-bako/web exec playwright install --only-shell chromium
pnpm test:e2e
```

## Repository map

- [apps/web](apps/web) contains the App Router UI, original sample card artwork and Playwright tests. A server component fetches the preview from Go. Search and sorting operate on the small sample in memory.
- [apps/api](apps/api) contains the Go HTTP server, its handler tests and synthetic data. It serves `GET /healthz`, `GET /readyz` and `GET /api/v1/preview`. Both probes check the process while there are no external dependencies.
- [api](api) contains the OpenAPI definition and a compile-time check against the embedded response.
- [compose.yaml](compose.yaml) builds both services. [CI](.github/workflows/ci.yml) checks the contract, builds the containers, exercises the production UI and tests the API outage state.

## Project status

Development is private while the foundation is taking shape. The project is intended for open-source release. A project license has yet to be selected. Third-party components retain their respective licenses, including [DM Sans](apps/web/public/dm-sans-license.txt).
