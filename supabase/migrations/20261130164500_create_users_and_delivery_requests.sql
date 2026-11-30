-- Create app_users table
create table if not exists public.app_users (
    id text primary key,
    email text unique not null,
    password text not null,
    name text not null,
    role text not null default 'CUSTOMER',
    department text,
    job_title text,
    phone text,
    company text,
    address text,
    employee_id text,
    active boolean not null default true,
    permissions jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_app_users_email on public.app_users (email);

-- Create delivery_requests table
create table if not exists public.delivery_requests (
    id text primary key,
    customer_id text,
    customer_name text not null,
    customer_email text not null,
    customer_phone text,
    company text,
    pickup_json jsonb not null default '{}'::jsonb,
    recipient_json jsonb not null default '{}'::jsonb,
    package_info_json jsonb not null default '{}'::jsonb,
    supporting_docs_json jsonb not null default '[]'::jsonb,
    status text not null default 'Request Submitted',
    assigned_department text,
    assigned_staff_id text,
    linked_shipment_id text,
    submitted_at timestamptz not null default now(),
    notes text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Modify audit_logs so shipment_id is optional and general activity logs are supported
alter table public.audit_logs alter column shipment_id drop not null;
alter table public.audit_logs add column if not exists actor text;
alter table public.audit_logs add column if not exists role text;
alter table public.audit_logs add column if not exists category text;
alter table public.audit_logs add column if not exists entity_id text;

-- Enable RLS
alter table public.app_users enable row level security;
alter table public.delivery_requests enable row level security;

revoke all on table public.app_users from anon, authenticated;
revoke all on table public.delivery_requests from anon, authenticated;
