import Link from "next/link";
import { Plus, Home as HomeIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listProperties } from "@/server/properties/repository";

export const metadata = { title: "Propiedades" };

export default async function PropiedadesPage() {
  const properties = await listProperties();

  return (
    <section className="px-4 py-6 space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Propiedades</h1>
        <Button asChild size="sm">
          <Link href="/propiedades/nueva">
            <Plus /> Nueva
          </Link>
        </Button>
      </header>

      {properties.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <HomeIcon className="size-10 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Todavía no cargaste ninguna propiedad.
            </p>
            <Button asChild>
              <Link href="/propiedades/nueva">Crear la primera</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {properties.map((p) => (
            <li key={p.id}>
              <Link href={`/propiedades/${p.id}`} className="block">
                <Card className="transition-colors hover:bg-accent">
                  <CardContent className="py-4 space-y-1">
                    <p className="font-medium">{p.alias}</p>
                    {(p.street || p.city) && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="size-3.5" />
                        {[p.street, p.number, p.unit, p.city]
                          .filter(Boolean)
                          .join(" ")}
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
