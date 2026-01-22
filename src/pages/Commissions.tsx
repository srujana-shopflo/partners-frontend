import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IndianRupee, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface Commission {
  id: string;
  invoice_number: string;
  date: string;
  due_date: string;
  amount: number;
  invoiced_value: number;
  status: 'paid' | 'pending' | 'overdue';
  quarter: string;
  year: number;
  account_id: string;
  accounts?: {
    brand_name: string;
    mid: string;
  };
}

const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

function getCurrentQuarter(): string {
  const month = new Date().getMonth();
  if (month < 3) return 'Q1';
  if (month < 6) return 'Q2';
  if (month < 9) return 'Q3';
  return 'Q4';
}

function getCurrentYear(): number {
  return new Date().getFullYear();
}

export default function Commissions() {
  const { partner } = useAuth();
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuarter, setSelectedQuarter] = useState(getCurrentQuarter());
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());

  useEffect(() => {
    const fetchCommissions = async () => {
      if (!partner) return;
      
      setLoading(true);
      const { data, error } = await supabase
        .from('commissions')
        .select(`
          *,
          accounts (
            brand_name,
            mid
          )
        `)
        .eq('partner_id', partner.id)
        .eq('quarter', selectedQuarter)
        .eq('year', selectedYear)
        .order('date', { ascending: false });
      
      if (!error && data) {
        setCommissions(data as unknown as Commission[]);
      }
      setLoading(false);
    };

    fetchCommissions();
  }, [partner, selectedQuarter, selectedYear]);

  const totalInvoiced = commissions.reduce((sum, c) => sum + Number(c.invoiced_value), 0);
  const totalCommission = commissions.reduce((sum, c) => sum + Number(c.amount), 0);
  const paidAmount = commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + Number(c.amount), 0);
  const pendingAmount = commissions.filter(c => c.status === 'pending').reduce((sum, c) => sum + Number(c.amount), 0);

  const handlePreviousQuarter = () => {
    const currentIndex = quarters.indexOf(selectedQuarter);
    if (currentIndex === 0) {
      setSelectedQuarter('Q4');
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedQuarter(quarters[currentIndex - 1]);
    }
  };

  const handleNextQuarter = () => {
    const currentIndex = quarters.indexOf(selectedQuarter);
    if (currentIndex === 3) {
      setSelectedQuarter('Q1');
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedQuarter(quarters[currentIndex + 1]);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <span className="status-badge-paid">Paid</span>;
      case 'pending':
        return <span className="status-badge-pending">Pending</span>;
      case 'overdue':
        return <span className="status-badge-overdue">Overdue</span>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with Quarter Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Commissions</h1>
            <p className="text-muted-foreground mt-1">
              Track your commission earnings by quarter
            </p>
          </div>

          {/* Quarter Navigation */}
          <div className="flex items-center gap-2 bg-card rounded-lg border border-border p-1">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handlePreviousQuarter}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center gap-1">
              {quarters.map((q) => (
                <button
                  key={q}
                  onClick={() => setSelectedQuarter(q)}
                  className={selectedQuarter === q ? 'quarter-tab-active' : 'quarter-tab'}
                >
                  {q}
                </button>
              ))}
            </div>
            
            <span className="px-2 font-medium text-foreground">{selectedYear}</span>
            
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleNextQuarter}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Invoiced</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(totalInvoiced)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Commission (10%)</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalCommission)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <IndianRupee className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Paid</p>
                  <p className="text-2xl font-bold text-success">{formatCurrency(paidAmount)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                  <IndianRupee className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-warning">{formatCurrency(pendingAmount)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center">
                  <IndianRupee className="h-6 w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Commissions Table */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>{selectedQuarter} {selectedYear} Commissions</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : commissions.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No commissions found for {selectedQuarter} {selectedYear}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice Number</TableHead>
                    <TableHead>Brand Name</TableHead>
                    <TableHead>MID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Invoiced Value</TableHead>
                    <TableHead className="text-right">Commission (10%)</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissions.map((commission) => (
                    <TableRow key={commission.id}>
                      <TableCell className="font-mono text-sm">{commission.invoice_number}</TableCell>
                      <TableCell className="font-medium">{commission.accounts?.brand_name || '-'}</TableCell>
                      <TableCell className="font-mono text-sm">{commission.accounts?.mid || '-'}</TableCell>
                      <TableCell>{format(new Date(commission.date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{format(new Date(commission.due_date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatCurrency(Number(commission.invoiced_value))}
                      </TableCell>
                      <TableCell className="text-right font-medium text-primary">
                        {formatCurrency(Number(commission.amount))}
                      </TableCell>
                      <TableCell>{getStatusBadge(commission.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
