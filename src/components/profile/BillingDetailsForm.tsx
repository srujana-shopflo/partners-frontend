import { useState, useEffect } from "react";
import { updatePartnerProfile } from "@/lib/authService";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Loader2, Receipt, Landmark, Hash } from "lucide-react";
import type { Partner } from "@/types/api";

interface BillingDetailsFormProps {
  partner: Partner;
  onSaved: () => Promise<void>;
}

export function BillingDetailsForm({
  partner,
  onSaved,
}: BillingDetailsFormProps) {
  const { updatePartnerData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    gst_number: partner.business_details.gst_number || "",
    bank_name: partner.business_details.bank_name || "",
    account_number: partner.business_details.account_number || "",
    ifsc_code: partner.business_details.ifsc_code || "",
    account_holder_name: partner.business_details.account_holder_name || "",
    address_line1: partner.business_details.address_line1 || "",
    address_line2: partner.business_details.address_line2 || "",
    city: partner.business_details.city || "",
    state: partner.business_details.state || "",
    postal_code: partner.business_details.postal_code || "",
    country: partner.business_details.country || "India",
  });

  useEffect(() => {
    setFormData({
      gst_number: partner.business_details.gst_number || "",
      bank_name: partner.business_details.bank_name || "",
      account_number: partner.business_details.account_number || "",
      ifsc_code: partner.business_details.ifsc_code || "",
      account_holder_name: partner.business_details.account_holder_name || "",
      address_line1: partner.business_details.address_line1 || "",
      address_line2: partner.business_details.address_line2 || "",
      city: partner.business_details.city || "",
      state: partner.business_details.state || "",
      postal_code: partner.business_details.postal_code || "",
      country: partner.business_details.country || "India",
    });
  }, [partner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        business_details: {
          ...formData,
        },
      };

      const response = await updatePartnerProfile(partner.partner_id, payload);

      if (response.success && response.data) {
        updatePartnerData(response.data);
        await onSaved();
        toast({
          title: "Billing details updated",
          description: "Your billing information has been saved.",
        });
      } else {
        toast({
          title: "Update failed",
          description: response.message || "Unknown error",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Billing & Business Details
        </CardTitle>
        <CardDescription>
          Required for invoice generation and commission payouts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              Business Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="gstNumber" className="flex items-center gap-2">
                  <Hash className="h-4 w-4" /> GST Number
                </Label>
                <Input
                  id="gstNumber"
                  value={formData.gst_number}
                  onChange={(e) =>
                    updateField("gst_number", e.target.value.toUpperCase())
                  }
                  placeholder="22AAAAA0000A1Z5"
                  maxLength={15}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="addressLine1">Address Line 1</Label>
                <Input
                  id="addressLine1"
                  value={formData.address_line1}
                  onChange={(e) => updateField("address_line1", e.target.value)}
                  placeholder="123 Business Street"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                <Input
                  id="addressLine2"
                  value={formData.address_line2}
                  onChange={(e) => updateField("address_line2", e.target.value)}
                  placeholder="Suite 100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Mumbai"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  placeholder="Maharashtra"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={formData.postal_code}
                  onChange={(e) => updateField("postal_code", e.target.value)}
                  placeholder="400001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  placeholder="India"
                />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              Bank Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="bankBeneficiaryName">Beneficiary Name</Label>
                <Input
                  id="bankBeneficiaryName"
                  value={formData.account_holder_name}
                  onChange={(e) =>
                    updateField("account_holder_name", e.target.value)
                  }
                  placeholder="Name as per bank account"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  value={formData.bank_name}
                  onChange={(e) => updateField("bank_name", e.target.value)}
                  placeholder="HDFC Bank"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankAccountNumber">Account Number</Label>
                <Input
                  id="bankAccountNumber"
                  value={formData.account_number}
                  onChange={(e) =>
                    updateField("account_number", e.target.value)
                  }
                  placeholder="XXXXXXXXXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankIfscCode">IFSC Code</Label>
                <Input
                  id="bankIfscCode"
                  value={formData.ifsc_code}
                  onChange={(e) =>
                    updateField("ifsc_code", e.target.value.toUpperCase())
                  }
                  placeholder="HDFC0001234"
                  maxLength={11}
                />
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Billing Details
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
