import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TenantForm } from "../tenant-form";
import { getTenant } from "@/server/tenants/repository";
import { deleteTenant } from "@/server/tenants/actions";

export const metadata = { title: "Editar inquilino" };

export default async function InquilinoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenant = await getTenant(id);
  if (!tenant) notFound();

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
          {tenant.full_name}
        </h1>
      </header>

      <TenantForm tenant={tenant} />

      <form action={deleteTenant} className="pt-4 border-t">
        <input type="hidden" name="id" value={tenant.id} />
        <Button type="submit" variant="outline" className="w-full">
          <Trash2 /> Eliminar inquilino
        </Button>
      </form>
    </section>
  );
}
