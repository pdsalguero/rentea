# Rentea — instrucciones para Claude Code

## Contexto rápido

Plataforma mobile-first de gestión de alquileres para propietarios individuales (1–10 propiedades) en Argentina. Stack: Next.js (App Router) + TypeScript + Tailwind 4 + shadcn/ui + Supabase + Mercado Pago + WhatsApp + Railway.

Documento canónico del producto: [`docs/spec.md`](docs/spec.md).

## Regla de oro

**Mobile-first.** Toda pantalla nueva debe funcionar perfecta en 360 px de ancho antes de pensar en desktop. Usar `max-w-screen-sm` como ancho objetivo. La bottom-tab navigation es global y vive en `src/components/navigation/bottom-tab-bar.tsx`.

## Convenciones de código

- **TypeScript estricto.** Nada de `any`.
- **Server Actions** agrupadas por dominio en `src/server/<dominio>/` con archivos:
  - `schemas.ts` — Zod schemas de input.
  - `repository.ts` — queries Supabase tipadas.
  - `service.ts` — lógica pura (fácil de testear).
  - `actions.ts` — Server Actions; primera línea siempre es `schema.parse(input)`.
- **RLS siempre activo.** Las policies viven en `supabase/migrations/0002_rls_policies.sql`.
- **Tests obligatorios** en todo lo que toca dinero (cálculo de cobros, ajustes IPC/ICL/UVA, punitorios, redondeos). Vitest para unit, Playwright para e2e mobile.
- **Conventional Commits.** `feat:`, `fix:`, `chore:`, etc. Husky + commitlint ya configurados.

## Cómo correr cosas

```bash
pnpm dev          # dev server
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint
pnpm test         # vitest run
pnpm test:e2e     # playwright (corre el dev server automáticamente)
pnpm build        # next build
```

## Antes de cada feature nueva

Proponer un plan corto, esperar aprobación del humano, y recién después implementar. No saltar fases del roadmap (ver `docs/spec.md` sección 7).

## Prioridad absoluta del MVP

End-to-end: **registro → carga de contrato → cobro pagado por inquilino → registrado automáticamente**. Todo lo demás (módulos Comercial/Temporario, asistente IA, dashboard avanzado) es Fase 3+.

## Servicios externos

En Fase 0 todas las variables de entorno son opcionales — la app arranca sin conectarse. Cuando se agregue una integración, validar la env var en `src/lib/env.ts` y solo entonces hacerla requerida.
