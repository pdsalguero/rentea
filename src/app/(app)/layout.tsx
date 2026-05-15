import { redirect } from "next/navigation";
import { BottomTabBar } from "@/components/navigation/bottom-tab-bar";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <>
      <main className="flex-1 pb-[calc(4rem+var(--safe-bottom))] max-w-screen-sm mx-auto w-full">
        {children}
      </main>
      <BottomTabBar />
    </>
  );
}
