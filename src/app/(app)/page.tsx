import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const displayName =
    user?.user_metadata?.full_name ?? user?.email?.split("@")[0] ?? "👋";

  return (
    <section className="px-4 py-6 space-y-6">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">Hola, {displayName}</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Tus alquileres, simples
        </h1>
      </header>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <p className="text-xs uppercase text-muted-foreground tracking-wide">
          Este mes
        </p>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-3xl font-semibold tabular-nums">$0</span>
          <span className="text-muted-foreground text-sm">cobrado</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Todavía no cargaste contratos.
        </p>
      </div>

      <Button className="w-full" size="lg">
        Cargar mi primer contrato
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        En menos de 3 minutos tenés tu primer contrato listo.
      </p>
    </section>
  );
}
