
-- Add billing/business fields to partners table
ALTER TABLE public.partners
  ADD COLUMN gst_number text DEFAULT NULL,
  ADD COLUMN pan_number text DEFAULT NULL,
  ADD COLUMN business_legal_name text DEFAULT NULL,
  ADD COLUMN business_address text DEFAULT NULL,
  ADD COLUMN bank_account_number text DEFAULT NULL,
  ADD COLUMN bank_ifsc_code text DEFAULT NULL,
  ADD COLUMN bank_name text DEFAULT NULL,
  ADD COLUMN bank_beneficiary_name text DEFAULT NULL;
