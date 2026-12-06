import { supabase } from "../lib/supabaseClient";

// ==========================================
// CHECKOUT CONSTANTS
// ==========================================

export const SERVICE_TYPES = Object.freeze({
  DINE_IN: "dine_in",
  TAKEAWAY: "takeaway",
});

const ALLOWED_SERVICE_TYPES = Object.values(SERVICE_TYPES);

const ALLOWED_PAYMENT_METHODS = ["tunai", "qris"];

// ==========================================
// VALIDATION HELPERS
// ==========================================

/**
 * Validasi dan konversi waktu layanan.
 *
 * Menerima:
 * - Date object
 * - ISO string
 * - datetime-local string
 */
function parseServiceDate(value) {
  if (!value) {
    throw new Error("Waktu layanan wajib diisi.");
  }

  const date =
    value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Format waktu layanan tidak valid.");
  }

  if (date.getTime() <= Date.now()) {
    throw new Error("Waktu layanan harus berada di masa depan.");
  }

  return date;
}

/**
 * Validasi jenis layanan.
 */
function validateServiceType(jenisLayanan) {
  if (!ALLOWED_SERVICE_TYPES.includes(jenisLayanan)) {
    throw new Error("Jenis layanan tidak valid. Pilih Dine-In atau Takeaway.");
  }
}

/**
 * Validasi metode pembayaran.
 */
function validatePaymentMethod(metodePembayaran) {
  if (!metodePembayaran) {
    throw new Error("Metode pembayaran wajib dipilih.");
  }

  if (!ALLOWED_PAYMENT_METHODS.includes(metodePembayaran)) {
    throw new Error("Metode pembayaran tidak valid.");
  }
}

// ==========================================
// SERVICE TYPE HELPERS
// ==========================================

/**
 * Mengubah kode jenis layanan menjadi label.
 */
export function formatServiceType(jenisLayanan) {
  switch (jenisLayanan) {
    case SERVICE_TYPES.DINE_IN:
      return "Dine-In";

    case SERVICE_TYPES.TAKEAWAY:
      return "Takeaway";

    default:
      return "Tidak diketahui";
  }
}

/**
 * Mendapatkan label waktu berdasarkan jenis layanan.
 */
export function getServiceTimeLabel(jenisLayanan) {
  return jenisLayanan === SERVICE_TYPES.DINE_IN
    ? "Estimasi Waktu Kedatangan"
    : "Waktu Pengambilan";
}

/**
 * Mendapatkan deskripsi jenis layanan.
 */
export function getServiceDescription(jenisLayanan) {
  return jenisLayanan === SERVICE_TYPES.DINE_IN
    ? "Pesanan disiapkan untuk dinikmati di restoran."
    : "Pesanan disiapkan untuk dibawa pulang.";
}

// ==========================================
// CREATE CHECKOUT
// ==========================================

/**
 * Membuat pesanan berdasarkan keranjang pelanggan.
 *
 * Proses checkout tetap menggunakan PostgreSQL RPC
 * checkout_cart agar seluruh transaksi database yang
 * sudah ada tetap dipertahankan.
 *
 * @param {Object} params
 * @param {string|Date} params.waktuPengambilan
 * @param {"dine_in"|"takeaway"} params.jenisLayanan
 * @param {"tunai"|"qris"} params.metodePembayaran
 * @param {string} params.catatan
 *
 * @returns {Promise<Object>}
 */
export const checkoutCart = async ({
  waktuPengambilan,
  jenisLayanan = SERVICE_TYPES.TAKEAWAY,
  metodePembayaran,
  catatan = "",
} = {}) => {
  // 1. Validasi jenis layanan
  validateServiceType(jenisLayanan);

  // 2. Validasi metode pembayaran
  validatePaymentMethod(metodePembayaran);

  // 3. Validasi waktu layanan
  const serviceDate = parseServiceDate(waktuPengambilan);

  // 4. Normalisasi catatan
  const normalizedNote = typeof catatan === "string" ? catatan.trim() : "";

  // 5. Jalankan PostgreSQL RPC
  const { data, error } = await supabase.rpc("checkout_cart", {
    p_waktu_pengambilan: serviceDate.toISOString(),
    p_jenis_layanan: jenisLayanan,
    p_metode_pembayaran: metodePembayaran,
    p_catatan: normalizedNote || null,
  });

  // 6. Penanganan error Supabase
  if (error) {
    console.error("Checkout Error:", error);

    if (
      error.code === "PGRST202" ||
      /could not find the function|schema cache/i.test(error.message || "")
    ) {
      throw new Error(
        "Fungsi checkout_cart belum mendukung jenis layanan. " +
          "Perbarui PostgreSQL RPC terlebih dahulu.",
      );
    }

    throw new Error(error.message || "Terjadi kesalahan saat checkout.");
  }

  // 7. Validasi hasil checkout
  if (!data?.success) {
    throw new Error(data?.message || "Checkout gagal diproses.");
  }

  return data;
};
