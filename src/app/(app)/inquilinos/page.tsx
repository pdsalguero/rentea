import Link from "next/link";
import { Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listTenants } from "@/server/tenants/repository";

export const metadata = { title: "Inquilinos" };

export default async function InquilinosPage() {
  const tenants = await listTenants();

  return (
    <section className="px-4 py-6 space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Inquilinos</h1>
        <Button asChild size="sm">
          <Link href="/inquilinos/nuevo">
            <Plus /> Nuevo
          </Link>
        </Button>
      </header>

      {tenants.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <UserRound className="size-10 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Todavía no tenés inquilinos cargados.
            </p>
            <Button asChild>
              <Link href="/inquilinos/nuevo">Crear el primero</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {tenants.map((t) => (
            <li key={t.id}>
              <Link href={`/inquilinos/${t.id}`} className="block">
                <Card className="transition-colors hover:bg-accent">
                  <CardContent className="py-4 space-y-1">
                    <p className="font-medium">{t.full_name}</p>
                    {(t.dni || t.phone) && (
                      <p className="text-sm text-muted-foreground">
                        {[t.dni && `DNI ${t.dni}`, t.phone]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
