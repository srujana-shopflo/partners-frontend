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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import {
  User,
  Mail,
  Phone,
  Loader2,
  Percent,
  Building2,
  Briefcase,
} from "lucide-react";
import type { Partner } from "@/types/api";

const agencyTypes = [
  { value: "SHOPIFY_WEBSITE_DEVELOPER", label: "Shopify Website Developer" },
  { value: "CROS", label: "CROs" },
  { value: "MARKETING_AND_ADS", label: "Marketing and Ads" },
] as const;

interface EditProfileFormProps {
  partner: Partner;
  onSaved: () => Promise<void>;
}

export function EditProfileForm({ partner, onSaved }: EditProfileFormProps) {
  const { updatePartnerData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: partner.name || "",
    phone_number: partner.phone_number || "",
    number_of_brands: partner.number_of_brands?.toString() || "",
    agency_type: partner.agency_type || "",
  });

  useEffect(() => {
    setFormData({
      name: partner.name || "",
      phone_number: partner.phone_number || "",
      number_of_brands: partner.number_of_brands?.toString() || "",
      agency_type: partner.agency_type || "",
    });
  }, [partner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        phone_number: formData.phone_number,
        number_of_brands: formData.number_of_brands
          ? parseInt(formData.number_of_brands)
          : undefined,
        agency_type: formData.agency_type,
      };

      const response = await updatePartnerProfile(partner.partner_id, payload);

      if (response.success && response.data) {
        updatePartnerData(response.data);
        await onSaved();
        toast({
          title: "Profile updated",
          description: "Your profile has been successfully updated.",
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
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>Update your partner information</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" /> Full Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> Email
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
                <Phone className="h-4 w-4" /> Phone Number
              </Label>
              <Input
                id="phone"
                value={formData.phone_number}
                onChange={(e) => updateField("phone_number", e.target.value)}
                required
              />
            </div>

            {/* Restored Fields */}
            <div className="space-y-2">
              <Label
                htmlFor="numberOfBrands"
                className="flex items-center gap-2"
              >
                <Building2 className="h-4 w-4" /> Total Brands Working With
              </Label>
              <Input
                id="numberOfBrands"
                type="number"
                min="0"
                value={formData.number_of_brands}
                onChange={(e) =>
                  updateField("number_of_brands", e.target.value)
                }
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="agencyType" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" /> Type of Agency
              </Label>
              <Select
                value={formData.agency_type}
                onValueChange={(value) => updateField("agency_type", value)}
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
  );
}
