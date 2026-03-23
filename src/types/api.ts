export enum AgencyType {
  SHOPIFY_WEBSITE_DEVELOPER = "SHOPIFY_WEBSITE_DEVELOPER",
  CROS = "CROS",
  MARKETING_AND_ADS = "MARKETING_AND_ADS",
}

export interface BusinessDetails {
  gst_number: string | null;
  bank_name: string | null;
  account_number: string | null;
  ifsc_code: string | null;
  account_holder_name: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface Partner {
  partner_id: string;
  id?: string; // Alias for partner_id
  external_partner_id: string | null;
  name: string;
  email: string;
  phone_number: string;
  revenue_share_percentage: number;
  revenue_sharing_months: number;
  business_details: BusinessDetails;
  partner_percentage_calculator: "PERCENTAGE" | "DYNAMIC";
  created_at: number;
  updated_at: number;
  agency_type?: AgencyType | string;
  number_of_brands?: number;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  data: {
    context_id: string;
    [key: string]: unknown;
  };
}

export interface OtpVerifyResponse {
  success: boolean;
  message?: string;
  data: {
    access_token: string;
    token_type: string;
    access_token_expires_at: number;
    refresh_token: string;
  };
}

export interface RegisterPartnerPayload {
  name: string;
  email: string;
  phone_number: string;
  business_details: {
    city: string;
    state: string;
    country: string;
    bank_name: string;
    ifsc_code: string;
    gst_number: string;
    postal_code: string;
    address_line1: string;
    address_line2: string;
    account_number: string;
    account_holder_name: string;
  };
  external_partner_id: string | null;
  revenue_share_percentage: number;
  revenue_sharing_months: number;
  partner_percentage_calculator: "PERCENTAGE" | "DYNAMIC";
  agency_type?: AgencyType | string;
  number_of_brands?: number;
}

export interface RegisterPartnerResponse {
  success: boolean;
  message?: string;
  data: Partner;
}

export interface GetPartnerProfileResponse {
  success: boolean;
  message?: string;
  data: Partner;
}

export interface UpdatePartnerProfilePayload {
  name?: string;
  email?: string;
  phone_number?: string;
  revenue_share_percentage?: number;
  revenue_sharing_months?: number;
  business_details?: Partial<BusinessDetails>;
  partner_percentage_calculator?: "PERCENTAGE" | "DYNAMIC";
  agency_type?: AgencyType | string;
  number_of_brands?: number | string;
}

export interface CreateMerchantReferralPayload {
  partner_id: string;
  shop_name: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  monthly_order_value_band: string;
  shop_domain: string;
}

export interface InvoiceItem {
  status: string;
  id: string;
  invoice_number: string | null;
  due_date: number | null;
  created_date: number | null;
  last_reminder_date: number | null;
  amount: number;
  actual_paid: number;
  credits_amount: number;
  zoho_invoice_link: string | null;
}

export interface MerchantPayoutDetail {
  merchant_id: string;
  merchant_name: string;
  invoiced_sum: number;
  credit_note_sum: number | null;
  contribution: number | null;
  payment_start_date: number;
  payment_end_date: number;
  invoices_considered: InvoiceItem[];
  credit_notes_considered: unknown | null;
}

export interface PartnerPayout {
  payout_id: string;
  partner_id: string;
  amount: number;
  quarter: string;
  year: number;
  revenue_share_percentage: number;
  status: string;
  merchant_payout_details: MerchantPayoutDetail[];
}

export interface GetInvoicesResponse {
  success: boolean;
  data: {
    partner_payout_response: Record<string, PartnerPayout[]>;
    total_revenue: number;
    total_payout: number;
    paid_amount: number;
    pending_amount: number;
  };
}

export interface PartneredMerchant {
  id: string;
  shop_name: string;
  shop_domain: string;
  platform: string;
  status: string;
  shop_connection_status: string;
  created_at: string;
}

export interface PartneredMerchantsResponse {
  success: boolean;
  data: {
    organizations: PartneredMerchant[];
    total_merchants: number;
    live_merchants: number;
    inactive_merchants: number;
    pending_merchants: number;
  };
}

export interface PartnerInvoice {
  id: string;
  invoice_name: string;
  invoice_url: string;
  year: number;
  quarter: string;
  status: string;
  created_at: string;
}

export interface FetchInvoicesResponse {
  success: boolean;
  data: PartnerInvoice[];
}

export interface ReferredMerchant {
  id: string;
  shop_name: string;
  shop_domain: string;
  email: string;
  first_name: string;
  last_name: string;
  status: string;
  created_at: string;
}

export interface ReferredMerchantsResponse {
  success: boolean;
  data: {
    organizations: ReferredMerchant[];
    total_merchants: number;
    live_merchants: number;
    inactive_merchants: number;
    pending_merchants: number;
  };
}
