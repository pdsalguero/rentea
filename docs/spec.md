# Rentea — Spec-Driven Development

> Plataforma de gestión de alquileres mobile-first para propietarios individuales, con expansión a alquileres comerciales y temporarios de larga estadía.

## 1. Posicionamiento

**Para quién:** propietarios individuales con 1 a 10 propiedades en alquiler. Argentinos 35–65 años, no técnicos, hoy en Excel.

**Promesa:** "Gestioná tus alquileres desde el celular en menos tiempo del que tardás en mandar un mensaje. Sin Excel, sin papeles, sin dolores de cabeza con los aumentos."

**Diferenciales vs. Barreeo / Inmosoft / OrdenProp:**
1. 100% mobile-first
2. Onboarding <3 min
3. Cobro automático con Mercado Pago
4. Asistente IA por WhatsApp
5. Pricing accesible (free hasta 1 contrato)
6. 3 modalidades en una sola app (residencial, comercial, temporario larga estadía)

## 2. Segmentos y módulos

- **Núcleo común** (residencial estándar): base para todos.
- **Módulo Comercial** (activable): IVA, llave en cuotas, ARCA, factura A/B/C, garantías corporativas.
- **Módulo Temporario Larga Estadía** (activable): contratos por días/semanas, tarifas dinámicas por temporada, check-in/out, calendar sync iCal, reportes de ocupación.

## 3. Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Diseño | Mobile-first, PWA instalable |
| DB & Auth | Supabase (Postgres + Auth + RLS + Storage) |
| Hosting | Railway |
| Pagos | Mercado Pago |
| Notificaciones | WhatsApp Cloud API + Resend |
| IA | OpenAI o Anthropic |
| Cron | Railway Cron + Supabase pg_cron |
| Índices oficiales | INDEC API + BCRA API |
| Facturación | ARCA / AFIP (módulo Comercial) |
| Validación | Zod |
| Tests | Vitest + Playwright |

## 4. Arquitectura

- PWA con instalación en home, soporte offline básico.
- Server Actions para toda lógica sensible.
- RLS por `user_id` en todas las tablas.
- Módulos activables por feature flag por usuario (`user_modules`).

## 5. Modelo de datos

Ver migraciones en [`supabase/migrations/`](../supabase/migrations/). Entidades principales:

- `profiles`, `user_modules`
- `properties`, `tenants`, `contracts`
- `payments`, `adjustments`, `expenses`
- `mercadopago_accounts`, `payment_links`
- `commercial_extra` (módulo)
- `short_stay_extra`, `calendar_blocks` (módulo)
- `assistant_conversations`, `assistant_messages` (asistente IA)

## 6. Funcionalidades clave

- **Onboarding express:** registro OTP + wizard de 4 pantallas, valores por defecto inteligentes, escaneo de PDF con IA opcional. **Aceptación:** usuario sin entrenamiento carga un contrato en <3 minutos.
- **Mobile-first:** todo se ve en 360px de ancho, bottom-tab (Inicio/Contratos/Cobros/Más), PWA, modo oscuro.
- **Núcleo residencial:** contratos, generación automática de cobros, ajustes (IPC/ICL/UVA/fijo/manual), punitorios, gastos, portal del inquilino.
- **Mercado Pago:** OAuth, link de pago por WhatsApp, webhook confirma pago, débito automático opcional, comisión configurable.
- **Portal del inquilino:** público con DNI + PIN, próximo pago + botón "Pagar ahora" + historial.
- **Asistente WhatsApp:** inquilino consulta monto/próximo aumento/link de pago; propietario consulta deudas/resumen/anota gastos.
- **Notificaciones:** WhatsApp 3 días antes, día del vencimiento, atrasos, confirmaciones.

## 7. Roadmap

| Fase | Semanas | Foco |
|---|---|---|
| 0 — Setup | 1 | Proyecto + Supabase + PWA + CI |
| 1 — MVP Residencial | 2–8 | Onboarding, contratos, cobros, ajustes manuales/fijos, punitorios, portal, gastos, WhatsApp básico |
| 2 — Integraciones críticas | 9–12 | Mercado Pago full, IPC/ICL/BCRA, plantillas WhatsApp |
| 3 — Diferenciadores IA | 13–16 | Carga de contrato por foto/PDF, asistente WhatsApp, dashboard |
| 4 — Módulo Comercial | 17–22 | Toggle, IVA, llave, ARCA |
| 5 — Módulo Temporario | 23–30 | Calendario, tarifas dinámicas, check-in/out, iCal |

## 8. Pricing

| Plan | Propiedades | Precio/mes |
|---|---|---|
| Gratis | 1, features básicas | $0 + 0.5% comisión MP |
| Solo | hasta 3 | $3.500 |
| Plus | hasta 10 | $9.500 |
| Pro | ilimitado + 1 módulo extra incluido | $19.500 |

## 9. Convenciones

- TypeScript estricto.
- Server Actions agrupadas por dominio en `src/server/<dominio>/`.
- Zod en cada Server Action: primera línea es `schema.parse(input)`.
- RLS activo en todas las tablas, siempre.
- Tests obligatorios en módulo financiero (cálculo de cobros, ajustes, punitorios).
- Conventional Commits.

## 10. Reglas para Claude Code

1. Trabajar fase por fase, sin saltear.
2. Antes de feature nueva: plan corto → aprobación → implementación.
3. Tests obligatorios en módulo financiero.
4. MVP prioridad absoluta: `registro → contrato → cobro pagado por inquilino → registrado automáticamente` end-to-end.
5. Preguntar ante ambigüedad.
6. Bundle pequeño y performance mobile como prioridad.
