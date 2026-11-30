// Static UI configuration - NOT dynamic data from database
// These are display-only constants for the UI, not fake database records.

// Pickup time slot options (static UI config)
export const PICKUP_TIME_SLOTS = [
  "Istirahat 1 (10:00 - 10:30)",
  "Istirahat Siang (12:00 - 12:45)",
  "Jeda Kuliah Sore (14:30 - 15:00)",
  "Segera / 15 Menit Lagi"
];

// Static category options for Add/Edit menu forms
// These will be replaced by categories fetched from Supabase CATEGORIES table
export const STATIC_CATEGORIES = [
  "Nasi & Lauk",
  "Mie & Pasta",
  "Camilan",
  "Minuman"
];

// Order status flow (static UI config)
export const ORDER_STATUS_STEPS = [
  { num: 1, label: "Pesanan Masuk", key: "Pesanan Masuk" },
  { num: 2, label: "Sedang Dimasak", key: "Sedang Dimasak" },
  { num: 3, label: "Siap Diambil", key: "Siap Diambil" },
  { num: 4, label: "Selesai", key: "Selesai" }
];
