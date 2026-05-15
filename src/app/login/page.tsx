import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export const metadata = { title: "Ingresar" };

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/");

  return (
    <section className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-screen-sm mx-auto w-full">
      <div className="w-full space-y-8">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Bienvenido a Rentea
          </h1>
          <p className="text-sm text-muted-foreground">
            Ingresá tu email y te mandamos un link para entrar.
          </p>
        </header>

        <LoginForm />

        <p className="text-xs text-muted-foreground text-center">
          Al continuar aceptás los términos del servicio.
        </p>
      </div>
    </section>
  );
}
