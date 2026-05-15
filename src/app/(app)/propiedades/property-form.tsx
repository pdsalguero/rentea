"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createProperty,
  updateProperty,
  type FormState,
} from "@/server/properties/actions";
import type { Property } from "@/server/properties/schemas";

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

export function PropertyForm({ property }: { property?: Property }) {
  const action = property ? updateProperty : createProperty;
  const [state, formAction] = useActionState(action, initialState);
  const fieldErrors = state.status === "error" ? state.fieldErrors ?? {} : {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {property && <input type="hidden" name="id" value={property.id} />}

      <Field
        label="Alias *"
        name="alias"
        defaultValue={property?.alias}
        error={fieldErrors.alias}
        placeholder="Depto Palermo, Local Av. Cabildo..."
        required
        autoFocus
      />

      <div className="grid grid-cols-[1fr_5rem] gap-3">
        <Field
          label="Calle"
          name="street"
          defaultValue={property?.street ?? ""}
          error={fieldErrors.street}
          placeholder="Honduras"
        />
        <Field
          label="Número"
          name="number"
          defaultValue={property?.number ?? ""}
          error={fieldErrors.number}
          placeholder="4500"
        />
      </div>

      <Field
        label="Piso / unidad"
        name="unit"
        defaultValue={property?.unit ?? ""}
        error={fieldErrors.unit}
        placeholder="3°B"
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Ciudad"
          name="city"
          defaultValue={property?.city ?? ""}
          error={fieldErrors.city}
          placeholder="CABA"
        />
        <Field
          label="Provincia"
          name="province"
          defaultValue={property?.province ?? ""}
          error={fieldErrors.province}
          placeholder="CABA"
        />
      </div>

      <Field
        label="Código postal"
        name="postal_code"
        defaultValue={property?.postal_code ?? ""}
        error={fieldErrors.postal_code}
        placeholder="C1414"
      />

      <div className="space-y-2">
        <Label htmlFor="notes">Notas</Label>
        <Textarea
          id="notes"
          name="notes"
          defaultValue={property?.notes ?? ""}
          placeholder="Detalles que quieras recordar..."
          rows={3}
        />
      </div>

      {state.status === "error" && !Object.keys(fieldErrors).length && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}

      <SubmitButton label={property ? "Guardar cambios" : "Crear propiedad"} />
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
}: {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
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
