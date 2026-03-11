import { apiClient } from './apiClient';

interface RegisterPartnerPayload {
  name: string;
  email: string;
  phone_number: string;
  business_details: {
    city: string;
    state: string;
    country: string;
    bankName: string;
    ifscCode: string;
    gstNumber: string;
    postalCode: string;
    addressLine1: string;
    addressLine2: string;
    accountNumber: string;
    accountHolderName: string;
  };
  external_partner_id: string | null;
  revenue_share_percentage: number;
  revenue_sharing_months: number;
}

interface LoginResponse {
  success: boolean;
  data: {
    context_id: string;
    [key: string]: unknown;
  };
}

interface OtpVerifyResponse {
  success: boolean;
  data: {
    access_token: string;
    token_type: string;
    access_token_expires_at: number;
    refresh_token: string;
  };
}

interface CreateMerchantReferralPayload {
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

export async function registerPartner(payload: RegisterPartnerPayload) {
  return apiClient('/flo-settlement/api/v1/partners/register-partner', {
    method: 'POST',
    headers: {
      'requester-id': '305480d0-e790-4417-a0ac-d193a095bd8a',
    },
    body: payload,
  });
}

export async function loginPartner(email: string, password: string) {
  return apiClient<LoginResponse>('/heimdall/api/v2/partner/login', {
    method: 'POST',
    body: { email, password },
  });
}

export async function verifyOtp(contextId: string, otp: string) {
  return apiClient<OtpVerifyResponse>('/heimdall/api/v1/otp/verify', {
    method: 'POST',
    body: { context_id: contextId, otp },
  });
}

export async function createMerchantReferral(payload: CreateMerchantReferralPayload) {
  return apiClient('/flo-settlement/api/v2/partner-dashboard/create-merchant-referral', {
    method: 'POST',
    headers: {
      'requester-id': '305480d0-e790-4417-a0ac-d193a095bd8a',
    },
    body: payload,
    requiresAuth: true,
  });
}

export async function getInvoices(partnerId: string) {
  return apiClient<GetInvoicesResponse>(
    `/flo-settlement/api/v2/partner-dashboard/${partnerId}/get-invoices`,
    {
      headers: {
        'requester-id': '305480d0-e790-4417-a0ac-d193a095bd8a',
      },
      requiresAuth: true,
    }
  );
}

export async function getMerchantInvoices(partnerIds: string[], merchantIds: string[]) {
  return apiClient<GetInvoicesResponse>(
    '/flo-settlement/api/v2/partner-dashboard/get-merchant-invoices',
    {
      method: 'POST',
      headers: {
        'requester-id': '305480d0-e790-4417-a0ac-d193a095bd8a',
      },
      body: { partner_ids: partnerIds, merchant_ids: merchantIds },
      requiresAuth: true,
    }
  );
}
