import { supabase } from "../lib/supabaseClient";

// GET: Mengambil seluruh kategori
export const getCategories = async () => {
  const { data, error } = await supabase
    .from("categories")
    .select("id_kategori, nama_kategori")
    .order("nama_kategori", { ascending: true });

  if (error) throw error;

  return data ?? [];
};

// CREATE: Menambahkan kategori
export const createCategory = async (namaKategori) => {
  const nama = namaKategori.trim();

  if (!nama) {
    throw new Error("Nama kategori wajib diisi.");
  }

  const { data, error } = await supabase
    .from("categories")
    .insert({
      nama_kategori: nama,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};

// UPDATE: Mengubah kategori
export const updateCategory = async (idKategori, namaKategori) => {
  const nama = namaKategori.trim();

  if (!nama) {
    throw new Error("Nama kategori wajib diisi.");
  }

  const { data, error } = await supabase
    .from("categories")
    .update({
      nama_kategori: nama,
    })
    .eq("id_kategori", idKategori)
    .select()
    .single();

  if (error) throw error;

  return data;
};

// DELETE: Menghapus kategori
export const deleteCategory = async (idKategori) => {
  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id_kategori", idKategori)
    .select("id_kategori")
    .single();

  if (error) throw error;

  return data;
};
