import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    country: "India",
    bankName: "",
    ifscCode: "",
    gstNumber: "",
    postalCode: "",
    addressLine1: "",
    addressLine2: "",
    accountNumber: "",
    accountHolderName: "",
    agencyType: "",
    numberOfBrands: "",
  });
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: formData.name,
      email: formData.email,
      phone_number: formData.phone,
      business_details: {
        city: formData.city,
        state: formData.state,
        country: formData.country,
        bank_name: formData.bankName,
        ifsc_code: formData.ifscCode,
        gst_number: formData.gstNumber,
        postal_code: formData.postalCode,
        address_line1: formData.addressLine1,
        address_line2: formData.addressLine2,
        account_number: formData.accountNumber,
        account_holder_name: formData.accountHolderName,
      },
      external_partner_id: null,
      revenue_share_percentage: 20.0,
      revenue_sharing_months: 24,
      partner_percentage_calculator: "PERCENTAGE",
      agency_type: formData.agencyType,
      number_of_brands: formData.numberOfBrands
        ? parseInt(formData.numberOfBrands)
        : 0,
    };

    const { error } = await signUp(payload);

    if (error) {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    toast({
      title: "Registration successful!",
      description: "Your partner account has been created. Please sign in.",
    });
    navigate("/login");
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 py-12">
      <Card className="w-full max-w-2xl card-elevated">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Become a Partner</CardTitle>
          <CardDescription>Register your agency with Shopflo</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="partner@example.com"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agencyType">Type of Agency</Label>
                  <Select
                    value={formData.agencyType}
                    onValueChange={(value) => updateField("agencyType", value)}
                    required
                  >
                    <SelectTrigger id="agencyType">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SHOPIFY_WEBSITE_DEVELOPER">
                        Shopify Website Developer
                      </SelectItem>
                      <SelectItem value="CROS">CROs</SelectItem>
                      <SelectItem value="MARKETING_AND_ADS">
                        Marketing and Ads
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="numberOfBrands">
                    Number of Brands Working With
                  </Label>
                  <Input
                    id="numberOfBrands"
                    type="number"
                    min="0"
                    placeholder="e.g. 10"
                    value={formData.numberOfBrands}
                    onChange={(e) =>
                      updateField("numberOfBrands", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </div>

            {/* Business Address */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">
                Business Address
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="addressLine1">Address Line 1</Label>
                  <Input
                    id="addressLine1"
                    placeholder="123 Business Street"
                    value={formData.addressLine1}
                    onChange={(e) =>
                      updateField("addressLine1", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="addressLine2">Address Line 2</Label>
                  <Input
                    id="addressLine2"
                    placeholder="Suite 100 (optional)"
                    value={formData.addressLine2}
                    onChange={(e) =>
                      updateField("addressLine2", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    placeholder="Mumbai"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    placeholder="Maharashtra"
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    placeholder="India"
                    value={formData.country}
                    onChange={(e) => updateField("country", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    id="postalCode"
                    placeholder="400001"
                    value={formData.postalCode}
                    onChange={(e) => updateField("postalCode", e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Bank & Tax Details */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">
                Bank & Tax Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    placeholder="HDFC Bank"
                    value={formData.bankName}
                    onChange={(e) => updateField("bankName", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    placeholder="1234567890"
                    value={formData.accountNumber}
                    onChange={(e) =>
                      updateField("accountNumber", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountHolderName">Account Holder Name</Label>
                  <Input
                    id="accountHolderName"
                    placeholder="John Doe"
                    value={formData.accountHolderName}
                    onChange={(e) =>
                      updateField("accountHolderName", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    placeholder="HDFC0001234"
                    value={formData.ifscCode}
                    onChange={(e) => updateField("ifscCode", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="gstNumber">GST Number</Label>
                  <Input
                    id="gstNumber"
                    placeholder="22AAAAA0000A1Z5"
                    value={formData.gstNumber}
                    onChange={(e) => updateField("gstNumber", e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Register as Partner
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Already a partner?{" "}
              <Link
                to="/login"
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
