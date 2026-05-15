import Link from "next/link";
import { Home, UserRound, ChevronRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Más" };

const items = [
  { href: "/propiedades", label: "Propiedades", icon: Home },
  { href: "/inquilinos", label: "Inquilinos", icon: UserRound },
] as const;

export default async function MasPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <section className="px-4 py-6 space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Más</h1>

      <Card className="overflow-hidden">
        <ul className="divide-y">
          {items.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-accent transition-colors"
              >
                <Icon className="size-5 text-muted-foreground" />
                <span className="flex-1 text-sm font-medium">{label}</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-4">
        <p className="text-xs uppercase text-muted-foreground tracking-wide">
          Sesión activa
        </p>
        <p className="mt-1 text-sm font-medium break-all">{user?.email}</p>
      </Card>

      <p className="text-sm text-muted-foreground">
        Próximamente: perfil, módulos activables (Comercial, Temporario),
        integraciones.
      </p>

      <form action="/auth/sign-out" method="POST">
        <Button type="submit" variant="outline" className="w-full">
          <LogOut /> Salir
        </Button>
      </form>
    </section>
  );
}
