import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, TrendingUp, TrendingDown } from 'lucide-react';

interface Account {
  id: string;
  brand_name: string;
  mid: string;
  status: 'live' | 'churned';
  created_at: string;
}

export default function Accounts() {
  const { partner } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccounts = async () => {
      if (!partner) return;
      
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('partner_id', partner.id)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setAccounts(data as Account[]);
      }
      setLoading(false);
    };

    fetchAccounts();
  }, [partner]);

  const liveAccounts = accounts.filter(a => a.status === 'live');
  const churnedAccounts = accounts.filter(a => a.status === 'churned');

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Referred Accounts</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your referred accounts on Shopflo
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Accounts</p>
                  <p className="text-3xl font-bold text-foreground">{accounts.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Live Accounts</p>
                  <p className="text-3xl font-bold text-live">{liveAccounts.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-live/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-live" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Churned Accounts</p>
                  <p className="text-3xl font-bold text-churned">{churnedAccounts.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-churned/10 flex items-center justify-center">
                  <TrendingDown className="h-6 w-6 text-churned" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Accounts Table with Tabs */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Accounts Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="live" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="live" className="gap-2">
                  <span className="status-badge-live">Live</span>
                  <span className="text-muted-foreground">({liveAccounts.length})</span>
                </TabsTrigger>
                <TabsTrigger value="churned" className="gap-2">
                  <span className="status-badge-churned">Churned</span>
                  <span className="text-muted-foreground">({churnedAccounts.length})</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="live">
                <AccountsTable accounts={liveAccounts} loading={loading} type="live" />
              </TabsContent>

              <TabsContent value="churned">
                <AccountsTable accounts={churnedAccounts} loading={loading} type="churned" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

function AccountsTable({ 
  accounts, 
  loading, 
  type 
}: { 
  accounts: Account[]; 
  loading: boolean; 
  type: 'live' | 'churned';
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">
          No {type} accounts found
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Brand Name</TableHead>
          <TableHead>MID</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {accounts.map((account) => (
          <TableRow key={account.id}>
            <TableCell className="font-medium">{account.brand_name}</TableCell>
            <TableCell className="font-mono text-sm">{account.mid}</TableCell>
            <TableCell>
              <span className={type === 'live' ? 'status-badge-live' : 'status-badge-churned'}>
                {type === 'live' ? 'Live' : 'Churned'}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
