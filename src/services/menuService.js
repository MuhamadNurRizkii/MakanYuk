import { supabase } from "../lib/supabaseClient";

const BUCKET = "menu-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// =========================================
// VALIDASI FOTO
// =========================================

const validateImage = (file) => {
  if (!file) return;

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Format foto harus JPG, PNG, atau WebP.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }
};

// =========================================
// UPLOAD FOTO
// =========================================

const uploadMenuImage = async (file) => {
  if (!file) return null;

  validateImage(file);

  const extension = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  }[file.type];

  const filePath = `${crypto.randomUUID()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  return data.path;
};

// =========================================
// PUBLIC URL FOTO
// =========================================

export const getMenuImageUrl = (path) => {
  if (!path) return null;

  if (
    typeof path === "string" &&
    (path.startsWith("http://") ||
      path.startsWith("https://") ||
      path.startsWith("/assets/") ||
      path.startsWith("data:"))
  ) {
    return path;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return data?.publicUrl || null;
};

// =========================================
// DELETE FOTO DARI STORAGE
// =========================================

const deleteMenuImage = async (path) => {
  if (!path) return;

  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) throw error;
};

// =========================================
// GET ALL MENUS
// =========================================

export const getMenus = async ({
  search = "",
  categoryId = "",
  onlyAvailable = false,
} = {}) => {
  let query = supabase
    .from("menus")
    .select(
      `
      id_menu,
      id_kategori,
      nama_menu,
      deskripsi,
      harga,
      foto,
      stok,
      tersedia,
      created_at,
      categories!fk_menu_kategori (
        id_kategori,
        nama_kategori
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (search.trim()) {
    query = query.ilike("nama_menu", `%${search.trim()}%`);
  }

  if (categoryId) {
    query = query.eq("id_kategori", categoryId);
  }

  if (onlyAvailable) {
    query = query.eq("tersedia", true).gt("stok", 0);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data ?? [];
};

// =========================================
// GET MENU BY ID
// =========================================

export const getMenuById = async (idMenu) => {
  const { data, error } = await supabase
    .from("menus")
    .select(
      `
      *,
      categories!fk_menu_kategori (
        id_kategori,
        nama_kategori
      )
    `,
    )
    .eq("id_menu", idMenu)
    .single();

  if (error) throw error;

  return data;
};

// =========================================
// CREATE MENU
// =========================================

export const createMenu = async ({
  id_kategori,
  nama_menu,
  deskripsi,
  harga,
  stok,
  tersedia,
  fotoFile,
}) => {
  const nama = nama_menu?.trim();
  const hargaNumber = Number(harga);
  const stokNumber = Number(stok);

  if (!id_kategori || !nama) {
    throw new Error("Kategori dan nama menu wajib diisi.");
  }

  if (harga === "" || !Number.isFinite(hargaNumber) || hargaNumber < 0) {
    throw new Error("Harga menu tidak valid.");
  }

  if (stok === "" || !Number.isInteger(stokNumber) || stokNumber < 0) {
    throw new Error("Stok menu tidak valid.");
  }

  let fotoPath = null;

  try {
    if (fotoFile) {
      fotoPath = await uploadMenuImage(fotoFile);
    }

    const { data, error } = await supabase
      .from("menus")
      .insert({
        id_kategori,
        nama_menu: nama,
        deskripsi: deskripsi?.trim() || null,
        harga: hargaNumber,
        stok: stokNumber,
        tersedia: Boolean(tersedia),
        foto: fotoPath,
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  } catch (error) {
    // Bersihkan foto jika insert database gagal
    if (fotoPath) {
      await deleteMenuImage(fotoPath).catch(console.error);
    }

    throw error;
  }
};

// =========================================
// UPDATE MENU
// =========================================

export const updateMenu = async (
  idMenu,
  { id_kategori, nama_menu, deskripsi, harga, stok, tersedia, fotoFile },
) => {
  const nama = nama_menu?.trim();
  const hargaNumber = Number(harga);
  const stokNumber = Number(stok);

  if (!id_kategori || !nama) {
    throw new Error("Kategori dan nama menu wajib diisi.");
  }

  if (harga === "" || !Number.isFinite(hargaNumber) || hargaNumber < 0) {
    throw new Error("Harga menu tidak valid.");
  }

  if (stok === "" || !Number.isInteger(stokNumber) || stokNumber < 0) {
    throw new Error("Stok menu tidak valid.");
  }

  // Ambil foto lama
  const { data: oldMenu, error: oldError } = await supabase
    .from("menus")
    .select("foto")
    .eq("id_menu", idMenu)
    .single();

  if (oldError) throw oldError;

  let newFotoPath = oldMenu.foto;

  // Upload foto baru jika dipilih
  if (fotoFile) {
    newFotoPath = await uploadMenuImage(fotoFile);
  }

  const { data, error } = await supabase
    .from("menus")
    .update({
      id_kategori,
      nama_menu: nama,
      deskripsi: deskripsi?.trim() || null,
      harga: hargaNumber,
      stok: stokNumber,
      tersedia: Boolean(tersedia),
      foto: newFotoPath,
    })
    .eq("id_menu", idMenu)
    .select()
    .single();

  if (error) {
    // Jangan biarkan foto baru menjadi file yatim
    if (fotoFile && newFotoPath !== oldMenu.foto) {
      await deleteMenuImage(newFotoPath).catch(console.error);
    }

    throw error;
  }

  // Hapus foto lama setelah database berhasil di-update
  if (fotoFile && oldMenu.foto && oldMenu.foto !== newFotoPath) {
    await deleteMenuImage(oldMenu.foto).catch((err) => {
      console.error("Foto lama gagal dihapus:", err);
    });
  }

  return data;
};

// =========================================
// DELETE MENU
// =========================================

export const deleteMenu = async (idMenu) => {
  const { data, error } = await supabase
    .from("menus")
    .delete()
    .eq("id_menu", idMenu)
    .select("id_menu, foto")
    .single();

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "Menu sudah digunakan dalam pesanan dan tidak dapat dihapus.",
      );
    }

    throw error;
  }

  // Hapus foto setelah data menu berhasil dihapus
  if (data.foto) {
    await deleteMenuImage(data.foto).catch((err) => {
      console.error("Foto menu gagal dihapus:", err);
    });
  }

  return data;
};

// =========================================
// NONAKTIFKAN MENU
// =========================================

export const disableMenu = async (idMenu) => {
  const { data, error } = await supabase
    .from("menus")
    .update({
      tersedia: false,
      stok: 0,
    })
    .eq("id_menu", idMenu)
    .select()
    .single();

  if (error) throw error;

  return data;
};
