# Rentea

Plataforma mobile-first de gestión de alquileres para propietarios individuales en Argentina.

> Documento de producto: [`docs/spec.md`](docs/spec.md).

## Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **UI:** Tailwind CSS 4 + shadcn/ui (new-york style, OKLCH tokens)
- **Diseño:** mobile-first, PWA instalable, modo oscuro nativo
- **DB & Auth:** Supabase (Postgres + Auth + RLS + Storage)
- **Pagos:** Mercado Pago (Fase 2)
- **Notificaciones:** WhatsApp Cloud API + Resend (Fase 1/2)
- **IA:** OpenAI o Anthropic (Fase 3)
- **Tests:** Vitest + Playwright
- **Hosting:** Railway

## Requisitos

- Node.js 20+ (probado con 24)
- pnpm 9+
- Cuenta Supabase (cuando arranque Fase 1)

## Setup local

```bash
pnpm install
cp .env.example .env.local   # opcional en Fase 0
pnpm dev
```

Abrir http://localhost:3000.

### Comandos

```bash
pnpm dev          # dev server
pnpm typecheck    # TypeScript sin emitir
pnpm lint         # ESLint
pnpm test         # Vitest (unit)
pnpm test:watch   # Vitest watch
pnpm test:e2e     # Playwright (corre dev server)
pnpm build        # build de producción
pnpm start        # corre build
```

## Estructura

```
src/
├── app/                    Next.js App Router pages
│   ├── (rutas)/
│   └── layout.tsx          html + body + BottomTabBar + PwaRegister
├── components/
│   ├── ui/                 shadcn primitives
│   └── navigation/         BottomTabBar
├── lib/
│   ├── env.ts              Zod-validated env (server + client)
│   ├── utils.ts            cn() helper
│   └── supabase/           browser / server / middleware clients
└── server/                 Server Actions agrupadas por dominio
    ├── contracts/
    ├── properties/
    ├── tenants/
    ├── payments/
    └── expenses/

supabase/
├── migrations/             SQL versionadas (0001 schema, 0002 RLS)
├── config.toml             config para `supabase start` local
└── seed.sql

tests/
└── e2e/                    Playwright (Pixel 7 + iPhone 13)

docs/
└── spec.md                 documento canónico del producto
```

## Roadmap

| Fase | Estado | Foco |
|---|---|---|
| 0 — Setup | en curso | Scaffold + Supabase + PWA + CI |
| 1 — MVP Residencial | pendiente | Onboarding, contratos, cobros, portal, gastos |
| 2 — Integraciones | pendiente | Mercado Pago, IPC/ICL/BCRA, WhatsApp |
| 3 — IA | pendiente | Asistente WhatsApp, OCR de contrato |
| 4 — Comercial | pendiente | IVA, ARCA, llave en cuotas |
| 5 — Temporario | pendiente | Calendario, iCal, check-in/out |

Detalle completo en [`docs/spec.md`](docs/spec.md).

## Convenciones

- **TypeScript estricto.** Nada de `any`.
- **Server Actions** por dominio: `schemas.ts` + `repository.ts` + `service.ts` + `actions.ts`.
- **Zod en cada Server Action.** Primera línea: `schema.parse(input)`.
- **RLS siempre activo.** Cada tabla nueva necesita policy en la migración correspondiente.
- **Tests obligatorios** en módulo financiero.
- **Conventional Commits.** Configurado con commitlint + husky.
- **Mobile-first.** Todas las pantallas deben verse perfectas en 360 px.

## Deploy

Railway. Variables de entorno desde `.env.example`. Ver [`railway.toml`](railway.toml).
