-- Create shipments table
create table if not exists public.shipments (
    shipment_id text primary key,
    created_at timestamptz not null default now(),
    status text not null default 'INGESTED',
    overall_risk_score text not null default 'LOW',
    current_node text not null default 'Document Extraction',
    product_description text,
    shipper_name text,
    consignee_name text,
    discrepancy_count integer not null default 0,
    files_json jsonb not null default '{}'::jsonb,
    extracted_data_json jsonb,
    audit_report_json jsonb,
    hs_result_json jsonb,
    sanctions_result_json jsonb,
    approval_record_json jsonb,
    customs_xml text,
    updated_at timestamptz not null default now()
);

create index if not exists idx_shipments_created_at_desc
    on public.shipments (created_at desc);

-- Create audit_logs table
create table if not exists public.audit_logs (
    id text primary key,
    shipment_id text not null references public.shipments (shipment_id) on delete cascade,
    timestamp timestamptz not null default now(),
    action text not null,
    agent text not null,
    description text not null,
    metadata_json jsonb not null default '{}'::jsonb
);

create index if not exists idx_audit_logs_shipment_timestamp
    on public.audit_logs (shipment_id, timestamp asc);

-- Enable Row Level Security (backend connects with secret/service_role key; public anon/authenticated have no direct access)
alter table public.shipments enable row level security;
alter table public.audit_logs enable row level security;

revoke all on table public.shipments from anon, authenticated;
revoke all on table public.audit_logs from anon, authenticated;;
