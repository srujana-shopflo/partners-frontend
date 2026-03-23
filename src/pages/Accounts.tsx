import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getPartneredMerchants } from "@/lib/authService";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  CheckCircle,
  XCircle,
  Loader2,
  Building2,
  Calendar,
  Filter,
} from "lucide-react";
import { format } from "date-fns";

export default function Accounts() {
  const { partner } = useAuth();
  const [merchants, setMerchants] = useState<PartneredMerchant[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    live: 0,
    inactive: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterConnection, setFilterConnection] = useState("all");

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      const response = await getPartneredMerchants(partner.partner_id);
      if (response.success && response.data) {
        setMerchants(response.data.organizations);
        setStats({
          total: response.data.total_merchants,
          live: response.data.live_merchants,
          inactive: response.data.inactive_merchants,
          pending: response.data.pending_merchants,
        });
      }
    } catch (err) {
      console.error("Failed to fetch merchants:", err);
    }
    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "live":
      case "active":
        return (
          <span className="px-2 py-1 rounded-full text-xs bg-success/10 text-success">
            Live
          </span>
        );
      case "pending":
        return (
          <span className="px-2 py-1 rounded-full text-xs bg-warning/10 text-warning">
            Pending
          </span>
        );
      case "inactive":
        return (
          <span className="px-2 py-1 rounded-full text-xs bg-destructive/10 text-destructive">
            Inactive
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
            {status}
          </span>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accounts</h1>
          <p className="text-muted-foreground mt-1">
            Manage your partnered merchants and their status
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Merchants
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.total}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Live
                  </p>
                  <p className="text-2xl font-bold text-success">
                    {stats.live}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-success" />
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
                    {stats.pending}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Inactive
                  </p>
                  <p className="text-2xl font-bold text-destructive">
                    {stats.inactive}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Merchants Table */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Partnered Merchants</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : merchants.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No merchants found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground pr-2 border-r border-border mr-1">
                    <Filter className="h-3.5 w-3.5" />
                    Filters
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-[120px] h-8 text-xs">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={filterConnection}
                    onValueChange={setFilterConnection}
                  >
                    <SelectTrigger className="w-[150px] h-8 text-xs">
                      <SelectValue placeholder="All Connection" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Connections</SelectItem>
                      <SelectItem value="CONNECTED">Connected</SelectItem>
                      <SelectItem value="NOT_CONNECTED">
                        Disconnected
                      </SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Shop Name</TableHead>
                        <TableHead>Domain</TableHead>
                        {/* <TableHead>Platform</TableHead> */}
                        <TableHead>Created At</TableHead>
                        <TableHead>Connection</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {merchants
                        .filter((merchant) => {
                          const statusMatch =
                            filterStatus === "all" ||
                            merchant.status?.toLowerCase() ===
                              filterStatus.toLowerCase();
                          const connectionMatch =
                            filterConnection === "all" ||
                            merchant.shop_connection_status ===
                              filterConnection;
                          return statusMatch && connectionMatch;
                        })
                        .map((merchant) => (
                          <TableRow key={merchant.id}>
                            <TableCell className="font-medium">
                              {merchant.shop_name}
                            </TableCell>
                            <TableCell className="text-sm font-mono">
                              {merchant.shop_domain}
                            </TableCell>
                            {/* <TableCell className="text-xs uppercase">
                              {merchant.platform}
                            </TableCell> */}
                            <TableCell className="text-sm">
                              {format(
                                new Date(merchant.created_at),
                                "MMM dd, yyyy",
                              )}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`text-xs ${merchant.shop_connection_status === "CONNECTED" ? "text-success" : "text-muted-foreground"}`}
                              >
                                {merchant.shop_connection_status}
                              </span>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(merchant.status)}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
