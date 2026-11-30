import { supabase } from "../lib/supabaseClient";

// ===================================
// REGISTER
// ===================================
export const register = async ({ nama, email, noHp, password }) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        nama: nama.trim(),
        no_hp: noHp?.trim() || null,
      },
    },
  });

  return { data, error };
};

// ===================================
// LOGIN
// ===================================
export const login = async ({ email, password }) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  return { data, error };
};

// ===================================
// LOGOUT
// ===================================
export const logout = async () => {
  const { error } = await supabase.auth.signOut();

  return { error };
};
