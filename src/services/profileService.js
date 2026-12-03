import { supabase } from "../lib/supabaseClient";

const TABLE_NAME = "users";
const BUCKET_NAME = "profile-photos";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

const ALLOWED_FILE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// ==========================================
// HELPER: GET AUTHENTICATED USER
// ==========================================

async function getAuthenticatedUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`Gagal memeriksa akun: ${error.message}`);
  }

  if (!data.user) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  return data.user;
}

// ==========================================
// HELPER: FORMAT PROFILE
// ==========================================

function formatProfile(profile) {
  if (!profile) return null;

  let avatarUrl = null;

  if (profile.foto_profil) {
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(profile.foto_profil);

    avatarUrl = data.publicUrl;
  }

  return {
    ...profile,
    avatar_url: avatarUrl,
  };
}

// ==========================================
// HELPER: VALIDATE PHOTO
// ==========================================

function validatePhoto(file) {
  if (!file || typeof file.size !== "number") {
    throw new Error("File foto tidak valid.");
  }

  if (!ALLOWED_FILE_TYPES[file.type]) {
    throw new Error("Format foto harus JPG, PNG, atau WEBP.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto maksimal 2 MB.");
  }
}

// ==========================================
// HELPER: GET CURRENT PROFILE
// ==========================================

async function getCurrentProfile(userId) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(
      `
      id_user,
      nama,
      email,
      no_hp,
      role,
      foto_profil
    `,
    )
    .eq("id_user", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil profil: ${error.message}`);
  }

  if (!data) {
    throw new Error("Data profil tidak ditemukan.");
  }

  return data;
}

// ==========================================
// HELPER: CHECK OWNED PHOTO PATH
// ==========================================

function getOwnedPhotoPath(path, userId) {
  if (
    typeof path !== "string" ||
    !path.startsWith(`${userId}/`) ||
    path.includes("..") ||
    path.startsWith("/")
  ) {
    return null;
  }

  return path;
}

// ==========================================
// 1. GET USER PROFILE
// ==========================================

export async function getUserProfile() {
  const user = await getAuthenticatedUser();

  const profile = await getCurrentProfile(user.id);

  return formatProfile(profile);
}

// ==========================================
// 2. UPDATE USER PROFILE
// ==========================================

export async function updateUserProfile({ nama, no_hp }) {
  const user = await getAuthenticatedUser();

  const updates = {};

  if (nama !== undefined) {
    if (typeof nama !== "string" || !nama.trim()) {
      throw new Error("Nama tidak boleh kosong.");
    }

    updates.nama = nama.trim();
  }

  if (no_hp !== undefined) {
    if (typeof no_hp !== "string") {
      throw new Error("Nomor telepon tidak valid.");
    }

    updates.no_hp = no_hp.trim() || null;
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("Tidak ada perubahan profil.");
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(updates)
    .eq("id_user", user.id)
    .select(
      `
      id_user,
      nama,
      email,
      no_hp,
      role,
      foto_profil
    `,
    )
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui profil: ${error.message}`);
  }

  return formatProfile(data);
}

// ==========================================
// 3. UPLOAD PROFILE PHOTO
// ==========================================

export async function uploadProfilePhoto(file) {
  const user = await getAuthenticatedUser();

  // Validasi file sebelum upload
  validatePhoto(file);

  // Ambil profil dan foto lama
  const currentProfile = await getCurrentProfile(user.id);

  const oldPhotoPath = currentProfile.foto_profil;

  // Buat nama file unik
  const extension = ALLOWED_FILE_TYPES[file.type];

  if (!globalThis.crypto?.randomUUID) {
    throw new Error("Browser tidak mendukung pembuatan ID file yang aman.");
  }

  const fileName = `${globalThis.crypto.randomUUID()}.${extension}`;

  // Setiap pengguna memiliki folder sendiri
  const newPhotoPath = `${user.id}/${fileName}`;

  // Upload foto baru terlebih dahulu
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(newPhotoPath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);
  }

  // Update path foto pada database
  const { data, error: updateError } = await supabase
    .from(TABLE_NAME)
    .update({
      foto_profil: newPhotoPath,
    })
    .eq("id_user", user.id)
    .select(
      `
      id_user,
      nama,
      email,
      no_hp,
      role,
      foto_profil
    `,
    )
    .single();

  // Jika update database gagal, hapus file baru
  if (updateError) {
    const { error: cleanupError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([newPhotoPath]);

    if (cleanupError) {
      console.error(
        "Gagal membersihkan foto yang tidak terpakai:",
        cleanupError.message,
      );
    }

    throw new Error(`Gagal menyimpan foto profil: ${updateError.message}`);
  }

  // Database sudah menunjuk foto baru.
  // Sekarang foto lama boleh dibersihkan.
  let cleanupWarning = null;

  const safeOldPath = getOwnedPhotoPath(oldPhotoPath, user.id);

  if (safeOldPath && safeOldPath !== newPhotoPath) {
    const { error: removeError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([safeOldPath]);

    if (removeError) {
      cleanupWarning =
        "Foto baru berhasil disimpan, tetapi foto lama gagal dihapus.";
    }
  }

  return {
    profile: formatProfile(data),
    cleanupWarning,
  };
}

// ==========================================
// 4. REMOVE PROFILE PHOTO
// ==========================================

export async function removeProfilePhoto() {
  const user = await getAuthenticatedUser();

  const currentProfile = await getCurrentProfile(user.id);

  const oldPhotoPath = getOwnedPhotoPath(currentProfile.foto_profil, user.id);

  if (!oldPhotoPath) {
    if (currentProfile.foto_profil) {
      throw new Error("Path foto profil tidak valid. Hubungi administrator.");
    }

    return {
      profile: formatProfile(currentProfile),
      cleanupWarning: null,
    };
  }

  // Kosongkan referensi foto di database terlebih dahulu
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      foto_profil: null,
    })
    .eq("id_user", user.id)
    .select(
      `
      id_user,
      nama,
      email,
      no_hp,
      role,
      foto_profil
    `,
    )
    .single();

  if (error) {
    throw new Error(`Gagal menghapus foto profil: ${error.message}`);
  }

  // Setelah database berhasil diperbarui,
  // hapus objek lama dari Storage.
  const { error: removeError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([oldPhotoPath]);

  let cleanupWarning = null;

  if (removeError) {
    cleanupWarning =
      "Foto sudah dilepas dari profil, tetapi file lama gagal dibersihkan.";
  }

  return {
    profile: formatProfile(data),
    cleanupWarning,
  };
}
