-- Add invoiced_value column to commissions
ALTER TABLE public.commissions ADD COLUMN invoiced_value NUMERIC NOT NULL DEFAULT 0;

-- Update existing commissions: if amount is the commission (10%), calculate invoiced_value = amount * 10
UPDATE public.commissions SET invoiced_value = amount * 10;