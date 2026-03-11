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
