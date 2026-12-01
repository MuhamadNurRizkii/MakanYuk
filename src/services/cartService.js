import { supabase } from "../lib/supabaseClient";

// Nama tabel
const CARTS_TABLE = "carts";
const CART_ITEMS_TABLE = "carts_item";
const MENUS_TABLE = "menus";
const USERS_TABLE = "users";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const handleError = (error) => {
  if (error) {
    console.error("Cart Service Error:", error);
    throw error;
  }
};

/**
 * Mengambil user dari session lokal Supabase terlebih dahulu untuk menghindari
 * roundtrip HTTP auth.getUser() berulang kali pada setiap aksi keranjang.
 */
const getCurrentUser = async () => {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  handleError(sessionError);

  if (sessionData?.session?.user) {
    return sessionData.session.user;
  }

  const { data, error } = await supabase.auth.getUser();
  handleError(error);

  if (!data?.user) {
    throw new Error("Kamu harus login terlebih dahulu.");
  }

  return data.user;
};

const validateQuantity = (jumlah) => {
  const quantity = Number(jumlah);

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Jumlah menu harus berupa bilangan bulat minimal 1.");
  }

  return quantity;
};

const getCartByUserId = async (userId) => {
  const { data, error } = await supabase
    .from(CARTS_TABLE)
    .select("*")
    .eq("id_user", userId)
    .maybeSingle();

  handleError(error);

  return data;
};

const ensureCustomerRole = async (userId) => {
  const { data, error } = await supabase
    .from(USERS_TABLE)
    .select("role")
    .eq("id_user", userId)
    .maybeSingle();

  if (error) return;

  if (data?.role === "penjual" || data?.role === "seller") {
    throw new Error("Akun penjual tidak dapat membuat keranjang belanja pelanggan.");
  }
};

const getMenuForCart = async (idMenu) => {
  const { data, error } = await supabase
    .from(MENUS_TABLE)
    .select(
      `
      id_menu,
      nama_menu,
      deskripsi,
      harga,
      foto,
      stok,
      tersedia
    `,
    )
    .eq("id_menu", idMenu)
    .single();

  handleError(error);

  if (!data) {
    throw new Error("Menu tidak ditemukan.");
  }

  return data;
};

const validateMenuAvailability = (menu, jumlah) => {
  if (!menu.tersedia || Number(menu.stok) <= 0) {
    throw new Error(`${menu.nama_menu} sedang tidak tersedia.`);
  }

  if (jumlah > Number(menu.stok)) {
    throw new Error(`Stok ${menu.nama_menu} hanya tersisa ${menu.stok}.`);
  }
};

const mapCartItem = (item) => {
  const menu = Array.isArray(item.menus) ? item.menus[0] : item.menus;
  const harga = Number(menu?.harga || 0);
  const jumlah = Number(item.jumlah || 0);
  const stok = Number(menu?.stok || 0);
  const isAvailable = Boolean(menu?.tersedia) && stok >= jumlah;

  return {
    ...item,
    menu,
    harga_satuan: harga,
    subtotal: harga * jumlah,
    is_available: isAvailable,
  };
};

// ==========================================
// 1. GET OR CREATE CART
// ==========================================

export const getOrCreateCart = async (userId = null) => {
  const targetUserId = userId || (await getCurrentUser()).id;

  // Cari cart milik user
  let cart = await getCartByUserId(targetUserId);

  if (cart) {
    return cart;
  }

  // Pastikan akun penjual tidak membuat keranjang pelanggan
  await ensureCustomerRole(targetUserId);

  // Buat cart jika belum tersedia
  const { data, error } = await supabase
    .from(CARTS_TABLE)
    .insert({
      id_user: targetUserId,
    })
    .select()
    .single();

  if (!error) {
    return data;
  }

  // Tangani race condition jika cart dibuat bersamaan oleh request lain
  if (error.code === "23505") {
    cart = await getCartByUserId(targetUserId);
    if (cart) {
      return cart;
    }
  }

  handleError(error);
};

// ==========================================
// 2. GET CART (Single Relational Query)
// ==========================================

export const getCart = async (userId = null) => {
  const targetUserId = userId || (await getCurrentUser()).id;

  // Ambil cart, carts_item, dan menus dalam satu query relasi Supabase
  const { data: cartWithItems, error } = await supabase
    .from(CARTS_TABLE)
    .select(
      `
      id_cart,
      id_user,
      created_at,
      updated_at,
      carts_item (
        id_cart_item,
        id_cart,
        id_menu,
        jumlah,
        created_at,
        updated_at,
        menus (
          id_menu,
          nama_menu,
          deskripsi,
          harga,
          foto,
          stok,
          tersedia
        )
      )
    `,
    )
    .eq("id_user", targetUserId)
    .maybeSingle();

  handleError(error);

  if (!cartWithItems) {
    // Jika belum punya cart, buat baru (khusus pelanggan) dan kembalikan kosong
    const newCart = await getOrCreateCart(targetUserId);
    return {
      cart: newCart,
      items: [],
      totalItems: 0,
      subtotal: 0,
    };
  }

  const rawItems = Array.isArray(cartWithItems.carts_item)
    ? cartWithItems.carts_item
    : [];

  // Urutkan berdasarkan created_at ascending agar urutan di UI stabil
  const sortedRaw = [...rawItems].sort(
    (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0),
  );

  const items = sortedRaw.map(mapCartItem);
  const totalItems = items.reduce((total, item) => total + item.jumlah, 0);
  const subtotal = items.reduce((total, item) => total + item.subtotal, 0);

  const { carts_item: _ignored, ...cart } = cartWithItems;

  return {
    cart,
    items,
    totalItems,
    subtotal,
  };
};

// ==========================================
// 3. ADD TO CART (Tanpa refetch getCart ulang)
// ==========================================

export const addToCart = async (idMenu, jumlah = 1, { cartId = null, userId = null } = {}) => {
  const quantity = validateQuantity(jumlah);

  // Validasi menu & stok terkini di server
  const menu = await getMenuForCart(idMenu);
  validateMenuAvailability(menu, quantity);

  // Gunakan cartId yang sudah diketahui jika tersedia agar hemat query
  let targetCartId = cartId;
  if (!targetCartId) {
    const cart = await getOrCreateCart(userId);
    targetCartId = cart.id_cart;
  }

  // Cek apakah menu sudah ada di cart
  const { data: existingItem, error: findError } = await supabase
    .from(CART_ITEMS_TABLE)
    .select("id_cart_item, id_cart, id_menu, jumlah")
    .eq("id_cart", targetCartId)
    .eq("id_menu", idMenu)
    .maybeSingle();

  handleError(findError);

  const newQuantity = existingItem
    ? Number(existingItem.jumlah) + quantity
    : quantity;

  validateMenuAvailability(menu, newQuantity);

  let savedRow = null;

  if (existingItem) {
    const { data, error } = await supabase
      .from(CART_ITEMS_TABLE)
      .update({
        jumlah: newQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cart_item", existingItem.id_cart_item)
      .eq("id_cart", targetCartId)
      .select("id_cart_item, id_cart, id_menu, jumlah, created_at, updated_at")
      .single();

    handleError(error);
    savedRow = data;
  } else {
    const { data, error } = await supabase
      .from(CART_ITEMS_TABLE)
      .insert({
        id_cart: targetCartId,
        id_menu: idMenu,
        jumlah: quantity,
      })
      .select("id_cart_item, id_cart, id_menu, jumlah, created_at, updated_at")
      .single();

    if (error?.code === "23505") {
      // Penanganan race condition apabila 2 request insert menu yang sama bersamaan
      const { data: latestItem, error: latestError } = await supabase
        .from(CART_ITEMS_TABLE)
        .select("id_cart_item, id_cart, id_menu, jumlah")
        .eq("id_cart", targetCartId)
        .eq("id_menu", idMenu)
        .single();

      handleError(latestError);

      const mergedQuantity = Number(latestItem.jumlah) + quantity;
      validateMenuAvailability(menu, mergedQuantity);

      const { data: updatedData, error: updateError } = await supabase
        .from(CART_ITEMS_TABLE)
        .update({
          jumlah: mergedQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id_cart_item", latestItem.id_cart_item)
        .select("id_cart_item, id_cart, id_menu, jumlah, created_at, updated_at")
        .single();

      handleError(updateError);
      savedRow = updatedData;
    } else {
      handleError(error);
      savedRow = data;
    }
  }

  return {
    cartId: targetCartId,
    item: mapCartItem({ ...savedRow, menus: menu }),
  };
};

// ==========================================
// 4. UPDATE CART ITEM (Tanpa refetch getCart ulang)
// ==========================================

export const updateCartItem = async (idCartItem, jumlah) => {
  const quantity = validateQuantity(jumlah);

  // Ambil item + informasi menu untuk validasi stok dalam 1 query
  const { data: item, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .select(
      `
      id_cart_item,
      id_cart,
      id_menu,
      jumlah,
      menus (
        id_menu,
        nama_menu,
        deskripsi,
        harga,
        foto,
        stok,
        tersedia
      )
    `,
    )
    .eq("id_cart_item", idCartItem)
    .single();

  handleError(error);

  if (!item) {
    throw new Error("Item keranjang tidak ditemukan.");
  }

  const menu = Array.isArray(item.menus) ? item.menus[0] : item.menus;
  if (!menu) {
    throw new Error("Data menu untuk item keranjang tidak ditemukan.");
  }

  validateMenuAvailability(menu, quantity);

  const { data: updatedRow, error: updateError } = await supabase
    .from(CART_ITEMS_TABLE)
    .update({
      jumlah: quantity,
      updated_at: new Date().toISOString(),
    })
    .eq("id_cart_item", idCartItem)
    .eq("id_cart", item.id_cart)
    .select("id_cart_item, id_cart, id_menu, jumlah, created_at, updated_at")
    .single();

  handleError(updateError);

  return {
    item: mapCartItem({ ...updatedRow, menus: menu }),
  };
};

// ==========================================
// 5. REMOVE CART ITEM (Tanpa refetch getCart ulang)
// ==========================================

export const removeCartItem = async (idCartItem) => {
  const { error } = await supabase
    .from(CART_ITEMS_TABLE)
    .delete()
    .eq("id_cart_item", idCartItem);

  handleError(error);

  return { deletedId: idCartItem };
};

// ==========================================
// 6. CLEAR CART
// ==========================================

export const clearCart = async ({ cartId = null, userId = null } = {}) => {
  let targetCartId = cartId;

  if (!targetCartId) {
    const targetUserId = userId || (await getCurrentUser()).id;
    const cart = await getCartByUserId(targetUserId);
    if (!cart) {
      return true;
    }
    targetCartId = cart.id_cart;
  }

  const { error } = await supabase
    .from(CART_ITEMS_TABLE)
    .delete()
    .eq("id_cart", targetCartId);

  handleError(error);

  return true;
};
