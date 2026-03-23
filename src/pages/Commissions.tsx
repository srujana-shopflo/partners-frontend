import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  getInvoices,
  getPartneredMerchants,
  type PartnerPayout,
} from "@/lib/authService";
import type { PartneredMerchant } from "@/types/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  IndianRupee,
  FileText,
  TrendingUp,
  AlertCircle,
  Loader2,
  Building2,
  ChevronRight,
  Percent,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function Commissions() {
  const { partner } = useAuth();
  const [merchants, setMerchants] = useState<PartneredMerchant[]>([]);
  const [selectedMerchant, setSelectedMerchant] =
    useState<PartneredMerchant | null>(null);
  const [payouts, setPayouts] = useState<PartnerPayout[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalPayout, setTotalPayout] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchingData, setFetchingData] = useState(false);

  useEffect(() => {
    if (partner?.partner_id) fetchMerchants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner]);

  const fetchMerchants = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      const response = await getPartneredMerchants(partner.partner_id);
      if (response.success && response.data) {
        setMerchants(response.data.organizations);
        // If there's only one merchant, select it automatically
        if (response.data.organizations.length === 1) {
          handleSelectMerchant(response.data.organizations[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch merchants:", err);
    }
    setLoading(false);
  };

  const handleSelectMerchant = async (merchant: PartneredMerchant) => {
    setSelectedMerchant(merchant);
    setFetchingData(true);
    try {
      const response = await getInvoices(merchant.id, partner!.partner_id);
      if (response.success && response.data) {
        const allPayouts = Object.values(
          response.data.partner_payout_response,
        ).flat();
        setPayouts(allPayouts);
        setTotalRevenue(response.data.total_revenue);
        setTotalPayout(response.data.total_payout);
        setPaidAmount(response.data.paid_amount);
        setPendingAmount(response.data.pending_amount);
      }
    } catch (err) {
      console.error("Failed to fetch commission data:", err);
    }
    setFetchingData(false);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return "—";
    return format(new Date(timestamp), "MMM dd, yyyy");
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "paid":
        return <span className="status-badge-paid">{status}</span>;
      case "pending":
        return <span className="status-badge-pending">Pending</span>;
      case "overdue":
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
          <p className="text-muted-foreground mt-1">
            Track your commission earnings and merchant payouts
          </p>
        </div>

        {partner && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-muted/30 rounded-lg p-4 border border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Percent className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Default Revenue Share
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {partner.revenue_share_percentage ?? 0}%
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-muted/30 rounded-lg p-4 border border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Revenue Sharing Period
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {partner.revenue_sharing_months || 0} Months
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {!selectedMerchant ? (
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Select a Merchant</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : merchants.length === 0 ? (
                <div className="text-center py-12">
                  <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No merchants found.</p>
                </div>
              ) : (
                <div className="rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Shop Name</TableHead>
                        <TableHead>Domain</TableHead>
                        <TableHead>Platform</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {merchants.map((merchant) => (
                        <TableRow
                          key={merchant.id}
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleSelectMerchant(merchant)}
                        >
                          <TableCell className="font-medium">
                            {merchant.shop_name}
                          </TableCell>
                          <TableCell className="text-sm font-mono">
                            {merchant.shop_domain}
                          </TableCell>
                          <TableCell className="text-xs uppercase">
                            {merchant.platform}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="gap-1">
                              View Commissions{" "}
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedMerchant(null)}
                className="gap-2"
              >
                <ChevronRight className="h-4 w-4 rotate-180" /> Back to
                Merchants
              </Button>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg">
                  {selectedMerchant.shop_name}
                </span>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="card-elevated">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Total Revenue
                      </p>
                      <p className="text-2xl font-bold text-foreground">
                        {formatCurrency(totalRevenue)}
                      </p>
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
                      <p className="text-sm font-medium text-muted-foreground">
                        Total Payout
                      </p>
                      <p className="text-2xl font-bold text-primary">
                        {formatCurrency(totalPayout)}
                      </p>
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
                      <p className="text-sm font-medium text-muted-foreground">
                        Paid
                      </p>
                      <p className="text-2xl font-bold text-success">
                        {formatCurrency(paidAmount)}
                      </p>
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
                      <p className="text-sm font-medium text-muted-foreground">
                        Pending
                      </p>
                      <p className="text-2xl font-bold text-warning">
                        {formatCurrency(pendingAmount)}
                      </p>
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
                {fetchingData ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : payouts.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No commission data found for this merchant.
                    </p>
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
                            Revenue Share: {payout.revenue_share_percentage}% ·
                            Commission: {formatCurrency(payout.amount)}
                          </div>
                        </div>

                        {/* Merchant-level detail table */}
                        <div className="rounded-lg border border-border overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-muted/50">
                                {/* <TableHead className="text-left">
                                  Invoiced Sum
                                </TableHead> */}
                                <TableHead>Payment Period</TableHead>
                                <TableHead>Invoice ID</TableHead>
                                <TableHead className="text-right">
                                  Invoice Amt
                                </TableHead>
                                <TableHead className="text-right">
                                  Actual Paid
                                </TableHead>
                                <TableHead className="text-right">
                                  Credits
                                </TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                  Action
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {payout.merchant_payout_details.map((merchant) =>
                                merchant.invoices_considered.map((inv) => (
                                  <TableRow
                                    key={`${merchant.merchant_id}-${inv.id}`}
                                  >
                                    {/* <TableCell className="text-left font-medium">
                                      {formatCurrency(merchant.invoiced_sum)}
                                    </TableCell> */}
                                    <TableCell className="text-sm text-muted-foreground">
                                      {formatDate(merchant.payment_start_date)}{" "}
                                      — {formatDate(merchant.payment_end_date)}
                                    </TableCell>
                                    <TableCell className="font-mono text-xs">
                                      {inv.id}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {formatCurrency(inv.amount)}
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                      {formatCurrency(inv.actual_paid)}
                                    </TableCell>
                                    <TableCell className="text-right text-muted-foreground">
                                      {formatCurrency(inv.credits_amount)}
                                    </TableCell>
                                    <TableCell className="text-sm">
                                      {formatDate(inv.due_date)}
                                    </TableCell>
                                    <TableCell>
                                      {getStatusBadge(inv.status)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {inv.zoho_invoice_link ? (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-8 gap-1 text-primary hover:text-primary hover:bg-primary/5"
                                          asChild
                                        >
                                          <a
                                            href={inv.zoho_invoice_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            View{" "}
                                            <ExternalLink className="h-3 w-3" />
                                          </a>
                                        </Button>
                                      ) : (
                                        "—"
                                      )}
                                    </TableCell>
                                  </TableRow>
                                )),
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
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
