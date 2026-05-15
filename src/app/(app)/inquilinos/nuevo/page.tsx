import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TenantForm } from "../tenant-form";

export const metadata = { title: "Nuevo inquilino" };

export default function NuevoInquilinoPage() {
  return (
    <section className="px-4 py-6 space-y-6">
      <Link
        href="/inquilinos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Inquilinos
      </Link>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Nuevo inquilino
        </h1>
      </header>

      <TenantForm />
    </section>
  );
}
