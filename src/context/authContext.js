import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { login as loginService, register as registerService, logout as logoutService } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  // Inisialisasi session awal & memantau perubahan autentikasi
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === "SIGNED_OUT" || !session) {
        setProfile(null);
        localStorage.removeItem("kantinkita_cart");
        localStorage.removeItem("kantinkita_orders");
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  // Mengambil profil dari tabel users
  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      if (!userId) {
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);

      const { data, error } = await supabase
        .from("users")
        .select(
          `
          id_user,
          nama,
          email,
          no_hp,
          role,
          created_at
        `,
        )
        .eq("id_user", userId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Gagal mengambil profil:", error.message);
        setProfile(null);
      } else {
        setProfile(data);
      }

      setProfileLoading(false);
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  // Auth actions wrappers
  const login = async ({ email, password }) => {
    return await loginService({ email, password });
  };

  const register = async ({ nama, email, noHp, password }) => {
    return await registerService({ nama, email, noHp, password });
  };

  const logout = async () => {
    localStorage.removeItem("kantinkita_cart");
    localStorage.removeItem("kantinkita_orders");
    const res = await logoutService();
    setSession(null);
    setProfile(null);
    return res;
  };

  const role = profile?.role || null;
  const isSeller = role === "penjual" || role === "seller";
  const isCustomer = role === "pelanggan" || role === "customer";

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    role,
    isSeller,
    isCustomer,
    loading,
    profileLoading,
    login,
    register,
    logout,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
};

export default AuthContext;
