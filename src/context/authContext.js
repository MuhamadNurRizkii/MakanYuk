import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";
import { login as loginService, register as registerService, logout as logoutService } from "../services/authService";
import { getUserProfile } from "../services/profileService";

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

  // Mengambil profil lengkap (termasuk foto_profil & avatar_url) melalui profileService
  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setProfileLoading(false);
      return null;
    }

    setProfileLoading(true);
    try {
      const data = await getUserProfile();
      setProfile(data);
      return data;
    } catch (error) {
      console.error("Gagal mengambil profil:", error.message);
      setProfile(null);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;

    const loadInitialProfile = async () => {
      if (!userId) {
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      // Bersihkan profil akun lama segera saat userId berganti
      setProfile(null);
      setProfileLoading(true);

      try {
        const data = await getUserProfile();
        if (!active) return;
        setProfile(data);
      } catch (error) {
        if (!active) return;
        console.error("Gagal mengambil profil:", error.message);
        setProfile(null);
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadInitialProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  // Sinkronisasi state profil langsung setelah update/upload/remove di ProfilePage
  const updateProfileData = useCallback((nextProfile) => {
    if (!nextProfile) return;
    setProfile((prev) => ({
      ...(prev || {}),
      ...nextProfile,
    }));
  }, []);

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
    refreshProfile,
    updateProfileData,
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
