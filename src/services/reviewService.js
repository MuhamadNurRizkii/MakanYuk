
import { supabase } from "../lib/supabaseClient";

// =========================================
// VALIDASI
// =========================================

const validateRating = (rating) => {
  const r = Number(rating);

  if (!Number.isInteger(r) || r < 1 || r > 5) {
    throw new Error("Rating harus berupa angka 1 - 5.");
  }

  return r;
};

async function getAuthenticatedUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  if (!data.user) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  return data.user;
}

// =========================================
// GET ULASAN SATU MENU
// =========================================

export const getMenuReviews = async (idMenu) => {
  const { data, error } = await supabase
    .from("reviews")
    .select(`
      id_review,
      id_menu,
      id_order,
      id_user,
      rating,
      komentar,
      created_at
    `)
    .eq("id_menu", idMenu)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil review:", error);
    throw error;
  }

  const reviews = data || [];

  // Ambil nama pelanggan secara terpisah
  const userIds = [
    ...new Set(reviews.map((r) => r.id_user).filter(Boolean))
  ];

  let usersMap = {};

  if (userIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id_user, nama")
      .in("id_user", userIds);

    if (usersError) {
      console.warn("Nama pelanggan tidak berhasil dimuat:", usersError);
    } else {
      usersMap = Object.fromEntries(
        (users || []).map((u) => [u.id_user, u.nama])
      );
    }
  }

  const mappedReviews = reviews.map((r) => ({
    ...r,
    users: {
      nama: usersMap[r.id_user] || "Pelanggan"
    }
  }));

  const totalReviews = mappedReviews.length;

  const averageRating = totalReviews
    ? mappedReviews.reduce(
        (sum, r) => sum + Number(r.rating || 0),
        0
      ) / totalReviews
    : 0;

  return {
    reviews: mappedReviews,
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews
  };
};

// =========================================
// GET REVIEW MILIK USER PADA PESANAN
// =========================================

export const getMyReviewsForOrder = async (idOrder) => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("reviews")
    .select("id_review, id_menu, id_order, rating, komentar")
    .eq("id_order", idOrder)
    .eq("id_user", user.id);

  if (error) throw error;

  return data || [];
};

// =========================================
// GET SEMUA REVIEW MILIK USER
// =========================================

export const getMyReviews = async () => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("reviews")
    .select("id_review, id_menu, id_order, rating, komentar")
    .eq("id_user", user.id);

  if (error) throw error;

  return data || [];
};

// =========================================
// CREATE REVIEW
// =========================================

export const createReview = async ({
  idMenu,
  idOrder = null,
  rating,
  komentar = ""
}) => {
  const user = await getAuthenticatedUser();
  const validRating = validateRating(rating);

  if (!idMenu) {
    throw new Error("Menu tidak valid.");
  }

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      id_menu: idMenu,
      id_order: idOrder,
      id_user: user.id,
      rating: validRating,
      komentar: komentar.trim() || null
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "Kamu sudah memberi ulasan untuk menu ini pada pesanan tersebut."
      );
    }

    throw error;
  }

  return data;
};

// =========================================
// DELETE REVIEW
// =========================================

export const deleteReview = async (idReview) => {
  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id_review", idReview);

  if (error) throw error;
};
