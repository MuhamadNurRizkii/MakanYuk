import { supabase } from "../lib/supabaseClient";

// Nama tabel
const CARTS_TABLE = "carts";
const CART_ITEMS_TABLE = "carts_item";
const MENUS_TABLE = "menus";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const handleError = (error) => {
  if (error) {
    console.error("Cart Service Error:", error);
    throw error;
  }
};

const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  handleError(error);

  if (!data.user) {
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

// ==========================================
// 1. GET OR CREATE CART
// ==========================================

export const getOrCreateCart = async () => {
  const user = await getCurrentUser();

  // Cari cart milik user
  let cart = await getCartByUserId(user.id);

  if (cart) {
    return cart;
  }

  // Buat cart jika belum tersedia
  const { data, error } = await supabase
    .from(CARTS_TABLE)
    .insert({
      id_user: user.id,
    })
    .select()
    .single();

  if (!error) {
    return data;
  }

  // Jika terjadi race condition karena cart dibuat
  // oleh request lain, coba ambil cart yang sudah ada.
  if (error.code === "23505") {
    cart = await getCartByUserId(user.id);

    if (cart) {
      return cart;
    }
  }

  handleError(error);
};

// ==========================================
// 2. GET CART
// ==========================================

export const getCart = async () => {
  const cart = await getOrCreateCart();

  const { data, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .select(
      `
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
    `,
    )
    .eq("id_cart", cart.id_cart)
    .order("created_at", { ascending: true });

  handleError(error);

  const items = (data || []).map((item) => {
    // Relasi many-to-one biasanya menghasilkan object.
    // Penanganan array disediakan untuk fleksibilitas.
    const menu = Array.isArray(item.menus) ? item.menus[0] : item.menus;

    const harga = Number(menu?.harga || 0);
    const jumlah = Number(item.jumlah);
    const stok = Number(menu?.stok || 0);

    const isAvailable = Boolean(menu?.tersedia) && stok >= jumlah;

    return {
      ...item,
      menu,
      harga_satuan: harga,
      subtotal: harga * jumlah,
      is_available: isAvailable,
    };
  });

  const totalItems = items.reduce((total, item) => total + item.jumlah, 0);

  const subtotal = items.reduce((total, item) => total + item.subtotal, 0);

  return {
    cart,
    items,
    totalItems,
    subtotal,
  };
};

// ==========================================
// 3. ADD TO CART
// ==========================================

export const addToCart = async (idMenu, jumlah = 1) => {
  const quantity = validateQuantity(jumlah);

  // Validasi menu dan stok
  const menu = await getMenuForCart(idMenu);

  validateMenuAvailability(menu, quantity);

  // Ambil atau buat cart
  const cart = await getOrCreateCart();

  // Cek apakah menu sudah ada di cart
  const { data: existingItem, error: findError } = await supabase
    .from(CART_ITEMS_TABLE)
    .select("*")
    .eq("id_cart", cart.id_cart)
    .eq("id_menu", idMenu)
    .maybeSingle();

  handleError(findError);

  const newQuantity = existingItem
    ? Number(existingItem.jumlah) + quantity
    : quantity;

  // Validasi stok setelah penambahan
  validateMenuAvailability(menu, newQuantity);

  if (existingItem) {
    // Update jumlah jika menu sudah ada
    const { error } = await supabase
      .from(CART_ITEMS_TABLE)
      .update({
        jumlah: newQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id_cart_item", existingItem.id_cart_item)
      .eq("id_cart", cart.id_cart);

    handleError(error);
  } else {
    // Insert jika menu belum ada
    const { error } = await supabase.from(CART_ITEMS_TABLE).insert({
      id_cart: cart.id_cart,
      id_menu: idMenu,
      jumlah: quantity,
    });

    // Jika request bersamaan memasukkan menu yang sama,
    // ambil item terbaru dan coba update jumlahnya.
    if (error?.code === "23505") {
      const { data: latestItem, error: latestError } = await supabase
        .from(CART_ITEMS_TABLE)
        .select("*")
        .eq("id_cart", cart.id_cart)
        .eq("id_menu", idMenu)
        .single();

      handleError(latestError);

      const mergedQuantity = Number(latestItem.jumlah) + quantity;

      validateMenuAvailability(menu, mergedQuantity);

      const { error: updateError } = await supabase
        .from(CART_ITEMS_TABLE)
        .update({
          jumlah: mergedQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id_cart_item", latestItem.id_cart_item);

      handleError(updateError);
    } else {
      handleError(error);
    }
  }

  return await getCart();
};

// ==========================================
// 4. UPDATE CART ITEM
// ==========================================

export const updateCartItem = async (idCartItem, jumlah) => {
  const quantity = validateQuantity(jumlah);

  // Cari item
  const { data: item, error } = await supabase
    .from(CART_ITEMS_TABLE)
    .select("*")
    .eq("id_cart_item", idCartItem)
    .single();

  handleError(error);

  if (!item) {
    throw new Error("Item keranjang tidak ditemukan.");
  }

  // Validasi stok menu
  const menu = await getMenuForCart(item.id_menu);

  validateMenuAvailability(menu, quantity);

  // Update jumlah
  const { error: updateError } = await supabase
    .from(CART_ITEMS_TABLE)
    .update({
      jumlah: quantity,
      updated_at: new Date().toISOString(),
    })
    .eq("id_cart_item", idCartItem)
    .eq("id_cart", item.id_cart);

  handleError(updateError);

  return await getCart();
};

// ==========================================
// 5. REMOVE CART ITEM
// ==========================================

export const removeCartItem = async (idCartItem) => {
  const { error } = await supabase
    .from(CART_ITEMS_TABLE)
    .delete()
    .eq("id_cart_item", idCartItem);

  handleError(error);

  return await getCart();
};

// ==========================================
// 6. CLEAR CART
// ==========================================

export const clearCart = async () => {
  const user = await getCurrentUser();

  const cart = await getCartByUserId(user.id);

  // Tidak ada cart, tidak perlu melakukan apa pun
  if (!cart) {
    return true;
  }

  const { error } = await supabase
    .from(CART_ITEMS_TABLE)
    .delete()
    .eq("id_cart", cart.id_cart);

  handleError(error);

  return true;
};
