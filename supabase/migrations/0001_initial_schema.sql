-- Rentea — Initial schema (Fase 0)
-- Base entities for the residential core + module extension tables.
-- RLS policies live in 0002_rls_policies.sql.

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────
-- profiles (1:1 con auth.users)
-- ─────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  dni text,
  cuit text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- user_modules — feature flags por usuario
-- ─────────────────────────────────────────────────────────
create table if not exists user_modules (
  user_id uuid primary key references profiles(id) on delete cascade,
  commercial_enabled boolean not null default false,
  short_stay_enabled boolean not null default false,
  whatsapp_assistant_enabled boolean not null default false,
  mp_integrated boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- properties — propiedades del propietario
-- ─────────────────────────────────────────────────────────
create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  alias text not null,
  street text,
  number text,
  unit text,
  city text,
  province text,
  postal_code text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_properties_owner on properties(owner_id);

-- ─────────────────────────────────────────────────────────
-- tenants — inquilinos
-- ─────────────────────────────────────────────────────────
create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  full_name text not null,
  dni text,
  cuit text,
  phone text,
  email text,
  pin text, -- PIN para portal del inquilino
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_tenants_owner on tenants(owner_id);

-- ─────────────────────────────────────────────────────────
-- contracts — núcleo del modelo
-- ─────────────────────────────────────────────────────────
create table if not exists contracts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  property_id uuid not null references properties(id) on delete restrict,
  tenant_id uuid not null references tenants(id) on delete restrict,
  modality text not null
    check (modality in ('residential','commercial','short_stay'))
    default 'residential',
  start_date date not null,
  end_date date not null,
  base_amount numeric(14,2) not null,
  currency text not null default 'ARS' check (currency in ('ARS','USD')),
  payment_day smallint not null default 1 check (payment_day between 1 and 28),
  adjustment_kind text not null
    check (adjustment_kind in ('fixed_rate','ipc','icl','uva','manual'))
    default 'manual',
  adjustment_frequency_months smallint not null default 6
    check (adjustment_frequency_months in (1,3,4,6,12)),
  fixed_rate_pct numeric(7,4),
  late_fee_kind text not null
    check (late_fee_kind in ('daily_rate','flat','none'))
    default 'daily_rate',
  late_fee_value numeric(7,4) default 0,
  grace_period_days smallint not null default 0,
  status text not null
    check (status in ('draft','active','ended','cancelled'))
    default 'draft',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_contracts_owner on contracts(owner_id);
create index if not exists idx_contracts_property on contracts(property_id);
create index if not exists idx_contracts_tenant on contracts(tenant_id);
create index if not exists idx_contracts_status on contracts(status);

-- ─────────────────────────────────────────────────────────
-- adjustments — historial de ajustes aplicados
-- ─────────────────────────────────────────────────────────
create table if not exists adjustments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references contracts(id) on delete cascade,
  applied_on date not null,
  previous_amount numeric(14,2) not null,
  new_amount numeric(14,2) not null,
  index_used text,
  index_value numeric(14,6),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_adjustments_contract on adjustments(contract_id);

-- ─────────────────────────────────────────────────────────
-- payments — cobros mensuales
-- ─────────────────────────────────────────────────────────
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references contracts(id) on delete cascade,
  owner_id uuid not null references profiles(id) on delete cascade,
  period_year smallint not null,
  period_month smallint not null check (period_month between 1 and 12),
  due_date date not null,
  base_amount numeric(14,2) not null,
  late_fee_amount numeric(14,2) not null default 0,
  extra_amount numeric(14,2) not null default 0,
  total_amount numeric(14,2) generated always as
    (base_amount + late_fee_amount + extra_amount) stored,
  paid_amount numeric(14,2) not null default 0,
  paid_at timestamptz,
  status text not null
    check (status in ('pending','partial','paid','overdue','cancelled'))
    default 'pending',
  payment_method text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (contract_id, period_year, period_month)
);
create index if not exists idx_payments_owner on payments(owner_id);
create index if not exists idx_payments_status on payments(status);
create index if not exists idx_payments_due on payments(due_date);

-- ─────────────────────────────────────────────────────────
-- expenses — gastos del propietario
-- ─────────────────────────────────────────────────────────
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  property_id uuid references properties(id) on delete set null,
  contract_id uuid references contracts(id) on delete set null,
  category text not null,
  amount numeric(14,2) not null,
  paid_on date not null default current_date,
  description text,
  receipt_url text,
  created_at timestamptz not null default now()
);
create index if not exists idx_expenses_owner on expenses(owner_id);

-- ─────────────────────────────────────────────────────────
-- mercadopago_accounts — OAuth por usuario
-- ─────────────────────────────────────────────────────────
create table if not exists mercadopago_accounts (
  user_id uuid primary key references profiles(id) on delete cascade,
  mp_user_id text,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  connected_at timestamptz default now()
);

-- ─────────────────────────────────────────────────────────
-- payment_links — links de Mercado Pago generados
-- ─────────────────────────────────────────────────────────
create table if not exists payment_links (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments(id) on delete cascade,
  mp_preference_id text,
  url text,
  status text,
  created_at timestamptz not null default now()
);
create index if not exists idx_payment_links_payment on payment_links(payment_id);

-- ─────────────────────────────────────────────────────────
-- commercial_extra — módulo Comercial
-- ─────────────────────────────────────────────────────────
create table if not exists commercial_extra (
  contract_id uuid primary key references contracts(id) on delete cascade,
  iva_rate numeric(5,2) not null default 21.00,
  iva_included boolean not null default false,
  key_money_schedule jsonb,
  invoice_type text check (invoice_type in ('A','B','C'))
);

-- ─────────────────────────────────────────────────────────
-- short_stay_extra — módulo Temporario larga estadía
-- ─────────────────────────────────────────────────────────
create table if not exists short_stay_extra (
  contract_id uuid primary key references contracts(id) on delete cascade,
  check_in_date date,
  check_out_date date,
  daily_rate numeric(14,2),
  weekly_rate numeric(14,2),
  monthly_rate numeric(14,2),
  cleaning_fee numeric(14,2),
  seasons jsonb,
  calendar_sync_url text
);

-- ─────────────────────────────────────────────────────────
-- calendar_blocks — bloqueos para temporario
-- ─────────────────────────────────────────────────────────
create table if not exists calendar_blocks (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  source text check (source in ('manual','airbnb','booking','contract')),
  contract_id uuid references contracts(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_calendar_blocks_property on calendar_blocks(property_id);

-- ─────────────────────────────────────────────────────────
-- assistant_conversations + assistant_messages (Asistente WhatsApp)
-- ─────────────────────────────────────────────────────────
create table if not exists assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid references contracts(id) on delete set null,
  owner_id uuid references profiles(id) on delete cascade,
  participant_role text not null check (participant_role in ('owner','tenant')),
  phone text not null,
  last_message_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_asst_convs_owner on assistant_conversations(owner_id);
create index if not exists idx_asst_convs_phone on assistant_conversations(phone);

create table if not exists assistant_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references assistant_conversations(id) on delete cascade,
  direction text not null check (direction in ('in','out')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_asst_msgs_conv on assistant_messages(conversation_id);

-- ─────────────────────────────────────────────────────────
-- updated_at trigger
-- ─────────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  for t in select unnest(array[
    'profiles','user_modules','properties','tenants',
    'contracts','payments'
  ])
  loop
    execute format(
      'drop trigger if exists trg_%1$I_updated_at on %1$I;
       create trigger trg_%1$I_updated_at before update on %1$I
       for each row execute function set_updated_at();',
      t
    );
  end loop;
end $$;
