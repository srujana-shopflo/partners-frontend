import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getMerchantInvoices, type PartnerPayout, type MerchantPayoutDetail } from '@/lib/authService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IndianRupee, FileText, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Commissions() {
  const { partner } = useAuth();
  const [payouts, setPayouts] = useState<PartnerPayout[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalPayout, setTotalPayout] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (partner?.id) fetchData();
  }, [partner]);

  const fetchData = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      // Use partner id as both partner and provide empty merchant list
      // The API will return all merchant data for this partner
      const response = await getMerchantInvoices([partner.id], []);
      if (response.success && response.data) {
        const allPayouts = Object.values(response.data.partner_payout_response).flat();
        setPayouts(allPayouts);
        setTotalRevenue(response.data.total_revenue);
        setTotalPayout(response.data.total_payout);
        setPaidAmount(response.data.paid_amount);
        setPendingAmount(response.data.pending_amount);
      }
    } catch (err) {
      console.error('Failed to fetch commissions:', err);
    }
    setLoading(false);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(amount);

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '—';
    return format(new Date(timestamp), 'MMM dd, yyyy');
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'paid':
        return <span className="status-badge-paid">{status}</span>;
      case 'pending':
        return <span className="status-badge-pending">Pending</span>;
      case 'overdue':
        return <span className="status-badge-overdue">Overdue</span>;
      default:
        return <span className="status-badge-pending">{status}</span>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Commissions</h1>
          <p className="text-muted-foreground mt-1">Track your commission earnings and merchant payouts</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(totalRevenue)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Payout</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalPayout)}</p>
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
                  <AlertCircle className="h-6 w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payout Details */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Commission Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : payouts.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No commission data found.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {payouts.map((payout) => (
                  <div key={payout.payout_id} className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-foreground">
                          {payout.quarter} {payout.year}
                        </h3>
                        {getStatusBadge(payout.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Revenue Share: {payout.revenue_share_percentage}% · Commission: {formatCurrency(payout.amount)}
                      </div>
                    </div>

                    {/* Merchant-level detail table */}
                    <div className="rounded-lg border border-border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Merchant</TableHead>
                            <TableHead className="text-right">Invoiced Sum</TableHead>
                            <TableHead>Payment Period</TableHead>
                            <TableHead>Invoice ID</TableHead>
                            <TableHead className="text-right">Invoice Amt</TableHead>
                            <TableHead className="text-right">Actual Paid</TableHead>
                            <TableHead className="text-right">Credits</TableHead>
                            <TableHead>Due Date</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {payout.merchant_payout_details.map((merchant) =>
                            merchant.invoices_considered.map((inv, idx) => (
                              <TableRow key={`${merchant.merchant_id}-${inv.id}`}>
                                {idx === 0 && (
                                  <>
                                    <TableCell rowSpan={merchant.invoices_considered.length} className="font-medium align-top">
                                      {merchant.merchant_name}
                                    </TableCell>
                                    <TableCell rowSpan={merchant.invoices_considered.length} className="text-right align-top font-medium">
                                      {formatCurrency(merchant.invoiced_sum)}
                                    </TableCell>
                                    <TableCell rowSpan={merchant.invoices_considered.length} className="text-sm text-muted-foreground align-top">
                                      {formatDate(merchant.payment_start_date)} — {formatDate(merchant.payment_end_date)}
                                    </TableCell>
                                  </>
                                )}
                                <TableCell className="font-mono text-xs">{inv.id}</TableCell>
                                <TableCell className="text-right">{formatCurrency(inv.amount)}</TableCell>
                                <TableCell className="text-right font-medium">{formatCurrency(inv.actual_paid)}</TableCell>
                                <TableCell className="text-right text-muted-foreground">{formatCurrency(inv.credits_amount)}</TableCell>
                                <TableCell className="text-sm">{formatDate(inv.due_date)}</TableCell>
                                <TableCell>{getStatusBadge(inv.status)}</TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
