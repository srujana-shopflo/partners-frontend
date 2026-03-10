
-- Create invoices table
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  commission_id uuid REFERENCES public.commissions(id) ON DELETE SET NULL,
  invoice_number text NOT NULL,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  type text NOT NULL DEFAULT 'uploaded', -- 'uploaded' or 'generated'
  file_url text,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- RLS: Partners can view their own invoices
CREATE POLICY "Partners can view their own invoices"
  ON public.invoices FOR SELECT TO authenticated
  USING (partner_id IN (SELECT id FROM partners WHERE user_id = auth.uid()));

-- RLS: Partners can insert their own invoices
CREATE POLICY "Partners can insert their own invoices"
  ON public.invoices FOR INSERT TO authenticated
  WITH CHECK (partner_id IN (SELECT id FROM partners WHERE user_id = auth.uid()));

-- RLS: Partners can update their own invoices
CREATE POLICY "Partners can update their own invoices"
  ON public.invoices FOR UPDATE TO authenticated
  USING (partner_id IN (SELECT id FROM partners WHERE user_id = auth.uid()));

-- Create storage bucket for invoice files
INSERT INTO storage.buckets (id, name, public) VALUES ('invoices', 'invoices', false);

-- Storage RLS: Partners can upload their own invoices
CREATE POLICY "Partners can upload invoices"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'invoices' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Storage RLS: Partners can view their own invoices
CREATE POLICY "Partners can view their invoices"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'invoices' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Add updated_at trigger
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
