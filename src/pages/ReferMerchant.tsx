import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { createMerchantReferral } from '@/lib/authService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Globe, Mail, Phone, Loader2, CheckCircle, User, Building2, ShoppingBag } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ORDER_BANDS = [
  { value: 'LESS_THAN_10_LAKH', label: 'Less than ₹10 Lakh' },
  { value: 'BETWEEN_10_AND_30_LAKH', label: '₹10 - ₹30 Lakh' },
  { value: 'BETWEEN_30_AND_70_LAKH', label: '₹30 - ₹70 Lakh' },
  { value: 'MORE_THAN_70_LAKH', label: 'More than ₹70 Lakh' },
];

export default function ReferMerchant() {
  const { partner } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shop_name: '',
    shop_domain: '',
    email: '',
    first_name: '',
    last_name: '',
    monthly_order_value_band: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;

    setLoading(true);
    try {
      await createMerchantReferral({
        partner_id: partner.id,
        shop_name: formData.shop_name,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        role: 'AGENCY_PARTNER',
        monthly_order_value_band: formData.monthly_order_value_band,
        shop_domain: formData.shop_domain,
      });

      toast({
        title: 'Referral submitted!',
        description: 'The merchant has been referred successfully.',
      });
      setFormData({
        shop_name: '',
        shop_domain: '',
        email: '',
        first_name: '',
        last_name: '',
        monthly_order_value_band: '',
      });
    } catch (err: any) {
      toast({
        title: 'Submission failed',
        description: err.message || 'Something went wrong',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!partner) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Refer a Merchant</h1>
          <p className="text-muted-foreground mt-1">
            Refer merchants to Shopflo and earn commissions
          </p>
        </div>

        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              New Merchant Referral
            </CardTitle>
            <CardDescription>Fill in the merchant details below to submit a referral</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="shop_name" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Shop Name
                  </Label>
                  <Input
                    id="shop_name"
                    placeholder="e.g. Nike"
                    value={formData.shop_name}
                    onChange={(e) => updateField('shop_name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shop_domain" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Shop Domain
                  </Label>
                  <Input
                    id="shop_domain"
                    placeholder="e.g. nike.com"
                    value={formData.shop_domain}
                    onChange={(e) => updateField('shop_domain', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="first_name" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    First Name
                  </Label>
                  <Input
                    id="first_name"
                    placeholder="e.g. Air"
                    value={formData.first_name}
                    onChange={(e) => updateField('first_name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Last Name
                  </Label>
                  <Input
                    id="last_name"
                    placeholder="e.g. Jordan"
                    value={formData.last_name}
                    onChange={(e) => updateField('last_name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="merchant@example.com"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="order_band" className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4" />
                    Monthly Order Value
                  </Label>
                  <Select
                    value={formData.monthly_order_value_band}
                    onValueChange={(v) => updateField('monthly_order_value_band', v)}
                    required
                  >
                    <SelectTrigger id="order_band">
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_BANDS.map((band) => (
                        <SelectItem key={band.value} value={band.value}>
                          {band.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full md:w-auto">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Referral
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
