import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface Partner {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  total_brands: number;
  agency_type: 'shopify_website_developer' | 'cro' | 'marketing_and_ads';
  hq_location: string | null;
  gst_number: string | null;
  pan_number: string | null;
  business_legal_name: string | null;
  business_address: string | null;
  bank_account_number: string | null;
  bank_ifsc_code: string | null;
  bank_name: string | null;
  bank_beneficiary_name: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  partner: Partner | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, partnerData: Pick<Partner, 'name' | 'email' | 'phone' | 'total_brands' | 'agency_type'> & { hq_location?: string }) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshPartner: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPartner = async (userId: string) => {
    const { data, error } = await supabase
      .from('partners')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (!error && data) {
      setPartner(data as Partner);
    }
  };

  const refreshPartner = async () => {
    if (user) {
      await fetchPartner(user.id);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Use setTimeout to avoid potential deadlocks
          setTimeout(() => fetchPartner(session.user.id), 0);
        } else {
          setPartner(null);
        }
        
        setLoading(false);
      }
    );

    // THEN get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchPartner(session.user.id);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (
    email: string, 
    password: string, 
    partnerData: Pick<Partner, 'name' | 'email' | 'phone' | 'total_brands' | 'agency_type'> & { hq_location?: string }
  ) => {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        emailRedirectTo: window.location.origin
      }
    });
    
    if (error) return { error };
    
    if (data.user) {
      const { error: partnerError } = await supabase
        .from('partners')
        .insert({
          user_id: data.user.id,
          ...partnerData
        });
      
      if (partnerError) return { error: partnerError };
    }
    
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setPartner(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      partner, 
      loading, 
      signIn, 
      signUp, 
      signOut,
      refreshPartner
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
