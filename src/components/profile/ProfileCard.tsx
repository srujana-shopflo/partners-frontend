import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase, Building2, MapPin, Check } from 'lucide-react';
import { format } from 'date-fns';

const agencyTypes = [
  { value: 'shopify_website_developer', label: 'Shopify Website Developer' },
  { value: 'cro', label: 'CROs' },
  { value: 'marketing_and_ads', label: 'Marketing and Ads' },
] as const;

interface ProfileCardProps {
  partner: {
    name: string;
    email: string;
    agency_type?: string;
    total_brands?: number;
    hq_location?: string | null;
    created_at?: string;
  };
}

export function ProfileCard({ partner }: ProfileCardProps) {
  return (
    <Card className="card-elevated">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-foreground">
              {partner.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <CardTitle className="text-xl">{partner.name}</CardTitle>
            <CardDescription>{partner.email}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Agency Type:</span>
            <span className="font-medium">
              {agencyTypes.find(t => t.value === partner.agency_type)?.label || 'N/A'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Brands:</span>
            <span className="font-medium">{partner.total_brands ?? 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">HQ Location:</span>
            <span className="font-medium">{partner.hq_location || 'Not set'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Check className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Member since:</span>
            <span className="font-medium">
              {partner.created_at ? format(new Date(partner.created_at), 'MMMM dd, yyyy') : 'N/A'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
