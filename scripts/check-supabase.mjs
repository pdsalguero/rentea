// Smoke test contra Supabase: valida que las creds funcionen y las migraciones se aplicaron.
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anon || !service) {
  console.error("❌ Falta alguna env var en .env.local");
  process.exit(1);
}

const sb = createClient(url, service);

const expected = [
  "profiles",
  "user_modules",
  "properties",
  "tenants",
  "contracts",
  "adjustments",
  "payments",
  "expenses",
  "mercadopago_accounts",
  "payment_links",
  "commercial_extra",
  "short_stay_extra",
  "calendar_blocks",
  "assistant_conversations",
  "assistant_messages",
];

let allOk = true;
for (const table of expected) {
  const { error } = await sb.from(table).select("*", { count: "exact", head: true });
  if (error) {
    console.log(`❌ ${table}: ${error.message}`);
    allOk = false;
  } else {
    console.log(`✓ ${table}`);
  }
}

process.exit(allOk ? 0 : 1);
