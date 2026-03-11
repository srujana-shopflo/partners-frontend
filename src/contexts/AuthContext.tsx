import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { loginPartner, verifyOtp, registerPartner } from '@/lib/authService';

interface Partner {
  id: string;
  name: string;
  email: string;
  phone: string;
  user_id: string;
}

interface AuthContextType {
  partner: Partner | null;
  loading: boolean;
  isAuthenticated: boolean;
  contextId: string | null;
  setContextId: (id: string | null) => void;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; contextId?: string }>;
  verifyOtpCode: (otp: string) => Promise<{ error: Error | null }>;
  signUp: (payload: any) => Promise<{ error: Error | null }>;
  signOut: () => void;
  refreshPartner: () => Promise<void>;
}

const defaultAuthContext: AuthContextType = {
  partner: null,
  loading: true,
  isAuthenticated: false,
  contextId: null,
  setContextId: () => {},
  signIn: async () => ({ error: new Error('AuthProvider not initialized') }),
  verifyOtpCode: async () => ({ error: new Error('AuthProvider not initialized') }),
  signUp: async () => ({ error: new Error('AuthProvider not initialized') }),
  signOut: () => {},
  refreshPartner: async () => {},
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const base64 = token.split('.')[1];
    const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [contextId, setContextId] = useState<string | null>(null);

  const isAuthenticated = !!localStorage.getItem('access_token');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const storedPartner = localStorage.getItem('partner_data');
    if (token && storedPartner) {
      try {
        setPartner(JSON.parse(storedPartner));
      } catch {
        localStorage.removeItem('partner_data');
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await loginPartner(email, password);
      const cId = response?.data?.context_id;
      if (cId) {
        setContextId(cId);
        localStorage.setItem('context_id', cId);
        localStorage.setItem('pending_email', email);
        return { error: null, contextId: cId };
      }
      return { error: new Error('No context_id received from server') };
    } catch (err: any) {
      return { error: err };
    }
  };

  const verifyOtpCode = async (otp: string) => {
    const cId = contextId || localStorage.getItem('context_id');
    if (!cId) {
      return { error: new Error('No context_id found. Please sign in again.') };
    }
    try {
      const response = await verifyOtp(cId, otp);
      if (response?.success && response?.data?.access_token) {
        const accessToken = response.data.access_token;
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', response.data.refresh_token);
        localStorage.setItem('token_type', response.data.token_type);
        localStorage.setItem('access_token_expires_at', String(response.data.access_token_expires_at));

        // Decode JWT to extract user_id
        const decoded = decodeJwtPayload(accessToken);
        const userId = decoded?.payload?.user_id || '';
        const oid = decoded?.payload?.oid || '';

        const email = localStorage.getItem('pending_email') || oid;
        const partnerData: Partner = {
          id: userId,
          name: email.split('@')[0],
          email,
          phone: '',
          user_id: userId,
        };
        setPartner(partnerData);
        localStorage.setItem('partner_data', JSON.stringify(partnerData));

        localStorage.removeItem('context_id');
        localStorage.removeItem('pending_email');
        setContextId(null);

        return { error: null };
      }
      return { error: new Error('OTP verification failed') };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signUp = async (payload: any) => {
    try {
      await registerPartner(payload);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signOut = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('token_type');
    localStorage.removeItem('access_token_expires_at');
    localStorage.removeItem('partner_data');
    localStorage.removeItem('context_id');
    localStorage.removeItem('pending_email');
    setPartner(null);
    setContextId(null);
  };

  const refreshPartner = async () => {
    // Could fetch partner details from API in the future
  };

  return (
    <AuthContext.Provider value={{
      partner,
      loading,
      isAuthenticated,
      contextId,
      setContextId,
      signIn,
      verifyOtpCode,
      signUp,
      signOut,
      refreshPartner,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
