-- Initial Supabase Postgres schema for AI Trade Compliance & Customs Agent
-- Idempotent migration documenting tables used by backend/app/database.py

CREATE TABLE IF NOT EXISTS public.shipments (
    shipment_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    status TEXT NOT NULL,
    overall_risk_score TEXT DEFAULT 'LOW',
    current_node TEXT DEFAULT 'Document Extraction',
    product_description TEXT,
    shipper_name TEXT,
    consignee_name TEXT,
    discrepancy_count INTEGER DEFAULT 0,
    files_json JSONB,
    extracted_data_json JSONB,
    audit_report_json JSONB,
    hs_result_json JSONB,
    sanctions_result_json JSONB,
    approval_record_json JSONB,
    customs_xml TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY,
    shipment_id TEXT NOT NULL REFERENCES public.shipments(shipment_id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    action TEXT NOT NULL,
    agent TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata_json JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_shipments_created_at
    ON public.shipments (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_shipment_timestamp
    ON public.audit_logs (shipment_id, timestamp ASC);

-- Enable RLS on public-schema tables exposed to PostgREST.
-- Backend requests use SUPABASE_SECRET_KEY (service role), bypassing RLS safely.
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
