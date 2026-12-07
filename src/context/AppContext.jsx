import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './authContext';
import { supabase } from '../lib/supabaseClient';
import { 
  getCart as getCartService, 
  addToCart as addToCartService, 
  updateCartItem as updateCartItemService, 
  removeCartItem as removeCartItemService, 
  clearCart as clearCartService 
} from '../services/cartService';
import { getMenus, getMenuImageUrl } from '../services/menuService';
import { getCategories } from '../services/categoryService';
import { subscribeToSellerOrders } from '../services/orderRealtimeService';
import { updateOrderStatus as serviceUpdateOrderStatus, formatOrderStatus } from '../services/orderService';
import { BRAND_CONFIG } from '../config/brand';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { session, isSeller } = useAuth();
  const userId = session?.user?.id;

  // Menus state: solely from Supabase (no localStorage dummy/cache)
  const [menus, setMenus] = useState([]);
  const [menusLoading, setMenusLoading] = useState(true);
  const [menusError, setMenusError] = useState(null);

  // Categories state: from Supabase
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Cart state: Supabase sebagai sumber utama untuk user login; localStorage hanya untuk guest
  const [cart, setCart] = useState([]);
  const [cartId, setCartId] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState(null);
  const [pendingCartItems, setPendingCartItems] = useState({});

  const cartRef = useRef(cart);
  const cartIdRef = useRef(cartId);
  const activeUserIdRef = useRef(userId);
  const qtyDebounceTimersRef = useRef({});
  const latestDesiredQtyRef = useRef({});
  const lastConfirmedQtyRef = useRef({});
  const addQueueRef = useRef({});

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    cartIdRef.current = cartId;
  }, [cartId]);

  // Orders state: NEVER initialize from localStorage — always from Supabase per session
  const [orders, setOrders] = useState([]);

  // Seller profile: centralized restaurant identity config (single-vendor)
  const SELLER_INFO = {
    storeName: BRAND_CONFIG.name,
    location: BRAND_CONFIG.location,
    openHours: BRAND_CONFIG.openHours,
    isOpen: true,
    avatar: BRAND_CONFIG.avatar
  };
  const [sellerProfile, setSellerProfile] = useState(SELLER_INFO);

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Sound notification effect
  const playNotificationSound = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880.00, audioCtx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.warn("Audio notification tidak dapat diputar:", e);
    }
  }, []);

  // Fetch seluruh menu dari database Supabase (satu-satunya sumber kebenaran)
  const fetchMenus = useCallback(async () => {
    try {
      setMenusLoading(true);
      setMenusError(null);
      const data = await getMenus();
      const mapped = (data || []).map(m => {
        const cat = Array.isArray(m.categories) ? m.categories[0] : m.categories;
        const catName = cat?.nama_kategori || m.category || "Menu Restoran";
        const imgUrl = getMenuImageUrl(m.foto) || "/assets/images/img_04.png";
        return {
          ...m,
          id: m.id_menu,
          id_menu: m.id_menu,
          name: m.nama_menu,
          nama_menu: m.nama_menu,
          description: m.deskripsi,
          deskripsi: m.deskripsi,
          price: Number(m.harga || 0),
          harga: Number(m.harga || 0),
          stock: Number(m.stok || 0),
          stok: Number(m.stok || 0),
          available: Boolean(m.tersedia),
          tersedia: Boolean(m.tersedia),
          category: catName,
          kategori: catName,
          id_kategori: m.id_kategori || cat?.id_kategori,
          image: imgUrl,
          foto_url: imgUrl,
        };
      });
      setMenus(mapped);
    } catch (err) {
      console.error("Gagal mengambil data menu dari Supabase:", err);
      setMenusError(err.message || "Gagal memuat katalog menu dari database.");
      setMenus([]);
    } finally {
      setMenusLoading(false);
    }
  }, []);

  // Fetch kategori menu dari database Supabase
  const fetchCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      const data = await getCategories();
      setCategories(data || []);
    } catch (err) {
      console.warn("Gagal mengambil data kategori dari Supabase:", err);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  // Lifecycle on mount: bersihkan cache localStorage & load data dari Supabase
  useEffect(() => {
    localStorage.removeItem('kantinkita_menus');
    fetchMenus();
    fetchCategories();
  }, [fetchMenus, fetchCategories]);

  // Fetch seluruh orders dari database Supabase (hanya untuk penjual, hanya saat terautentikasi)
  const fetchOrdersFromDatabase = useCallback(async () => {
    // Hanya fetch jika ada session aktif
    if (!userId) {
      setOrders([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id_order,
          kode_order,
          id_user,
          tanggal_pesan,
          waktu_pengambilan,
          jenis_layanan,
          total_bayar,
          metode_pembayaran,
          status_pembayaran,
          status_pesanan,
          catatan,
          users (
            id_user,
            nama,
            no_hp,
            email
          ),
          order_details (
            id_detail_order,
            id_menu,
            nama_menu_snapshot,
            harga_satuan,
            jumlah,
            subtotal,
            menus (
              foto
            )
          )
        `)
        .order('tanggal_pesan', { ascending: false });

      if (error) {
        console.warn("Gagal mengambil orders dari Supabase:", error);
        return;
      }

      if (data) {
        const mappedOrders = data.map(o => {
          const u = Array.isArray(o.users) ? o.users[0] : o.users;
          const details = Array.isArray(o.order_details) ? o.order_details : [];
          
          const items = details.map(d => ({
            id: d.id_menu,
            menuId: d.id_menu,
            name: d.nama_menu_snapshot,
            nama_menu: d.nama_menu_snapshot,
            price: Number(d.harga_satuan || 0),
            harga: Number(d.harga_satuan || 0),
            quantity: Number(d.jumlah || 1),
            image: d.menus?.foto ? getMenuImageUrl(d.menus.foto) : "/assets/images/img_04.png",
            notes: ''
          }));

          const normalizedServiceType = o.jenis_layanan === 'dine_in' ? 'dine_in' : 'takeaway';
          const formattedPickupTime = o.waktu_pengambilan
            ? `${new Date(o.waktu_pengambilan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace(':', '.')} WIB`
            : "Segera";
          const formattedOrderTime = o.tanggal_pesan
            ? `${new Date(o.tanggal_pesan).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })}, ${new Date(o.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace(':', '.')} WIB`
            : "";

          return {
            id: o.kode_order || String(o.id_order),
            kode_order: o.kode_order,
            id_order: o.id_order,
            jenis_layanan: normalizedServiceType,
            customerName: u?.nama || "Pelanggan",
            customerPhone: u?.no_hp || "",
            customerEmail: u?.email || "",
            pickupTime: formattedPickupTime,
            waktu_pengambilan: o.waktu_pengambilan,
            orderTime: formattedOrderTime,
            tanggal_pesan: o.tanggal_pesan,
            status: o.status_pesanan || "menunggu",
            status_pesanan: o.status_pesanan || "menunggu",
            status_pembayaran: o.status_pembayaran || "belum_bayar",
            paymentStatus: o.status_pembayaran || "belum_bayar",
            paymentMethod: o.metode_pembayaran === 'qris' ? 'QRIS' : o.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (o.metode_pembayaran || 'Tunai di Kasir'),
            metode_pembayaran: o.metode_pembayaran,
            counter: BRAND_CONFIG.pickupPoint,
            notes: o.catatan || "",
            total: Number(o.total_bayar || 0),
            total_bayar: Number(o.total_bayar || 0),
            items: items
          };
        });

        setOrders(mappedOrders);
      }
    } catch (err) {
      console.warn("Fetch orders exception:", err);
    }
  }, [userId]);

  // Inisialisasi subscription order realtime — hanya aktif untuk penjual terautentikasi
  useEffect(() => {
    if (!userId || !isSeller) {
      // Bersihkan orders saat tidak ada session aktif atau bukan penjual
      setOrders([]);
      return;
    }

    // Ambil order pertama kali
    fetchOrdersFromDatabase();

    // Berlangganan perubahan realtime orders
    const unsubscribe = subscribeToSellerOrders(async (payload) => {
      const { eventType, new: newRecord, old: oldRecord } = payload;

      // Putar nada dering dan tampilkan notifikasi toast saat ada pesanan masuk (INSERT)
      if (eventType === 'INSERT') {
        playNotificationSound();
        showToast(
          `🔔 Pesanan Masuk Baru #${newRecord?.kode_order || newRecord?.id_order || ''}! Segera siapkan.`,
          'info'
        );
      } else if (eventType === 'UPDATE') {
        if (newRecord?.status_pesanan !== oldRecord?.status_pesanan) {
          showToast(`Status pesanan #${newRecord?.kode_order} diperbarui ke ${formatOrderStatus(newRecord?.status_pesanan)}`, 'info');
        }
      }

      // Refresh seluruh daftar pesanan agar sinkron dengan database
      await fetchOrdersFromDatabase();
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [userId, isSeller, fetchOrdersFromDatabase, playNotificationSound]);

  // Helper untuk resolusi gambar item cart
  const resolveCartImage = useCallback((foto) => {
    if (!foto) return "/assets/images/img_04.png";
    if (foto.startsWith("http://") || foto.startsWith("https://") || foto.startsWith("/assets/")) {
      return foto;
    }
    return getMenuImageUrl(foto) || "/assets/images/img_04.png";
  }, []);

  const mapServiceCartItem = useCallback((item) => {
    const menu = item.menu || {};
    const price = Number(item.harga_satuan ?? menu.harga ?? 0);
    const quantity = Number(item.jumlah || 1);
    const stock = menu.stok !== undefined ? Number(menu.stok) : undefined;
    return {
      cartId: item.id_cart_item || `temp-${item.id_menu}`,
      id_cart_item: item.id_cart_item || null,
      id_menu: item.id_menu,
      menuId: item.id_menu,
      name: menu.nama_menu || item.nama_menu || "Menu",
      nama_menu: menu.nama_menu || item.nama_menu || "Menu",
      price,
      stock,
      stok: stock,
      quantity,
      totalItemPrice: Number(item.subtotal ?? price * quantity),
      image: resolveCartImage(menu.foto),
      notes: item.notes || '',
      is_available: item.is_available ?? true
    };
  }, [resolveCartImage]);

  const setItemPending = useCallback((itemKey, isPending) => {
    setPendingCartItems(prev => {
      if (isPending) {
        if (prev[itemKey]) return prev;
        return { ...prev, [itemKey]: true };
      }
      if (!prev[itemKey]) return prev;
      const next = { ...prev };
      delete next[itemKey];
      return next;
    });
  }, []);

  // Sinkronisasi data Cart dari cartService (Supabase) untuk user login
  const refreshCartFromBackend = useCallback(async () => {
    const requestUserId = userId;
    if (!requestUserId || isSeller) {
      setCart([]);
      setCartId(null);
      setCartError(null);
      setCartLoading(false);
      return;
    }

    try {
      setCartError(null);
      if (cartRef.current.length === 0) {
        setCartLoading(true);
      }

      const res = await getCartService(requestUserId);
      // Cegah race condition jika akun berubah sebelum response tiba
      if (activeUserIdRef.current !== requestUserId) return;

      if (res?.cart?.id_cart) {
        setCartId(res.cart.id_cart);
      }

      if (res && Array.isArray(res.items)) {
        const mappedItems = res.items.map(mapServiceCartItem);
        mappedItems.forEach((it) => {
          const key = `menu-${it.id_menu}`;
          lastConfirmedQtyRef.current[key] = it.quantity;
          latestDesiredQtyRef.current[key] = it.quantity;
        });
        setCart(mappedItems);
      }
    } catch (err) {
      if (activeUserIdRef.current !== requestUserId) return;
      console.error("Gagal memuat keranjang dari Supabase:", err);
      setCartError(err.message || "Gagal memuat keranjang dari server.");
    } finally {
      if (activeUserIdRef.current === requestUserId) {
        setCartLoading(false);
      }
    }
  }, [userId, isSeller, mapServiceCartItem]);

  const prevUserIdRef = useRef(userId);

  useEffect(() => {
    activeUserIdRef.current = userId;

    // Isolasi session: batalkan semua timer debounce & bersihkan state saat user berubah/logout
    if (prevUserIdRef.current !== userId) {
      Object.values(qtyDebounceTimersRef.current).forEach(clearTimeout);
      qtyDebounceTimersRef.current = {};
      latestDesiredQtyRef.current = {};
      lastConfirmedQtyRef.current = {};
      addQueueRef.current = {};
      setPendingCartItems({});
      setCartError(null);
      setCartId(null);

      if (prevUserIdRef.current) {
        setOrders([]);
        setCart([]);
        localStorage.removeItem('kantinkita_cart');
        localStorage.removeItem('kantinkita_orders');
      }
    }
    prevUserIdRef.current = userId;

    if (userId) {
      if (isSeller) {
        setCart([]);
        setCartId(null);
      } else {
        refreshCartFromBackend();
      }
    } else {
      // Guest cart dari localStorage hanya ketika tidak login
      try {
        const saved = localStorage.getItem('kantinkita_cart');
        setCart(saved ? JSON.parse(saved) : []);
      } catch {
        setCart([]);
      }
    }
  }, [userId, isSeller, refreshCartFromBackend]);

  // Simpan guest cart ke localStorage hanya jika belum login (Supabase adalah sumber utama saat login)
  useEffect(() => {
    if (!userId) {
      localStorage.setItem('kantinkita_cart', JSON.stringify(cart));
    }
  }, [cart, userId]);

  // Cart operations (Optimistic UI + Supabase Persistence)
  const addToCart = async (menu, quantity = 1, customNotes = '') => {
    if (!menu) return false;

    if (isSeller) {
      showToast("Akun penjual tidak dapat membuat keranjang belanja.", "error");
      return false;
    }

    const targetMenuId = menu.id_menu || menu.id;
    const menuName = menu.nama_menu || menu.name || 'Menu';
    const price = Number(menu.harga ?? menu.price ?? 0);
    const rawStock = menu.stok ?? menu.stock;
    const menuStock = rawStock !== undefined && rawStock !== null ? Number(rawStock) : undefined;
    const isMenuAvailable = menu.tersedia ?? menu.available ?? true;

    if (!isMenuAvailable || (menuStock !== undefined && menuStock <= 0)) {
      showToast(`${menuName} sedang tidak tersedia.`, "error");
      return false;
    }

    const existingInCart = cartRef.current.find(
      (item) => (item.menuId === targetMenuId || item.id_menu === targetMenuId) && (!userId ? item.notes === customNotes : true)
    );
    const currentQty = existingInCart ? Number(existingInCart.quantity || 0) : 0;
    const projectedQty = currentQty + quantity;

    if (menuStock !== undefined && projectedQty > menuStock) {
      showToast(`Stok ${menuName} hanya tersisa ${menuStock}.`, "error");
      return false;
    }

    // Mode Guest (belum login): Local state saja
    if (!userId || !targetMenuId) {
      const guestCartId = `${targetMenuId || Date.now()}-${Date.now()}`;
      setCart(prev => {
        const idx = prev.findIndex(item => (item.menuId === targetMenuId || item.id_menu === targetMenuId) && item.notes === customNotes);
        if (idx > -1) {
          const updated = [...prev];
          const nextQty = updated[idx].quantity + quantity;
          updated[idx] = {
            ...updated[idx],
            quantity: nextQty,
            totalItemPrice: updated[idx].price * nextQty,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartId: guestCartId,
            menuId: targetMenuId,
            id_menu: targetMenuId,
            name: menuName,
            nama_menu: menuName,
            price,
            stock: menuStock,
            stok: menuStock,
            quantity,
            totalItemPrice: price * quantity,
            image: resolveCartImage(menu.foto || menu.image),
            notes: customNotes,
            is_available: true
          }
        ];
      });
      showToast(`${menuName} (${quantity}x) ditambahkan ke keranjang!`);
      return true;
    }

    // Mode Login: Optimistic UI + Antrean Serialisasi ke Supabase
    const requestUserId = userId;
    const itemKey = `menu-${targetMenuId}`;
    const optimisticTempId = `temp-${targetMenuId}`;

    if (lastConfirmedQtyRef.current[itemKey] === undefined) {
      lastConfirmedQtyRef.current[itemKey] = currentQty;
    }
    latestDesiredQtyRef.current[itemKey] = projectedQty;

    // Batalkan debounce update qty jika user baru saja menekan "Tambah ke Keranjang" lagi
    if (qtyDebounceTimersRef.current[itemKey]) {
      clearTimeout(qtyDebounceTimersRef.current[itemKey]);
      delete qtyDebounceTimersRef.current[itemKey];
    }

    // 1. Update UI secara instan (Optimistic)
    setCart(prev => {
      const idx = prev.findIndex(it => it.id_menu === targetMenuId || it.menuId === targetMenuId);
      if (idx > -1) {
        const updated = [...prev];
        const nextQty = updated[idx].quantity + quantity;
        updated[idx] = {
          ...updated[idx],
          quantity: nextQty,
          totalItemPrice: updated[idx].price * nextQty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          cartId: optimisticTempId,
          id_cart_item: null,
          id_menu: targetMenuId,
          menuId: targetMenuId,
          name: menuName,
          nama_menu: menuName,
          price,
          stock: menuStock,
          stok: menuStock,
          quantity,
          totalItemPrice: price * quantity,
          image: resolveCartImage(menu.foto || menu.image),
          notes: customNotes,
          is_available: true
        }
      ];
    });

    setItemPending(itemKey, true);
    showToast(`${menuName} (${quantity}x) ditambahkan ke keranjang!`);

    // 2. Serialisasi request per menu agar klik cepat beruntun tidak menimbulkan race condition/duplikasi
    const prevPromise = addQueueRef.current[targetMenuId] || Promise.resolve();
    const taskPromise = prevPromise
      .catch(() => {}) // Jangan blokir antrean jika task sebelumnya error
      .then(async () => {
        if (activeUserIdRef.current !== requestUserId) return false;

        try {
          const res = await addToCartService(targetMenuId, quantity, {
            cartId: cartIdRef.current,
            userId: requestUserId,
          });

          if (activeUserIdRef.current !== requestUserId) return false;

          if (res?.cartId) {
            setCartId(res.cartId);
            cartIdRef.current = res.cartId;
          }

          if (res?.item) {
            const mapped = mapServiceCartItem(res.item);
            lastConfirmedQtyRef.current[itemKey] = mapped.quantity;

            // Sinkronkan id_cart_item & metadata DB tanpa menimpa qty yang lebih baru
            setCart(prev => {
              const idx = prev.findIndex(it => it.id_menu === targetMenuId || it.menuId === targetMenuId);
              if (idx === -1) return prev;
              const updated = [...prev];
              const currentUiQty = updated[idx].quantity;
              updated[idx] = {
                ...mapped,
                quantity: currentUiQty,
                totalItemPrice: mapped.price * currentUiQty,
                is_available: (mapped.stock === undefined || mapped.stock >= currentUiQty) && (mapped.is_available !== false),
                notes: updated[idx].notes || customNotes
              };
              return updated;
            });
          }
          return true;
        } catch (err) {
          if (activeUserIdRef.current !== requestUserId) return false;
          console.error("Gagal menambahkan ke keranjang online:", err);

          // Rollback selisih quantity yang gagal disimpan
          setCart(prev => {
            const idx = prev.findIndex(it => it.id_menu === targetMenuId || it.menuId === targetMenuId);
            if (idx === -1) return prev;
            const rolledQty = prev[idx].quantity - quantity;
            if (rolledQty <= 0) {
              delete latestDesiredQtyRef.current[itemKey];
              delete lastConfirmedQtyRef.current[itemKey];
              return prev.filter((_, i) => i !== idx);
            }
            latestDesiredQtyRef.current[itemKey] = rolledQty;
            const updated = [...prev];
            updated[idx] = {
              ...updated[idx],
              quantity: rolledQty,
              totalItemPrice: updated[idx].price * rolledQty,
            };
            return updated;
          });

          showToast(err.message || "Gagal menambahkan ke keranjang.", "error");
          return false;
        } finally {
          if (activeUserIdRef.current === requestUserId && addQueueRef.current[targetMenuId] === taskPromise) {
            setItemPending(itemKey, false);
          }
        }
      });

    addQueueRef.current[targetMenuId] = taskPromise;
    return taskPromise;
  };

  const updateCartQty = async (targetCartId, delta) => {
    const item = cartRef.current.find(i => i.cartId === targetCartId || i.id_cart_item === targetCartId);
    if (!item) return false;

    const newQty = Number(item.quantity) + delta;

    // Cegah jumlah menjadi 0 atau negatif via tombol '-' (gunakan tombol hapus untuk menghapus)
    if (newQty < 1) return false;

    // Validasi batas stok di frontend sebelum optimistic update
    if (delta > 0 && item.stock !== undefined && newQty > item.stock) {
      showToast(`Stok ${item.name} hanya tersisa ${item.stock}.`, "error");
      return false;
    }

    // Mode Guest: Local State Update
    if (!userId) {
      setCart(prev => prev.map(it => {
        if (it.cartId === targetCartId || it.id_cart_item === targetCartId) {
          return {
            ...it,
            quantity: newQty,
            totalItemPrice: it.price * newQty
          };
        }
        return it;
      }));
      return true;
    }

    // Mode Login: Optimistic UI + Debounce 400ms
    const requestUserId = userId;
    const menuId = item.id_menu || item.menuId;
    const itemKey = `menu-${menuId}`;

    if (lastConfirmedQtyRef.current[itemKey] === undefined) {
      lastConfirmedQtyRef.current[itemKey] = Number(item.quantity);
    }
    latestDesiredQtyRef.current[itemKey] = newQty;

    // 1. Update UI langsung (0ms delay)
    setCart(prev => prev.map(it => {
      if (it.cartId === targetCartId || it.id_cart_item === targetCartId || (it.id_menu && it.id_menu === menuId)) {
        return {
          ...it,
          quantity: newQty,
          totalItemPrice: it.price * newQty,
          is_available: it.stock === undefined ? it.is_available : it.stock >= newQty
        };
      }
      return it;
    }));

    setItemPending(itemKey, true);

    // 2. Debounce request penyimpanan ke Supabase (400ms)
    if (qtyDebounceTimersRef.current[itemKey]) {
      clearTimeout(qtyDebounceTimersRef.current[itemKey]);
    }

    qtyDebounceTimersRef.current[itemKey] = setTimeout(async () => {
      delete qtyDebounceTimersRef.current[itemKey];

      // Tunggu jika masih ada antrean addToCart untuk menu ini (agar id_cart_item asli sudah didapat)
      if (addQueueRef.current[menuId]) {
        try {
          await addQueueRef.current[menuId];
        } catch {
          // Abaikan error task sebelumnya
        }
      }

      if (activeUserIdRef.current !== requestUserId) return;

      const latestItem = cartRef.current.find(it => it.id_menu === menuId || it.cartId === targetCartId || it.id_cart_item === targetCartId);
      const desiredQty = latestDesiredQtyRef.current[itemKey];

      if (!latestItem || !latestItem.id_cart_item || !desiredQty) {
        setItemPending(itemKey, false);
        return;
      }

      try {
        const res = await updateCartItemService(latestItem.id_cart_item, desiredQty);
        if (activeUserIdRef.current !== requestUserId) return;

        lastConfirmedQtyRef.current[itemKey] = desiredQty;

        // Hanya perbarui metadata & matikan indikator pending jika belum ada klik lebih baru
        if (latestDesiredQtyRef.current[itemKey] === desiredQty) {
          setItemPending(itemKey, false);
          if (res?.item) {
            const mapped = mapServiceCartItem(res.item);
            setCart(prev => prev.map(it => it.id_menu === menuId ? { ...mapped, notes: it.notes } : it));
          }
        }
      } catch (err) {
        if (activeUserIdRef.current !== requestUserId) return;
        console.error("Gagal update cart item online:", err);

        // Hanya rollback jika belum ada perubahan user yang lebih baru selama request berlangsung
        if (latestDesiredQtyRef.current[itemKey] === desiredQty) {
          const rollbackQty = lastConfirmedQtyRef.current[itemKey] ?? 1;
          latestDesiredQtyRef.current[itemKey] = rollbackQty;
          setCart(prev => prev.map(it => {
            if (it.id_menu === menuId) {
              return {
                ...it,
                quantity: rollbackQty,
                totalItemPrice: it.price * rollbackQty,
              };
            }
            return it;
          }));
          setItemPending(itemKey, false);
          showToast(err.message || "Gagal mengubah jumlah item.", "error");
        }
      }
    }, 400);

    return true;
  };

  const removeFromCart = async (targetCartId) => {
    const itemIndex = cartRef.current.findIndex(i => i.cartId === targetCartId || i.id_cart_item === targetCartId);
    if (itemIndex === -1) return false;
    const item = cartRef.current[itemIndex];
    const menuId = item.id_menu || item.menuId;
    const itemKey = `menu-${menuId}`;

    // Batalkan timer debounce yang tertunda untuk item ini
    if (qtyDebounceTimersRef.current[itemKey]) {
      clearTimeout(qtyDebounceTimersRef.current[itemKey]);
      delete qtyDebounceTimersRef.current[itemKey];
    }
    delete latestDesiredQtyRef.current[itemKey];
    setItemPending(itemKey, false);

    // 1. Optimistic UI: langsung hilangkan item dari tampilan
    setCart(prev => prev.filter(it => it.cartId !== targetCartId && it.id_cart_item !== targetCartId && it.id_menu !== menuId));

    if (!userId) {
      showToast("Item dihapus dari keranjang", "info");
      return true;
    }

    const requestUserId = userId;

    // Pastikan antrean addToCart selesai jika item baru ditambahkan sebelum langsung dihapus
    let targetIdCartItem = item.id_cart_item;
    if (!targetIdCartItem && addQueueRef.current[menuId]) {
      try {
        await addQueueRef.current[menuId];
        // Tidak ada di state lagi karena sudah dihapus optimistically; jika sempat masuk, refresh saja atau cari
      } catch {
        // Jika add memang gagal, item sudah tidak ada di DB
        return true;
      }
    }

    if (!targetIdCartItem) {
      showToast("Item dihapus dari keranjang", "info");
      return true;
    }

    try {
      await removeCartItemService(targetIdCartItem);
      if (activeUserIdRef.current !== requestUserId) return false;
      delete lastConfirmedQtyRef.current[itemKey];
      showToast("Item dihapus dari keranjang", "info");
      return true;
    } catch (err) {
      if (activeUserIdRef.current !== requestUserId) return false;
      console.error("Gagal hapus item online:", err);

      // Rollback: kembalikan item ke posisi semula
      setCart(prev => {
        if (prev.some(it => it.id_cart_item === targetIdCartItem || it.id_menu === menuId)) {
          return prev;
        }
        const next = [...prev];
        next.splice(Math.min(itemIndex, next.length), 0, item);
        return next;
      });
      lastConfirmedQtyRef.current[itemKey] = item.quantity;
      latestDesiredQtyRef.current[itemKey] = item.quantity;
      showToast(err.message || "Gagal menghapus item.", "error");
      return false;
    }
  };

  const clearCart = async () => {
    Object.values(qtyDebounceTimersRef.current).forEach(clearTimeout);
    qtyDebounceTimersRef.current = {};
    latestDesiredQtyRef.current = {};
    lastConfirmedQtyRef.current = {};
    setPendingCartItems({});

    if (!userId) {
      setCart([]);
      return true;
    }

    const requestUserId = userId;
    const previousCart = [...cartRef.current];

    // Optimistic UI: kosongkan tampilan
    setCart([]);

    try {
      await clearCartService({ cartId: cartIdRef.current, userId: requestUserId });
      return true;
    } catch (err) {
      if (activeUserIdRef.current !== requestUserId) return false;
      console.error("Gagal clear cart online:", err);
      // Rollback jika gagal menghapus di database
      setCart(previousCart);
      showToast(err.message || "Gagal mengosongkan keranjang.", "error");
      return false;
    }
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0);
  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  // Seller Menu operations
  const addMenu = (newMenuData) => {
    const id = menus.length ? Math.max(...menus.map(m => m.id || m.id_menu || 0)) + 1 : 1;
    const menuObj = {
      id,
      id_menu: id,
      name: newMenuData.nama_menu || newMenuData.name,
      nama_menu: newMenuData.nama_menu || newMenuData.name,
      category: newMenuData.category || "Nasi & Lauk",
      price: Number(newMenuData.harga || newMenuData.price) || 0,
      harga: Number(newMenuData.harga || newMenuData.price) || 0,
      description: newMenuData.deskripsi || newMenuData.description || '',
      deskripsi: newMenuData.deskripsi || newMenuData.description || '',
      stock: Number(newMenuData.stok || newMenuData.stock) || 0,
      stok: Number(newMenuData.stok || newMenuData.stock) || 0,
      available: newMenuData.tersedia ?? newMenuData.available ?? true,
      tersedia: newMenuData.tersedia ?? newMenuData.available ?? true,
      image: newMenuData.foto || newMenuData.image || "/assets/images/img_04.png",
      foto: newMenuData.foto || newMenuData.image || "/assets/images/img_04.png",
      created_at: new Date().toISOString()
    };
    setMenus(prev => [menuObj, ...prev]);
    showToast("Menu berhasil ditambahkan!");
    return id;
  };

  const updateMenu = (id, updatedData) => {
    setMenus(prev => prev.map(m => {
      const mId = m.id || m.id_menu;
      if (mId === Number(id)) {
        return {
          ...m,
          ...updatedData,
          name: updatedData.nama_menu || updatedData.name || m.name,
          nama_menu: updatedData.nama_menu || updatedData.name || m.nama_menu,
          price: Number(updatedData.harga || updatedData.price || m.price),
          harga: Number(updatedData.harga || updatedData.price || m.harga),
          description: updatedData.deskripsi || updatedData.description || m.description,
          deskripsi: updatedData.deskripsi || updatedData.description || m.deskripsi,
          stock: Number(updatedData.stok || updatedData.stock || m.stock),
          stok: Number(updatedData.stok || updatedData.stock || m.stok),
          image: updatedData.foto || updatedData.image || m.image,
          foto: updatedData.foto || updatedData.image || m.foto,
          available: updatedData.tersedia ?? updatedData.available ?? m.available,
          tersedia: updatedData.tersedia ?? updatedData.available ?? m.tersedia
        };
      }
      return m;
    }));
    showToast("Menu berhasil diperbarui!");
  };

  const deleteMenu = (id) => {
    setMenus(prev => prev.filter(m => (m.id || m.id_menu) !== Number(id)));
    showToast("Menu berhasil dihapus!", "info");
  };

  const toggleMenuAvailability = (id) => {
    setMenus(prev => prev.map(m => {
      const mId = m.id || m.id_menu;
      if (mId === Number(id)) {
        const nextAvail = !(m.tersedia ?? m.available ?? true);
        showToast(`Status menu diubah ke ${nextAvail ? 'Tersedia' : 'Habis'}`);
        return { ...m, available: nextAvail, tersedia: nextAvail };
      }
      return m;
    }));
  };

  // Order operations
  const createOrder = (orderData) => {
    const orderCode = `KTK-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      id: orderCode,
      kode_order: orderCode,
      orderTime: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      tanggal_pesan: new Date().toISOString(),
      status: "Sedang Dimasak",
      status_pesanan: "Sedang Dimasak",
      status_pembayaran: orderData.status_pembayaran || (orderData.paymentMethod === 'Tunai di Kasir' ? 'Belum Bayar' : 'Lunas'),
      paymentStatus: orderData.status_pembayaran || (orderData.paymentMethod === 'Tunai di Kasir' ? 'Belum Bayar' : 'Lunas'),
      counter: "Loket Kantin Utama • Lt. 1",
      ...orderData
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    showToast(`Pesanan #${orderCode} berhasil dibuat!`);
    return orderCode;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await serviceUpdateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => {
        if (o.id === orderId || o.kode_order === orderId || String(o.id_order) === String(orderId)) {
          return { ...o, status: newStatus, status_pesanan: newStatus };
        }
        return o;
      }));
      showToast(`Status pesanan #${orderId} diubah ke ${formatOrderStatus(newStatus)}`, 'success');
      return true;
    } catch (e) {
      console.error("Gagal update status pesanan via orderService:", e);
      showToast(e.message || `Gagal mengubah status pesanan #${orderId}.`, 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      menus,
      setMenus,
      menusLoading,
      menusError,
      fetchMenus,
      refreshMenus: fetchMenus,
      categories,
      categoriesLoading,
      fetchCategories,
      refreshCategories: fetchCategories,
      cart,
      cartId,
      items: cart,
      cartLoading,
      cartError,
      pendingCartItems,
      refreshCartFromBackend,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartSubtotal,
      subtotal: cartSubtotal,
      cartCount,
      totalItems: cartCount,
      orders,
      setOrders,
      fetchOrdersFromDatabase,
      createOrder,
      updateOrderStatus,
      sellerProfile,
      setSellerProfile,
      addMenu,
      updateMenu,
      deleteMenu,
      toggleMenuAvailability,
      showToast
    }}>
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-4 py-3 rounded-[8px] shadow-elevated bg-luxury-black border border-luxury-gold/40 text-white">
          <span className={`w-2 h-2 rounded-full shrink-0 ${toast.type === 'error' ? 'bg-error' : toast.type === 'info' ? 'bg-luxury-gold' : 'bg-luxury-gold'}`}></span>
          <span className="text-body-md font-medium">{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
