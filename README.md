# Dirty Hard MCP

Landing page for **Dirty Hard MCP** — human-in-the-loop MCP server untuk pekerjaan "kasar" & birokrasi lapangan di Indonesia (SIM, PT/CV, Samsat, Imigrasi, Dukcapil, BPN, legalisir basah).

## Local Development

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
pnpm start
```

## Endpoints

- `/` — Landing page
- `/ver` — Deploy version info
- `POST /api/waitlist` — Waitlist signup (uses Turso when `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` are set; falls back to local confirmation mode otherwise)
