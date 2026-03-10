import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { ProfileCard } from '@/components/profile/ProfileCard';
import { EditProfileForm } from '@/components/profile/EditProfileForm';
import { BillingDetailsForm } from '@/components/profile/BillingDetailsForm';
import { InvoiceSection } from '@/components/profile/InvoiceSection';

export default function Profile() {
  const { partner, refreshPartner } = useAuth();

  if (!partner) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your partner profile, billing details, and invoices
          </p>
        </div>

        <ProfileCard partner={partner} />
        <EditProfileForm partner={partner} onSaved={refreshPartner} />
        <BillingDetailsForm partner={partner} onSaved={refreshPartner} />
        <InvoiceSection />
      </div>
    </DashboardLayout>
  );
}
