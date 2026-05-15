"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createTenant,
  updateTenant,
  type FormState,
} from "@/server/tenants/actions";
import type { Tenant } from "@/server/tenants/schemas";

const initialState: FormState = { status: "idle" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending && <Loader2 className="animate-spin" />}
      {pending ? "Guardando…" : label}
    </Button>
  );
}

export function TenantForm({ tenant }: { tenant?: Tenant }) {
  const action = tenant ? updateTenant : createTenant;
  const [state, formAction] = useActionState(action, initialState);
  const fieldErrors = state.status === "error" ? state.fieldErrors ?? {} : {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {tenant && <input type="hidden" name="id" value={tenant.id} />}

      <Field
        label="Nombre completo *"
        name="full_name"
        defaultValue={tenant?.full_name}
        error={fieldErrors.full_name}
        placeholder="Juan Pérez"
        required
        autoFocus
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="DNI"
          name="dni"
          defaultValue={tenant?.dni ?? ""}
          error={fieldErrors.dni}
          placeholder="30123456"
          inputMode="numeric"
        />
        <Field
          label="CUIT"
          name="cuit"
          defaultValue={tenant?.cuit ?? ""}
          error={fieldErrors.cuit}
          placeholder="20-30123456-9"
        />
      </div>

      <Field
        label="Teléfono"
        name="phone"
        defaultValue={tenant?.phone ?? ""}
        error={fieldErrors.phone}
        placeholder="+54 9 11 1234-5678"
        type="tel"
      />

      <Field
        label="Email"
        name="email"
        defaultValue={tenant?.email ?? ""}
        error={fieldErrors.email}
        placeholder="juan@email.com"
        type="email"
        inputMode="email"
      />

      {state.status === "error" && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}

      <SubmitButton label={tenant ? "Guardar cambios" : "Crear inquilino"} />
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  error,
  placeholder,
  required,
  autoFocus,
  type = "text",
  inputMode,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  autoFocus?: boolean;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        inputMode={inputMode}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        autoFocus={autoFocus}
        aria-invalid={!!error || undefined}
      />
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
