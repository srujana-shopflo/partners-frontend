import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Globe, TrendingUp, Phone, Mail, Package, Loader2, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function ReferMerchant() {
  const { partner } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    website_url: '',
    gmv: '',
    poc_name: '',
    poc_number: '',
    poc_email: '',
    no_of_orders: '',
  });

  const { data: referrals, refetch } = useQuery({
    queryKey: ['referrals', partner?.id],
    queryFn: async () => {
      if (!partner) return [];
      const { data, error } = await supabase
        .from('referrals')
        .select('*')
        .eq('partner_id', partner.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!partner,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;

    setLoading(true);

    const { error } = await supabase
      .from('referrals')
      .insert({
        partner_id: partner.id,
        website_url: formData.website_url,
        gmv: parseFloat(formData.gmv) || 0,
        poc_name: formData.poc_name,
        poc_number: formData.poc_number,
        poc_email: formData.poc_email,
        no_of_orders: parseInt(formData.no_of_orders) || 0,
      });

    if (error) {
      toast({
        title: 'Submission failed',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Referral submitted!',
        description: 'Thank you for referring a merchant. We will get in touch soon.',
      });
      setFormData({
        website_url: '',
        gmv: '',
        poc_name: '',
        poc_number: '',
        poc_email: '',
        no_of_orders: '',
      });
      refetch();
    }

    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Pending</Badge>;
      case 'contacted':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Contacted</Badge>;
      case 'converted':
        return <Badge className="bg-success text-success-foreground">Converted</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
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
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Refer a Merchant</h1>
          <p className="text-muted-foreground mt-1">
            Refer merchants to Shopflo and earn commissions
          </p>
        </div>

        {/* Referral Form */}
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
                  <Label htmlFor="website_url" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Website URL
                  </Label>
                  <Input
                    id="website_url"
                    type="url"
                    placeholder="https://example.com"
                    value={formData.website_url}
                    onChange={(e) => updateField('website_url', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gmv" className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    GMV (Monthly in INR)
                  </Label>
                  <Input
                    id="gmv"
                    type="number"
                    min="0"
                    placeholder="1000000"
                    value={formData.gmv}
                    onChange={(e) => updateField('gmv', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="poc_name" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    POC Name
                  </Label>
                  <Input
                    id="poc_name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.poc_name}
                    onChange={(e) => updateField('poc_name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="poc_email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    POC Email
                  </Label>
                  <Input
                    id="poc_email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.poc_email}
                    onChange={(e) => updateField('poc_email', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="poc_number" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    POC Phone Number
                  </Label>
                  <Input
                    id="poc_number"
                    type="tel"
                    placeholder="+91 9876543210"
                    value={formData.poc_number}
                    onChange={(e) => updateField('poc_number', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="no_of_orders" className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    No. of Orders (Monthly)
                  </Label>
                  <Input
                    id="no_of_orders"
                    type="number"
                    min="0"
                    placeholder="5000"
                    value={formData.no_of_orders}
                    onChange={(e) => updateField('no_of_orders', e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full md:w-auto">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Referral
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Previous Referrals */}
        {referrals && referrals.length > 0 && (
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Your Referrals</CardTitle>
              <CardDescription>Track the status of your submitted referrals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Website</TableHead>
                      <TableHead>POC Name</TableHead>
                      <TableHead>POC Email</TableHead>
                      <TableHead className="text-right">GMV</TableHead>
                      <TableHead className="text-right">Orders</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {referrals.map((referral) => (
                      <TableRow key={referral.id}>
                        <TableCell className="font-medium">
                          <a 
                            href={referral.website_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {new URL(referral.website_url).hostname}
                          </a>
                        </TableCell>
                        <TableCell>{referral.poc_name}</TableCell>
                        <TableCell>{referral.poc_email}</TableCell>
                        <TableCell className="text-right">₹{Number(referral.gmv).toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right">{referral.no_of_orders.toLocaleString()}</TableCell>
                        <TableCell>{getStatusBadge(referral.status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(referral.created_at), 'dd MMM yyyy')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
