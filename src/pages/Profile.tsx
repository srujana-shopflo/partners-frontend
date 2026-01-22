import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { User, Mail, Phone, Building2, Briefcase, Loader2, Check, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const agencyTypes = [
  { value: 'shopify_website_developer', label: 'Shopify Website Developer' },
  { value: 'cro', label: 'CROs' },
  { value: 'marketing_and_ads', label: 'Marketing and Ads' },
] as const;

export default function Profile() {
  const { partner, refreshPartner } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: partner?.name || '',
    phone: partner?.phone || '',
    total_brands: partner?.total_brands?.toString() || '',
    agency_type: partner?.agency_type || '',
    hq_location: partner?.hq_location || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;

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
      toast({
        title: 'Update failed',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      await refreshPartner();
      toast({
        title: 'Profile updated',
        description: 'Your profile has been successfully updated.',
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
      <div className="space-y-8 max-w-2xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your partner profile information
          </p>
        </div>

        {/* Profile Card */}
        <Card className="card-elevated">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">
                  {partner.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <CardTitle className="text-xl">{partner.name}</CardTitle>
                <CardDescription>{partner.email}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Agency Type:</span>
                <span className="font-medium">
                  {agencyTypes.find(t => t.value === partner.agency_type)?.label}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Brands:</span>
                <span className="font-medium">{partner.total_brands}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">HQ Location:</span>
                <span className="font-medium">{partner.hq_location || 'Not set'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Member since:</span>
                <span className="font-medium">
                  {format(new Date(partner.created_at), 'MMMM dd, yyyy')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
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
                    <User className="h-4 w-4" />
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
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
                    value={partner.email}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="totalBrands" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Total Brands Working With
                  </Label>
                  <Input
                    id="totalBrands"
                    type="number"
                    min="0"
                    value={formData.total_brands}
                    onChange={(e) => updateField('total_brands', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hqLocation" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    HQ Location
                  </Label>
                  <Input
                    id="hqLocation"
                    value={formData.hq_location}
                    onChange={(e) => updateField('hq_location', e.target.value)}
                    placeholder="Mumbai, India"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="agencyType" className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Type of Agency
                  </Label>
                  <Select 
                    value={formData.agency_type} 
                    onValueChange={(value) => updateField('agency_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select agency type" />
                    </SelectTrigger>
                    <SelectContent>
                      {agencyTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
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
      </div>
    </DashboardLayout>
  );
}
