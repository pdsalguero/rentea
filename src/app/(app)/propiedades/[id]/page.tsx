import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyForm } from "../property-form";
import { getProperty } from "@/server/properties/repository";
import { deleteProperty } from "@/server/properties/actions";

export const metadata = { title: "Editar propiedad" };

export default async function PropiedadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();

  return (
    <section className="px-4 py-6 space-y-6">
      <Link
        href="/propiedades"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Propiedades
      </Link>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          {property.alias}
        </h1>
      </header>

      <PropertyForm property={property} />

      <form action={deleteProperty} className="pt-4 border-t">
        <input type="hidden" name="id" value={property.id} />
        <Button type="submit" variant="outline" className="w-full">
          <Trash2 /> Eliminar propiedad
        </Button>
      </form>
    </section>
  );
}
