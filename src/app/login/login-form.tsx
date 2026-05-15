"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  signInWithEmail,
  type SignInState,
} from "@/server/auth/actions";

const initialState: SignInState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" /> Enviando…
        </>
      ) : (
        <>
          <Mail /> Mandame el link
        </>
      )}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(signInWithEmail, initialState);

  if (state.status === "sent") {
    return (
      <div className="rounded-xl border bg-card p-5 text-center space-y-3">
        <CheckCircle2 className="size-8 mx-auto text-foreground" />
        <p className="text-sm">
          Mandamos un link de acceso a <strong>{state.email}</strong>.
        </p>
        <p className="text-xs text-muted-foreground">
          Revisá tu casilla (y la carpeta de spam). Tocá el link desde el mismo
          dispositivo para entrar.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="tu@email.com"
          aria-invalid={state.status === "error" ? true : undefined}
        />
        {state.status === "error" && (
          <p className="text-xs text-destructive" role="alert">
            {state.message}
          </p>
        )}
      </div>

      <SubmitButton />
    </form>
  );
}
