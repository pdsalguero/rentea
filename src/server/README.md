# Server domain modules

Una carpeta por dominio. Cada Server Action vive en `actions.ts`, las validaciones Zod en `schemas.ts`, los queries SQL/Supabase en `repository.ts`, y la lógica pura testeable en `service.ts`.

```
server/
├── auth/          (registro OTP, sesión)
├── properties/    (CRUD propiedades)
├── tenants/       (CRUD inquilinos)
├── contracts/     (CRUD contratos + activación)
├── payments/      (generación y registro de cobros)
├── expenses/      (gastos del propietario)
├── adjustments/   (ajustes IPC/ICL/UVA/fijo) — Fase 2
├── mercadopago/   (OAuth + checkout + webhook) — Fase 2
├── whatsapp/      (envío de mensajes y plantillas) — Fase 1/2
├── assistant/     (asistente IA) — Fase 3
└── indices/       (cron INDEC + BCRA) — Fase 2
```

**Regla de oro:** toda Server Action empieza con `actionSchema.parse(input)`. RLS es la segunda barrera, no la única.
