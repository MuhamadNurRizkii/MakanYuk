import { supabase } from "../lib/supabaseClient";

const TABLE_NAME = "notifications";

const NOTIFICATION_COLUMNS = `
  id_notification,
  id_user,
  id_order,
  type,
  title,
  message,
  is_read,
  created_at,
  read_at
`;

// ==========================================
// HELPER: GET AUTHENTICATED USER
// ==========================================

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
// HELPER: VALIDATE NOTIFICATION ID
// ==========================================

function validateNotificationId(id) {
  const validNumber =
    typeof id === "number" && Number.isSafeInteger(id) && id > 0;

  const validString = typeof id === "string" && /^[1-9]\d*$/.test(id);

  if (!validNumber && !validString) {
    throw new Error("ID notifikasi tidak valid.");
  }

  return String(id);
}

// ==========================================
// 1. GET NOTIFICATIONS
// ==========================================

export async function getNotifications({
  limit = 20,
  offset = 0,
  unreadOnly = false,
} = {}) {
  const user = await getAuthenticatedUser();

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Limit harus antara 1 sampai 100.");
  }

  if (!Number.isInteger(offset) || offset < 0) {
    throw new Error("Offset tidak valid.");
  }

  let query = supabase
    .from(TABLE_NAME)
    .select(NOTIFICATION_COLUMNS, {
      count: "exact",
    })
    .eq("id_user", user.id)
    .order("created_at", { ascending: false })
    .order("id_notification", { ascending: false })
    .range(offset, offset + limit - 1);

  if (unreadOnly) {
    query = query.eq("is_read", false);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Gagal mengambil notifikasi: ${error.message}`);
  }

  const total = count ?? 0;

  return {
    notifications: data ?? [],
    total,
    limit,
    offset,
    hasMore: offset + (data?.length ?? 0) < total,
  };
}

// ==========================================
// 2. GET UNREAD NOTIFICATION COUNT
// ==========================================

export async function getUnreadNotificationCount() {
  const user = await getAuthenticatedUser();

  const { count, error } = await supabase
    .from(TABLE_NAME)
    .select("id_notification", {
      count: "exact",
      head: true,
    })
    .eq("id_user", user.id)
    .eq("is_read", false);

  if (error) {
    throw new Error(`Gagal menghitung notifikasi: ${error.message}`);
  }

  return count ?? 0;
}

// ==========================================
// 3. MARK ONE NOTIFICATION AS READ
// ==========================================

export async function markNotificationAsRead(idNotification) {
  const user = await getAuthenticatedUser();

  const id = validateNotificationId(idNotification);

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq("id_notification", id)
    .eq("id_user", user.id)
    .eq("is_read", false)
    .select(NOTIFICATION_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal menandai notifikasi: ${error.message}`);
  }

  if (data) {
    return data;
  }

  // Jika sudah dibaca, operasi tetap dianggap idempotent.
  // Periksa apakah notifikasi memang milik pengguna ini.

  const { data: existing, error: lookupError } = await supabase
    .from(TABLE_NAME)
    .select(NOTIFICATION_COLUMNS)
    .eq("id_notification", id)
    .eq("id_user", user.id)
    .maybeSingle();

  if (lookupError) {
    throw new Error(`Gagal memeriksa notifikasi: ${lookupError.message}`);
  }

  if (!existing) {
    throw new Error("Notifikasi tidak ditemukan atau tidak memiliki akses.");
  }

  if (!existing.is_read) {
    throw new Error("Notifikasi gagal diperbarui. Silakan coba kembali.");
  }

  return existing;
}

// ==========================================
// 4. MARK ALL NOTIFICATIONS AS READ
// ==========================================

export async function markAllNotificationsAsRead() {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq("id_user", user.id)
    .eq("is_read", false)
    .select("id_notification");

  if (error) {
    throw new Error(`Gagal menandai semua notifikasi: ${error.message}`);
  }

  return {
    updatedCount: data?.length ?? 0,
    success: true,
  };
}

// ==========================================
// 5. SUBSCRIBE TO NOTIFICATIONS REALTIME
// ==========================================

export async function subscribeToNotifications({
  onInsert,
  onUpdate,
  onStatus,
} = {}) {
  const user = await getAuthenticatedUser();

  const channel = supabase
    .channel(`customer-notifications-${user.id}`)

    // Notifikasi baru
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: TABLE_NAME,
        filter: `id_user=eq.${user.id}`,
      },
      (payload) => {
        onInsert?.(payload.new, payload);
      },
    )

    // Perubahan status baca
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: TABLE_NAME,
        filter: `id_user=eq.${user.id}`,
      },
      (payload) => {
        onUpdate?.(payload.new, payload);
      },
    )

    .subscribe((status, error) => {
      onStatus?.(status, error);

      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error("Notification Realtime error:", status, error);
      }
    });

  return channel;
}

// ==========================================
// 6. UNSUBSCRIBE FROM NOTIFICATIONS
// ==========================================

export async function unsubscribeFromNotifications(channel) {
  if (!channel) return;

  const result = await supabase.removeChannel(channel);

  return result;
}
