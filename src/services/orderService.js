import { supabase } from "../lib/supabaseClient";

// ==========================================
// CONSTANTS
// ==========================================

export const ORDER_STATUS = {
  MENUNGGU: "menunggu",
  DIPROSES: "diproses",
  SIAP_DIAMBIL: "siap_diambil",
  SELESAI: "selesai",
};

export const PAYMENT_STATUS = {
  BELUM_BAYAR: "belum_bayar",
  DIBAYAR: "dibayar",
};

export const formatOrderStatus = (status) => {
  if (!status) return "Menunggu";
  const s = String(status).toLowerCase();
  if (s === "menunggu") return "Menunggu";
  if (s === "diproses" || s === "sedang dimasak") return "Sedang Dimasak";
  if (s === "siap_diambil" || s === "siap diambil") return "Siap Diambil";
  if (s === "selesai") return "Selesai";
  return status;
};

export const formatPaymentStatus = (status) => {
  if (!status) return "Belum Bayar";
  const s = String(status).toLowerCase();
  if (s === "dibayar" || s === "lunas") return "Lunas";
  if (s === "belum_bayar" || s === "belum bayar") return "Belum Bayar";
  return status;
};

const VALID_ORDER_STATUSES = Object.values(ORDER_STATUS);
const VALID_PAYMENT_STATUSES = Object.values(PAYMENT_STATUS);

// ==========================================
// VALIDATION HELPERS
// ==========================================

function validateOrderId(idOrder) {
  if (!idOrder) {
    throw new Error("ID pesanan tidak valid.");
  }

  const validNumber =
    typeof idOrder === "number" && Number.isSafeInteger(idOrder) && idOrder > 0;

  const validString = typeof idOrder === "string" && idOrder.trim().length > 0;

  if (!validNumber && !validString) {
    throw new Error("ID pesanan tidak valid.");
  }

  return String(idOrder).trim();
}

function isNumericId(id) {
  return typeof id === "number" || /^[1-9]\d*$/.test(String(id));
}

function validateStatus(status, validStatuses, fieldName) {
  if (!validStatuses.includes(status)) {
    throw new Error(`${fieldName} tidak valid.`);
  }
}

async function getAuthenticatedUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`Gagal memeriksa autentikasi: ${error.message}`);
  }

  if (!data.user) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  return data.user;
}

// ==========================================
// CUSTOMER: GET ORDER HISTORY
// ==========================================

export async function getCustomerOrders() {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_details (
        *,
        menus (
          foto
        )
      )
    `,
    )
    .eq("id_user", user.id)
    .order("tanggal_pesan", { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil riwayat pesanan: ${error.message}`);
  }

  return data;
}

// ==========================================
// CUSTOMER & SELLER: GET ORDER DETAIL
// ==========================================

export async function getOrderDetail(idOrder) {
  const validId = validateOrderId(idOrder);

  let query = supabase
    .from("orders")
    .select(
      `
      *,
      users (
        id_user,
        nama,
        no_hp,
        email
      ),
      order_details (
        *,
        menus (
          foto
        )
      )
    `,
    );

  if (isNumericId(validId)) {
    query = query.eq("id_order", validId);
  } else {
    query = query.eq("kode_order", validId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail pesanan: ${error.message}`);
  }

  if (!data) {
    throw new Error("Pesanan tidak ditemukan atau tidak memiliki akses.");
  }

  return data;
}

// ==========================================
// SELLER: GET ALL ORDERS
// ==========================================

export async function getSellerOrders({
  statusPesanan = null,
  statusPembayaran = null,
} = {}) {
  if (statusPesanan !== null) {
    validateStatus(statusPesanan, VALID_ORDER_STATUSES, "Status pesanan");
  }

  if (statusPembayaran !== null) {
    validateStatus(
      statusPembayaran,
      VALID_PAYMENT_STATUSES,
      "Status pembayaran",
    );
  }

  let query = supabase
    .from("orders")
    .select(
      `
      *,
      users (
        id_user,
        nama,
        no_hp,
        email
      ),
      order_details (
        *,
        menus (
          foto
        )
      )
    `,
    )
    .order("tanggal_pesan", { ascending: false });

  if (statusPesanan !== null) {
    query = query.eq("status_pesanan", statusPesanan);
  }

  if (statusPembayaran !== null) {
    query = query.eq("status_pembayaran", statusPembayaran);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Gagal mengambil daftar pesanan: ${error.message}`);
  }

  return data;
}

// ==========================================
// SELLER: UPDATE ORDER STATUS
// ==========================================

export async function updateOrderStatus(idOrder, statusPesanan) {
  const validId = validateOrderId(idOrder);

  validateStatus(statusPesanan, VALID_ORDER_STATUSES, "Status pesanan");

  let query = supabase
    .from("orders")
    .update({
      status_pesanan: statusPesanan,
    });

  if (isNumericId(validId)) {
    query = query.eq("id_order", validId);
  } else {
    query = query.eq("kode_order", validId);
  }

  const { data, error } = await query.select().single();

  if (error) {
    throw new Error(`Gagal memperbarui status pesanan: ${error.message}`);
  }

  return data;
}

// ==========================================
// SELLER: UPDATE PAYMENT STATUS
// ==========================================

export async function updatePaymentStatus(idOrder, statusPembayaran) {
  const validId = validateOrderId(idOrder);

  validateStatus(statusPembayaran, VALID_PAYMENT_STATUSES, "Status pembayaran");

  let query = supabase
    .from("orders")
    .update({
      status_pembayaran: statusPembayaran,
    });

  if (isNumericId(validId)) {
    query = query.eq("id_order", validId);
  } else {
    query = query.eq("kode_order", validId);
  }

  const { data, error } = await query.select().single();

  if (error) {
    throw new Error(`Gagal memperbarui status pembayaran: ${error.message}`);
  }

  return data;
}
