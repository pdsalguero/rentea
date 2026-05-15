import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PropertyForm } from "../property-form";

export const metadata = { title: "Nueva propiedad" };

export default function NuevaPropiedadPage() {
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
          Nueva propiedad
        </h1>
      </header>

      <PropertyForm />
    </section>
  );
}
