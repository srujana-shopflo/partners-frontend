import { apiClient } from "./apiClient";
import type {
  RegisterPartnerPayload,
  LoginResponse,
  OtpVerifyResponse,
  CreateMerchantReferralPayload,
  GetInvoicesResponse,
  PartnerPayout,
  MerchantPayoutDetail,
  InvoiceItem,
  PartneredMerchantsResponse,
  FetchInvoicesResponse,
  ReferredMerchantsResponse,
  RegisterPartnerResponse,
  GetPartnerProfileResponse,
  UpdatePartnerProfilePayload,
  Partner,
} from "@/types/api";

export type { PartnerPayout, MerchantPayoutDetail, InvoiceItem };

export async function registerPartner(payload: RegisterPartnerPayload) {
  return apiClient<RegisterPartnerResponse>(
    "/flo-settlement/api/v1/partners/register-partner",
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function loginPartner(email: string, password: string) {
  return apiClient<LoginResponse>("/heimdall/api/v2/partner/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function verifyOtp(contextId: string, otp: string) {
  return apiClient<OtpVerifyResponse>("/heimdall/api/v1/otp/verify", {
    method: "POST",
    body: { context_id: contextId, otp },
  });
}

export async function getPartnerProfile(partnerId: string) {
  return apiClient<GetPartnerProfileResponse>(
    `/flo-settlement/api/v2/partner-dashboard/${partnerId}`,
    {
      headers: {
        "requester-id": partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function getMyProfile() {
  return apiClient<GetPartnerProfileResponse>(
    "/flo-settlement/api/v2/partner-dashboard/profile",
    {
      requiresAuth: true,
    },
  );
}

export async function findPartnerByEmail(email: string) {
  return apiClient<{ success: boolean; data: Partner[] }>(
    `/flo-settlement/api/v2/partner-dashboard?email=${email}`,
    {
      requiresAuth: true,
    },
  );
}

export async function updatePartnerProfile(
  partnerId: string,
  payload: UpdatePartnerProfilePayload,
): Promise<{ success: boolean; message?: string; data?: Partner }> {
  return apiClient<{ success: boolean; message?: string; data?: Partner }>(
    `/flo-settlement/api/v2/partner-dashboard/${partnerId}`,
    {
      method: "PUT",
      headers: {
        "requester-id": partnerId,
      },
      body: payload,
      requiresAuth: true,
    },
  );
}

export async function getReferredMerchants(partnerId: string) {
  return apiClient<ReferredMerchantsResponse>(
    "/flo-settlement/api/v2/partner-dashboard/referred-merchants",
    {
      headers: {
        "requester-id": partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function createMerchantReferral(
  partnerId: string,
  payload: CreateMerchantReferralPayload,
) {
  return apiClient(
    "/flo-settlement/api/v2/partner-dashboard/create-merchant-referral",
    {
      method: "POST",
      headers: {
        "requester-id": partnerId,
      },
      body: {
        ...payload,
        partner_id: partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function getInvoices(merchantId: string, partnerId: string) {
  return apiClient<GetInvoicesResponse>(
    `/flo-settlement/api/v2/partner-dashboard/${merchantId}/get-invoices`,
    {
      headers: {
        "requester-id": partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function getPartneredMerchants(partnerId: string) {
  return apiClient<PartneredMerchantsResponse>(
    `/flo-settlement/api/v2/partner-dashboard/${partnerId}/partnered-merchants`,
    {
      headers: {
        "requester-id": partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function fetchPartnerInvoices(params: {
  quarter?: string;
  year?: number;
  active?: boolean;
  partnerId: string;
}) {
  const queryParams = new URLSearchParams();
  if (params.quarter) queryParams.append("quarter", params.quarter);
  if (params.year) queryParams.append("year", params.year.toString());
  if (params.active !== undefined)
    queryParams.append("active", params.active.toString());

  return apiClient<FetchInvoicesResponse>(
    `/flo-settlement/api/v2/partner-dashboard/fetch-invoices?${queryParams.toString()}`,
    {
      headers: {
        "requester-id": params.partnerId,
      },
      requiresAuth: true,
    },
  );
}

export async function uploadInvoice(
  file: File,
  year: string,
  quarter: string,
  partnerId: string,
): Promise<{ success: boolean; message?: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("year", year);
  formData.append("quarter", quarter);
  formData.append("partner_id", partnerId);

  return apiClient("/flo-settlement/api/v2/partner-dashboard/upload-invoices", {
    method: "POST",
    headers: {
      "requester-id": partnerId,
    },
    body: formData,
    requiresAuth: true,
  });
}

export async function deleteInvoice(
  invoiceId: string,
  partnerId: string,
): Promise<{ success: boolean; message?: string }> {
  return apiClient(
    `/flo-settlement/api/v2/partner-dashboard/${invoiceId}/delete-invoice`,
    {
      method: "DELETE",
      headers: {
        "requester-id": partnerId,
      },
      requiresAuth: true,
    },
  );
}
