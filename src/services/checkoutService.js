import { supabase } from "../lib/supabaseClient";

// ==========================================
// CREATE CHECKOUT
// ==========================================

export const checkoutCart = async ({
  waktuPengambilan,
  metodePembayaran,
  catatan = "",
}) => {
  // Validasi input frontend
  if (!waktuPengambilan) {
    throw new Error("Waktu pengambilan wajib diisi.");
  }

  if (!metodePembayaran) {
    throw new Error("Metode pembayaran wajib dipilih.");
  }

  const allowedMethods = ["tunai", "qris"];

  if (!allowedMethods.includes(metodePembayaran)) {
    throw new Error("Metode pembayaran tidak valid.");
  }

  const pickupDate = new Date(waktuPengambilan);

  if (Number.isNaN(pickupDate.getTime())) {
    throw new Error("Format waktu pengambilan tidak valid.");
  }

  if (pickupDate <= new Date()) {
    throw new Error("Waktu pengambilan harus di masa depan.");
  }

  // Jalankan database function
  const { data, error } = await supabase.rpc("checkout_cart", {
    p_waktu_pengambilan: pickupDate.toISOString(),
    p_metode_pembayaran: metodePembayaran,
    p_catatan: catatan.trim() || null,
  });

  if (error) {
    console.error("Checkout Error:", error);

    throw new Error(error.message || "Terjadi kesalahan saat checkout.");
  }

  if (!data?.success) {
    throw new Error(data?.message || "Checkout gagal diproses.");
  }

  return data;
};
