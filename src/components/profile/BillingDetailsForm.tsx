import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Loader2, Receipt, Landmark, CreditCard, Hash } from 'lucide-react';

interface BillingDetailsFormProps {
  partner: {
    id: string;
    gst_number?: string | null;
    pan_number?: string | null;
    business_legal_name?: string | null;
    business_address?: string | null;
    bank_account_number?: string | null;
    bank_ifsc_code?: string | null;
    bank_name?: string | null;
    bank_beneficiary_name?: string | null;
  };
  onSaved: () => Promise<void>;
}

export function BillingDetailsForm({ partner, onSaved }: BillingDetailsFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    gst_number: partner.gst_number || '',
    pan_number: partner.pan_number || '',
    business_legal_name: partner.business_legal_name || '',
    business_address: partner.business_address || '',
    bank_account_number: partner.bank_account_number || '',
    bank_ifsc_code: partner.bank_ifsc_code || '',
    bank_name: partner.bank_name || '',
    bank_beneficiary_name: partner.bank_beneficiary_name || '',
  });

  useEffect(() => {
    setFormData({
      gst_number: partner.gst_number || '',
      pan_number: partner.pan_number || '',
      business_legal_name: partner.business_legal_name || '',
      business_address: partner.business_address || '',
      bank_account_number: partner.bank_account_number || '',
      bank_ifsc_code: partner.bank_ifsc_code || '',
      bank_name: partner.bank_name || '',
      bank_beneficiary_name: partner.bank_beneficiary_name || '',
    });
  }, [partner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('partners')
      .update({
        gst_number: formData.gst_number || null,
        pan_number: formData.pan_number || null,
        business_legal_name: formData.business_legal_name || null,
        business_address: formData.business_address || null,
        bank_account_number: formData.bank_account_number || null,
        bank_ifsc_code: formData.bank_ifsc_code || null,
        bank_name: formData.bank_name || null,
        bank_beneficiary_name: formData.bank_beneficiary_name || null,
      })
      .eq('id', partner.id);

    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
    } else {
      await onSaved();
      toast({ title: 'Billing details updated', description: 'Your billing information has been saved.' });
    }
    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Billing & Business Details
        </CardTitle>
        <CardDescription>
          Required for invoice generation and commission payouts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Business Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="businessLegalName" className="flex items-center gap-2">
                  <Landmark className="h-4 w-4" /> Business Legal Name
                </Label>
                <Input
                  id="businessLegalName"
                  value={formData.business_legal_name}
                  onChange={(e) => updateField('business_legal_name', e.target.value)}
                  placeholder="ABC Technologies Pvt Ltd"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstNumber" className="flex items-center gap-2">
                  <Hash className="h-4 w-4" /> GST Number
                </Label>
                <Input
                  id="gstNumber"
                  value={formData.gst_number}
                  onChange={(e) => updateField('gst_number', e.target.value.toUpperCase())}
                  placeholder="22AAAAA0000A1Z5"
                  maxLength={15}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="panNumber" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" /> PAN Number
                </Label>
                <Input
                  id="panNumber"
                  value={formData.pan_number}
                  onChange={(e) => updateField('pan_number', e.target.value.toUpperCase())}
                  placeholder="AAAAA0000A"
                  maxLength={10}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="businessAddress">Business Address</Label>
                <Textarea
                  id="businessAddress"
                  value={formData.business_address}
                  onChange={(e) => updateField('business_address', e.target.value)}
                  placeholder="Full registered business address"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Bank Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="bankBeneficiaryName">Beneficiary Name</Label>
                <Input
                  id="bankBeneficiaryName"
                  value={formData.bank_beneficiary_name}
                  onChange={(e) => updateField('bank_beneficiary_name', e.target.value)}
                  placeholder="Name as per bank account"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  value={formData.bank_name}
                  onChange={(e) => updateField('bank_name', e.target.value)}
                  placeholder="HDFC Bank"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankAccountNumber">Account Number</Label>
                <Input
                  id="bankAccountNumber"
                  value={formData.bank_account_number}
                  onChange={(e) => updateField('bank_account_number', e.target.value)}
                  placeholder="XXXXXXXXXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankIfscCode">IFSC Code</Label>
                <Input
                  id="bankIfscCode"
                  value={formData.bank_ifsc_code}
                  onChange={(e) => updateField('bank_ifsc_code', e.target.value.toUpperCase())}
                  placeholder="HDFC0001234"
                  maxLength={11}
                />
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Billing Details
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
