import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  loginPartner,
  verifyOtp,
  registerPartner,
  getPartnerProfile,
} from "@/lib/authService";

import type { Partner } from "@/types/api";

export type { Partner };

interface AuthContextType {
  partner: Partner | null;
  loading: boolean;
  contextId: string | null;
  isAuthenticated: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: Error | null; contextId?: string }>;
  verifyOtpCode: (otp: string) => Promise<{ error: Error | null }>;
  register: (payload: any) => Promise<{ error: Error | null }>;
  signUp: (payload: any) => Promise<{ error: Error | null }>;
  signOut: () => void;
  refreshPartner: () => Promise<void>;
  updatePartnerData: (data: Partner) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [contextId, setContextId] = useState<string | null>(
    localStorage.getItem("context_id"),
  );

  // Helper to decode JWT payload safely
  function decodeJwtPayload(token: string): Record<string, any> | null {
    try {
      const base64 = token.split(".")[1];
      const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  useEffect(() => {
    const savedPartner = localStorage.getItem("partner_data");
    const token = localStorage.getItem("access_token");

    if (savedPartner && token) {
      try {
        const parsed = JSON.parse(savedPartner);
        if (parsed && !parsed.partner_id && parsed.id) {
          parsed.partner_id = parsed.id;
        }
        setPartner(parsed);
        setIsAuthenticated(true);

        // Fetch latest profile in background
        const partnerId = parsed.partner_id || parsed.id;
        if (partnerId) {
          getPartnerProfile(partnerId).then((resp) => {
            if (resp.success && resp.data) {
              const updatedPartner = {
                ...resp.data,
                id: resp.data.partner_id,
              };
              setPartner(updatedPartner);
              localStorage.setItem(
                "partner_data",
                JSON.stringify(updatedPartner),
              );
            }
          });
        }
      } catch (e) {
        console.error("Failed to parse saved partner data:", e);
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await loginPartner(email, password);
      if (response.success && response.data.context_id) {
        setContextId(response.data.context_id);
        localStorage.setItem("context_id", response.data.context_id);
        localStorage.setItem("pending_email", email);
        return { error: null, contextId: response.data.context_id };
      }
      return { error: new Error(response.message || "Login failed") };
    } catch (err: any) {
      return { error: err };
    }
  };

  const verifyOtpCode = async (otp: string) => {
    try {
      if (!contextId) throw new Error("No context ID found");

      const response = await verifyOtp(contextId, otp);

      if (response?.success && response?.data?.access_token) {
        const accessToken = response.data.access_token;
        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("token_type", response.data.token_type || "");
        localStorage.setItem(
          "access_token_expires_at",
          String(response.data.access_token_expires_at),
        );

        // Extract email and name from JWT (only for display, NOT for partner_id)
        const decoded = decodeJwtPayload(accessToken);
        const payload = decoded || {};
        const claims = payload.payload || {};

        const email =
          claims.oid ||
          payload.oid ||
          localStorage.getItem("pending_email") ||
          "";
        const name =
          claims.name || payload.name || email.split("@")[0] || "Partner";

        const jwtUserId =
          claims.partner_id ||
          payload.partner_id ||
          claims.user_id ||
          payload.user_id ||
          claims.sub ||
          payload.sub ||
          "";

        // Use the settlement partner_id saved during registration (Signup page)
        // We use an email-keyed key to ensure it persists across sessions for the same user
        const persistenceKey = email
          ? `settlement_id_${email}`
          : "settlement_partner_id";
        const persistentSettlementId =
          localStorage.getItem(persistenceKey) ||
          localStorage.getItem("settlement_partner_id") ||
          "";

        if (!persistentSettlementId && !jwtUserId) {
          console.error("No partner_id found in localStorage or JWT.");
        }

        const effectivePartnerId = persistentSettlementId || jwtUserId;

        const finalPartnerData: Partner = {
          partner_id: effectivePartnerId,
          id: effectivePartnerId, // Keep both for compatibility
          name: name,
          email: email,
          phone_number: "",
          revenue_share_percentage: 0,
          revenue_sharing_months: 0,
          business_details: {
            city: "",
            state: "",
            country: "India",
            bank_name: "",
            ifsc_code: "",
            gst_number: "",
            postal_code: "",
            address_line1: "",
            address_line2: "",
            account_number: "",
            account_holder_name: "",
          },
          partner_percentage_calculator: "PERCENTAGE",
          created_at: Date.now(),
          updated_at: Date.now(),
          external_partner_id: null,
          agency_type: "",
          number_of_brands: 0,
        };

        setPartner(finalPartnerData);
        setIsAuthenticated(true);
        localStorage.setItem("partner_data", JSON.stringify(finalPartnerData));

        localStorage.removeItem("context_id");
        localStorage.removeItem("pending_email");
        setContextId(null);

        // Fetch full profile immediately after login to get all fields
        if (effectivePartnerId) {
          getPartnerProfile(effectivePartnerId)
            .then((resp) => {
              if (resp.success && resp.data) {
                const fullPartner = { ...resp.data, id: resp.data.partner_id };
                setPartner(fullPartner);
                localStorage.setItem(
                  "partner_data",
                  JSON.stringify(fullPartner),
                );
                // Also update the persistent email-keyed settlement ID if we have the email
                if (fullPartner.email) {
                  localStorage.setItem(
                    `settlement_id_${fullPartner.email}`,
                    fullPartner.partner_id,
                  );
                }
              }
            })
            .catch(async (e) => {
              // Fallback: Try to discover profile without an ID (using token/email headers)
              try {
                const { getMyProfile } = await import("@/lib/authService");
                const resp = await getMyProfile();
                if (resp.success && resp.data) {
                  const discoveredPartner = {
                    ...resp.data,
                    id: resp.data.partner_id,
                  };
                  setPartner(discoveredPartner);
                  localStorage.setItem(
                    "partner_data",
                    JSON.stringify(discoveredPartner),
                  );
                  if (discoveredPartner.email) {
                    localStorage.setItem(
                      `settlement_id_${discoveredPartner.email}`,
                      discoveredPartner.partner_id,
                    );
                  }
                }
              } catch (discoveryError) {
                // Last ditch effort: search by email
                try {
                  const { findPartnerByEmail } =
                    await import("@/lib/authService");
                  const searchResponse = await findPartnerByEmail(email);
                  if (
                    searchResponse.success &&
                    searchResponse.data &&
                    searchResponse.data.length > 0
                  ) {
                    const foundPartner = {
                      ...searchResponse.data[0],
                      id: searchResponse.data[0].partner_id,
                    };
                    setPartner(foundPartner);
                    localStorage.setItem(
                      "partner_data",
                      JSON.stringify(foundPartner),
                    );
                    if (foundPartner.email) {
                      localStorage.setItem(
                        `settlement_id_${foundPartner.email}`,
                        foundPartner.partner_id,
                      );
                    }
                  }
                } catch (searchError) {
                  console.error("Profile recovery failed:", searchError);
                }
              }
            });
        }

        return { error: null };
      }
      return {
        error: new Error(response.message || "OTP verification failed"),
      };
    } catch (err: any) {
      return { error: err };
    }
  };

  const register = async (payload: any) => {
    try {
      const response = await registerPartner(payload);
      if (response.success && response.data) {
        // Save the REAL partner_id from registration permanently
        // This key survives logout so it can be reused on next login
        // We use an email-keyed key to be safe with multiple users
        if (response.data.email) {
          localStorage.setItem(
            `settlement_id_${response.data.email}`,
            response.data.partner_id,
          );
        }
        localStorage.setItem("settlement_partner_id", response.data.partner_id);

        const partnerData: Partner = {
          ...response.data,
          id: response.data.partner_id,
        };
        setPartner(partnerData);
        localStorage.setItem("partner_data", JSON.stringify(partnerData));
        return { error: null };
      }
      return { error: new Error(response.message || "Registration failed") };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signOut = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token_type");
    localStorage.removeItem("access_token_expires_at");
    localStorage.removeItem("partner_data");
    // We intentionally DO NOT remove settlement_id_<email> to allow persistence across logouts
    setPartner(null);
    setIsAuthenticated(false);
  };

  const refreshPartner = async () => {
    const partnerId = partner?.partner_id;
    if (!partnerId) return;

    try {
      const response = await getPartnerProfile(partnerId);
      if (response.success && response.data) {
        const updatedPartner = {
          ...response.data,
          id: response.data.partner_id,
        };
        setPartner(updatedPartner);
        localStorage.setItem("partner_data", JSON.stringify(updatedPartner));
        if (updatedPartner.email) {
          localStorage.setItem(
            `settlement_id_${updatedPartner.email}`,
            updatedPartner.partner_id,
          );
        }
      }
    } catch (err: any) {
      // Fallback: Try to discover profile without an ID
      try {
        const { getMyProfile } = await import("@/lib/authService");
        const resp = await getMyProfile();
        if (resp.success && resp.data) {
          const discoveredPartner = { ...resp.data, id: resp.data.partner_id };
          setPartner(discoveredPartner);
          localStorage.setItem(
            "partner_data",
            JSON.stringify(discoveredPartner),
          );
          if (discoveredPartner.email) {
            localStorage.setItem(
              `settlement_id_${discoveredPartner.email}`,
              discoveredPartner.partner_id,
            );
          }
        }
      } catch (discoveryError) {
        console.error("Refresh partner discovery failed:", discoveryError);
      }
    }
  };

  const updatePartnerData = (data: Partner) => {
    const updatedPartner = { ...data, id: data.partner_id };
    setPartner(updatedPartner);
    localStorage.setItem("partner_data", JSON.stringify(updatedPartner));
    if (updatedPartner.email) {
      localStorage.setItem(
        `settlement_id_${updatedPartner.email}`,
        updatedPartner.partner_id,
      );
    }
  };

  return (
    <AuthContext.Provider
      value={{
        partner,
        loading,
        contextId,
        isAuthenticated,
        signIn,
        verifyOtpCode,
        register,
        signUp: register,
        signOut,
        refreshPartner,
        updatePartnerData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
