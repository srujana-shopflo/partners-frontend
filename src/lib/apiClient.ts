const API_BASE_URL = "";

interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", headers = {}, body, requiresAuth = false } = options;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    "x-shopflo-version": "latest",
  };

  if (requiresAuth) {
    const token = localStorage.getItem("access_token");
    const tokenType = localStorage.getItem("token_type");
    const partnerData = localStorage.getItem("partner_data");
    const pendingEmail = localStorage.getItem("pending_email");
    const email = partnerData
      ? JSON.parse(partnerData).email
      : pendingEmail || "";

    if (token) {
      // For Shopflo internal APIs, send the raw token WITHOUT Bearer prefix
      const isShopfloApi =
        endpoint.includes("/flo-settlement") || endpoint.includes("/heimdall");

      if (isShopfloApi) {
        defaultHeaders["Authorization"] = token;
      } else if (tokenType && tokenType !== "null" && tokenType.trim() !== "") {
        defaultHeaders["Authorization"] = `${tokenType} ${token}`;
      } else {
        defaultHeaders["Authorization"] = token;
      }
    }

    // Add mandatory headers for Shopflo APIs
    if (
      endpoint.includes("/flo-settlement") ||
      endpoint.includes("/heimdall")
    ) {
      defaultHeaders["x-api-key"] = "staging-secret-key";
      if (email) {
        defaultHeaders["x-shopflo-user-email"] = email;
      }
    }
  }

  if (body instanceof FormData) {
    delete defaultHeaders["Content-Type"];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { ...defaultHeaders, ...headers },
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type");
  let data: any;

  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch (e) {
      console.error("Failed to parse JSON response:", e);
    }
  } else {
    const text = await response.text();
    console.warn("Received non-JSON response:", text.substring(0, 100));
  }

  if (!response.ok) {
    let errorMessage = "Something went wrong. Please try again.";

    if (response.status === 401) {
      errorMessage =
        "Session expired or invalid credentials. Please login again.";
    } else if (response.status === 403) {
      errorMessage =
        "Access denied. You don't have permission to perform this action.";
    } else if (response.status === 404) {
      errorMessage = "The requested resource was not found.";
    } else if (response.status >= 500) {
      errorMessage =
        "Server error. Our team has been notified. Please try again later.";
    } else if (data?.message || data?.error) {
      errorMessage = data.message || data.error;
    }

    throw new Error(errorMessage);
  }

  return data as T;
}
