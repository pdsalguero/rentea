-- Rentea — Row-Level Security policies (Fase 0)
-- Política base: cada propietario solo ve y modifica sus propios datos.
-- Excepciones:
--   - tenant portal: acceso público por DNI + PIN, manejado vía RPC con SECURITY DEFINER.
--   - asistente WhatsApp: acceso vía webhook con service_role (bypassa RLS).
--   - mercadopago webhook: idem.

-- ─────────────────────────────────────────────────────────
-- Habilitar RLS en todas las tablas
-- ─────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table user_modules enable row level security;
alter table properties enable row level security;
alter table tenants enable row level security;
alter table contracts enable row level security;
alter table adjustments enable row level security;
alter table payments enable row level security;
alter table expenses enable row level security;
alter table mercadopago_accounts enable row level security;
alter table payment_links enable row level security;
alter table commercial_extra enable row level security;
alter table short_stay_extra enable row level security;
alter table calendar_blocks enable row level security;
alter table assistant_conversations enable row level security;
alter table assistant_messages enable row level security;

-- ─────────────────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────────────────
drop policy if exists "profiles_self_select" on profiles;
create policy "profiles_self_select" on profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_self_modify" on profiles;
create policy "profiles_self_modify" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- ─────────────────────────────────────────────────────────
-- user_modules
-- ─────────────────────────────────────────────────────────
drop policy if exists "user_modules_self" on user_modules;
create policy "user_modules_self" on user_modules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────
-- properties / tenants / contracts / adjustments / payments / expenses
-- ─────────────────────────────────────────────────────────
drop policy if exists "properties_owner" on properties;
create policy "properties_owner" on properties
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "tenants_owner" on tenants;
create policy "tenants_owner" on tenants
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "contracts_owner" on contracts;
create policy "contracts_owner" on contracts
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "adjustments_via_contract" on adjustments;
create policy "adjustments_via_contract" on adjustments
  for all using (
    exists (
      select 1 from contracts c
      where c.id = adjustments.contract_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from contracts c
      where c.id = adjustments.contract_id and c.owner_id = auth.uid()
    )
  );

drop policy if exists "payments_owner" on payments;
create policy "payments_owner" on payments
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "expenses_owner" on expenses;
create policy "expenses_owner" on expenses
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ─────────────────────────────────────────────────────────
-- mercadopago_accounts / payment_links
-- ─────────────────────────────────────────────────────────
drop policy if exists "mp_accounts_self" on mercadopago_accounts;
create policy "mp_accounts_self" on mercadopago_accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "payment_links_via_payment" on payment_links;
create policy "payment_links_via_payment" on payment_links
  for all using (
    exists (
      select 1 from payments p
      where p.id = payment_links.payment_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from payments p
      where p.id = payment_links.payment_id and p.owner_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────
-- Módulos Comercial / Temporario
-- ─────────────────────────────────────────────────────────
drop policy if exists "commercial_via_contract" on commercial_extra;
create policy "commercial_via_contract" on commercial_extra
  for all using (
    exists (
      select 1 from contracts c
      where c.id = commercial_extra.contract_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from contracts c
      where c.id = commercial_extra.contract_id and c.owner_id = auth.uid()
    )
  );

drop policy if exists "short_stay_via_contract" on short_stay_extra;
create policy "short_stay_via_contract" on short_stay_extra
  for all using (
    exists (
      select 1 from contracts c
      where c.id = short_stay_extra.contract_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from contracts c
      where c.id = short_stay_extra.contract_id and c.owner_id = auth.uid()
    )
  );

drop policy if exists "calendar_blocks_via_property" on calendar_blocks;
create policy "calendar_blocks_via_property" on calendar_blocks
  for all using (
    exists (
      select 1 from properties p
      where p.id = calendar_blocks.property_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from properties p
      where p.id = calendar_blocks.property_id and p.owner_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────
-- Asistente (acceso vía service_role; usuario solo ve sus propias conv.)
-- ─────────────────────────────────────────────────────────
drop policy if exists "asst_convs_owner" on assistant_conversations;
create policy "asst_convs_owner" on assistant_conversations
  for select using (auth.uid() = owner_id);

drop policy if exists "asst_msgs_via_conv" on assistant_messages;
create policy "asst_msgs_via_conv" on assistant_messages
  for select using (
    exists (
      select 1 from assistant_conversations c
      where c.id = assistant_messages.conversation_id and c.owner_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────
-- Trigger: crear profile + user_modules al confirmar registro
-- ─────────────────────────────────────────────────────────
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, phone)
  values (new.id, new.email, new.phone)
  on conflict (id) do nothing;

  insert into user_modules (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists trg_handle_new_user on auth.users;
create trigger trg_handle_new_user
  after insert on auth.users
  for each row execute function handle_new_user();
