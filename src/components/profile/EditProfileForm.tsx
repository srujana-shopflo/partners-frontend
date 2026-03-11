import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { User, Mail, Phone, Building2, Briefcase, Loader2, MapPin } from 'lucide-react';

const agencyTypes = [
  { value: 'shopify_website_developer', label: 'Shopify Website Developer' },
  { value: 'cro', label: 'CROs' },
  { value: 'marketing_and_ads', label: 'Marketing and Ads' },
] as const;

interface EditProfileFormProps {
  partner: {
    id: string;
    name: string;
    email: string;
    phone: string;
    total_brands?: number;
    agency_type?: string;
    hq_location?: string | null;
  };
  onSaved: () => Promise<void>;
}

export function EditProfileForm({ partner, onSaved }: EditProfileFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: partner.name || '',
    phone: partner.phone || '',
    total_brands: partner.total_brands?.toString() || '',
    agency_type: partner.agency_type || '',
    hq_location: partner.hq_location || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('partners')
      .update({
        name: formData.name,
        phone: formData.phone,
        total_brands: parseInt(formData.total_brands) || 0,
        agency_type: formData.agency_type as 'shopify_website_developer' | 'cro' | 'marketing_and_ads',
        hq_location: formData.hq_location || null,
      })
      .eq('id', partner.id);

    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
    } else {
      await onSaved();
      toast({ title: 'Profile updated', description: 'Your profile has been successfully updated.' });
    }
    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>Update your partner information</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" /> Full Name
              </Label>
              <Input id="name" value={formData.name} onChange={(e) => updateField('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> Email
              </Label>
              <Input id="email" value={partner.email} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> Phone Number
              </Label>
              <Input id="phone" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalBrands" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Total Brands Working With
              </Label>
              <Input id="totalBrands" type="number" min="0" value={formData.total_brands} onChange={(e) => updateField('total_brands', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hqLocation" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> HQ Location
              </Label>
              <Input id="hqLocation" value={formData.hq_location} onChange={(e) => updateField('hq_location', e.target.value)} placeholder="Mumbai, India" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="agencyType" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" /> Type of Agency
              </Label>
              <Select value={formData.agency_type} onValueChange={(value) => updateField('agency_type', value)}>
                <SelectTrigger><SelectValue placeholder="Select agency type" /></SelectTrigger>
                <SelectContent>
                  {agencyTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
