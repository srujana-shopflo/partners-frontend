import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  createMerchantReferral,
  getReferredMerchants,
} from "@/lib/authService";
import type { ReferredMerchant } from "@/types/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import {
  Globe,
  Mail,
  Loader2,
  CheckCircle,
  User,
  Building2,
  ShoppingBag,
  ListFilter,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";

const ORDER_BANDS = [
  { value: "LESS_THAN_10_LAKH", label: "Less than ₹10 Lakh" },
  { value: "BETWEEN_10_AND_30_LAKH", label: "₹10 - ₹30 Lakh" },
  { value: "BETWEEN_30_AND_70_LAKH", label: "₹30 - ₹70 Lakh" },
  { value: "MORE_THAN_70_LAKH", label: "More than ₹70 Lakh" },
];

export default function ReferMerchant() {
  const { partner } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [referredMerchants, setReferredMerchants] = useState<
    ReferredMerchant[]
  >([]);
  const [formData, setFormData] = useState({
    shop_name: "",
    shop_domain: "",
    email: "",
    first_name: "",
    last_name: "",
    monthly_order_value_band: "",
  });

  useEffect(() => {
    if (partner?.partner_id) {
      fetchReferredMerchants();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner]);

  const fetchReferredMerchants = async () => {
    if (!partner) return;
    setFetching(true);
    try {
      const response = await getReferredMerchants(partner.partner_id);
      if (response.success && response.data) {
        // The API returns { success: true, data: { organizations: [...], ... } }
        // We need to extract the organizations array
        const data = response.data as any;
        if (data.organizations) {
          setReferredMerchants(data.organizations);
        } else if (Array.isArray(data)) {
          setReferredMerchants(data);
        }
      }
    } catch (err) {
      console.error("Failed to fetch referred merchants:", err);
    }
    setFetching(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;

    setLoading(true);
    try {
      await createMerchantReferral(partner.partner_id, {
        partner_id: partner.partner_id,
        shop_name: formData.shop_name,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        role: "AGENCY_PARTNER",
        monthly_order_value_band: formData.monthly_order_value_band,
        shop_domain: formData.shop_domain,
      });

      toast({
        title: "Referral submitted!",
        description: "The merchant has been referred successfully.",
      });
      setFormData({
        shop_name: "",
        shop_domain: "",
        email: "",
        first_name: "",
        last_name: "",
        monthly_order_value_band: "",
      });
      fetchReferredMerchants();
    } catch (err: any) {
      toast({
        title: "Submission failed",
        description: err.message || "Something went wrong",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "referred" || s === "pending")
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-warning/10 text-warning">
          {status}
        </span>
      );
    if (s === "active" || s === "completed")
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-success/10 text-success">
          {status}
        </span>
      );
    return (
      <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
        {status}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Refer Merchants
            </h1>
            <p className="text-muted-foreground mt-1">
              Refer merchants and track their onboarding status
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card className="card-elevated sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  New Referral
                </CardTitle>
                <CardDescription>
                  Invite a merchant to join Shopflo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="shop_name" className="text-xs">
                      Shop Name
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="shop_name"
                        className="pl-9"
                        placeholder="e.g. Nike"
                        value={formData.shop_name}
                        onChange={(e) =>
                          updateField("shop_name", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shop_domain" className="text-xs">
                      Shop Domain
                    </Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="shop_domain"
                        className="pl-9"
                        placeholder="e.g. nike.com"
                        value={formData.shop_domain}
                        onChange={(e) =>
                          updateField("shop_domain", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name" className="text-xs">
                        First Name
                      </Label>
                      <Input
                        id="first_name"
                        placeholder="Air"
                        value={formData.first_name}
                        onChange={(e) =>
                          updateField("first_name", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name" className="text-xs">
                        Last Name
                      </Label>
                      <Input
                        id="last_name"
                        placeholder="Jordan"
                        value={formData.last_name}
                        onChange={(e) =>
                          updateField("last_name", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs">
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        className="pl-9"
                        placeholder="merchant@example.com"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="order_band" className="text-xs">
                      Monthly Order Value
                    </Label>
                    <Select
                      value={formData.monthly_order_value_band}
                      onValueChange={(v) =>
                        updateField("monthly_order_value_band", v)
                      }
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

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-4"
                  >
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Submit Referral
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="card-elevated h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div>
                  <CardTitle>Referred Merchants</CardTitle>
                  <CardDescription>
                    Status of merchants you have invited
                  </CardDescription>
                </div>
                <ListFilter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {fetching ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : referredMerchants.length === 0 ? (
                  <div className="text-center py-20">
                    <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No referrals yet.</p>
                  </div>
                ) : (
                  <div className="rounded-md border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead>Merchant</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {referredMerchants.map((merchant) => (
                          <TableRow key={merchant.id}>
                            <TableCell>
                              <div className="font-medium">
                                {merchant.shop_name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {merchant.shop_domain}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm font-medium">
                                {merchant.first_name || merchant.last_name
                                  ? `${merchant.first_name || ""} ${merchant.last_name || ""}`.trim()
                                  : (merchant as any).owner_name || "—"}
                              </div>
                              {/* <div className="text-xs text-primary flex items-center gap-1.5 mt-0.5">
                                <Mail className="h-3 w-3" />
                                {merchant.email ||
                                  (merchant as any).owner_email ||
                                  (merchant as any).contact_email ||
                                  "—"}
                              </div> */}
                            </TableCell>
                            <TableCell className="text-xs">
                              {format(
                                new Date(merchant.created_at),
                                "MMM dd, yyyy",
                              )}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(merchant.status)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
