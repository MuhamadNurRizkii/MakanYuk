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

  // Cart state: initialize from localStorage or empty
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('kantinkita_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [cartLoading, setCartLoading] = useState(false);

  // Orders state: NEVER initialize from localStorage — always from Supabase per session
  const [orders, setOrders] = useState([]);

  // Seller profile: static KantinKita info (single-vendor)
  const SELLER_INFO = {
    storeName: "KantinKita",
    location: "Kantin Gedung C, Lantai 1",
    openHours: "08.00 - 16.30 WIB",
    isOpen: true,
    avatar: "/assets/images/img_02.png"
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
        const catName = cat?.nama_kategori || m.category || "Menu Kantin";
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

          return {
            id: o.kode_order || String(o.id_order),
            kode_order: o.kode_order,
            id_order: o.id_order,
            customerName: u?.nama || "Pelanggan",
            customerPhone: u?.no_hp || "",
            customerEmail: u?.email || "",
            pickupTime: o.waktu_pengambilan ? new Date(o.waktu_pengambilan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : "Segera",
            waktu_pengambilan: o.waktu_pengambilan,
            orderTime: o.tanggal_pesan ? new Date(o.tanggal_pesan).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + new Date(o.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : "",
            tanggal_pesan: o.tanggal_pesan,
            status: o.status_pesanan || "menunggu",
            status_pesanan: o.status_pesanan || "menunggu",
            status_pembayaran: o.status_pembayaran || "belum_bayar",
            paymentStatus: o.status_pembayaran || "belum_bayar",
            paymentMethod: o.metode_pembayaran === 'qris' ? 'QRIS' : o.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (o.metode_pembayaran || 'Tunai di Kasir'),
            metode_pembayaran: o.metode_pembayaran,
            counter: "Loket Kantin Utama • Lt. 1",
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
  const resolveCartImage = (foto) => {
    if (!foto) return "/assets/images/img_04.png";
    if (foto.startsWith("http://") || foto.startsWith("https://") || foto.startsWith("/assets/")) {
      return foto;
    }
    return getMenuImageUrl(foto) || "/assets/images/img_04.png";
  };

  // Sinkronisasi data Cart dari cartService (Supabase) jika user login
  const refreshCartFromBackend = useCallback(async () => {
    if (!userId) return;
    try {
      setCartLoading(true);
      const res = await getCartService();
      if (res && Array.isArray(res.items)) {
        const mappedItems = res.items.map(item => {
          const menu = item.menu || {};
          return {
            cartId: item.id_cart_item || `cart-${item.id_menu}`,
            id_cart_item: item.id_cart_item,
            id_menu: item.id_menu,
            menuId: item.id_menu,
            name: menu.nama_menu || item.nama_menu || "Menu",
            nama_menu: menu.nama_menu || item.nama_menu || "Menu",
            price: Number(item.harga_satuan || menu.harga || 0),
            quantity: Number(item.jumlah || 1),
            totalItemPrice: Number(item.subtotal || (Number(item.harga_satuan || menu.harga || 0) * Number(item.jumlah || 1))),
            image: resolveCartImage(menu.foto),
            notes: item.notes || '',
            is_available: item.is_available ?? true
          };
        });
        setCart(mappedItems);
      }
    } catch (err) {
      console.warn("Gagal refresh cart dari server, menggunakan local cart:", err);
    } finally {
      setCartLoading(false);
    }
  }, [userId]);

  const prevUserIdRef = useRef(userId);

  useEffect(() => {
    // Isolasi session: jika user berganti akun atau logout dari session sebelumnya
    if (prevUserIdRef.current && prevUserIdRef.current !== userId) {
      setOrders([]);
      setCart([]);
      localStorage.removeItem('kantinkita_cart');
      localStorage.removeItem('kantinkita_orders');
    }
    prevUserIdRef.current = userId;

    if (userId) {
      refreshCartFromBackend();
    }
  }, [userId, refreshCartFromBackend]);

  // Sync cart to localStorage (acceptable for guest cart UX)
  useEffect(() => {
    localStorage.setItem('kantinkita_cart', JSON.stringify(cart));
  }, [cart]);

  // Cart operations
  const addToCart = async (menu, quantity = 1, customNotes = '') => {
    if (!menu) return;
    const targetMenuId = menu.id_menu || menu.id;
    const menuName = menu.nama_menu || menu.name || 'Menu';
    const price = Number(menu.harga || menu.price || 0);

    // Jika user sudah login, panggil cartService
    if (userId && targetMenuId) {
      try {
        await addToCartService(targetMenuId, quantity);
        await refreshCartFromBackend();
        showToast(`${menuName} (${quantity}x) ditambahkan ke keranjang!`);
        return;
      } catch (err) {
        console.error("Gagal menambahkan ke keranjang online:", err);
        showToast(err.message || "Gagal menambahkan ke keranjang.", "error");
        return;
      }
    }

    // Fallback: Local Cart untuk guest / offline
    const cartId = `${targetMenuId || Date.now()}-${Date.now()}`;
    setCart(prev => {
      const existingIdx = prev.findIndex(item => (item.menuId === targetMenuId || item.id_menu === targetMenuId) && (item.notes === customNotes));
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        updated[existingIdx].totalItemPrice = updated[existingIdx].price * updated[existingIdx].quantity;
        return updated;
      }
      return [
        ...prev,
        {
          cartId,
          menuId: targetMenuId,
          id_menu: targetMenuId,
          name: menuName,
          nama_menu: menuName,
          price: price,
          quantity,
          totalItemPrice: price * quantity,
          image: resolveCartImage(menu.foto || menu.image),
          notes: customNotes,
          is_available: true
        }
      ];
    });

    showToast(`${menuName} (${quantity}x) ditambahkan ke keranjang!`);
  };

  const updateCartQty = async (cartId, delta) => {
    const item = cart.find(i => i.cartId === cartId || i.id_cart_item === cartId);
    if (!item) return;

    const newQty = item.quantity + delta;

    // Jika user sudah login dan item memiliki id_cart_item
    if (userId && item.id_cart_item) {
      try {
        if (newQty <= 0) {
          await removeCartItemService(item.id_cart_item);
          showToast("Item dihapus dari keranjang", "info");
        } else {
          await updateCartItemService(item.id_cart_item, newQty);
        }
        await refreshCartFromBackend();
        return;
      } catch (err) {
        console.error("Gagal update cart item online:", err);
        showToast(err.message || "Gagal mengubah jumlah item.", "error");
        return;
      }
    }

    // Fallback: Local State Update
    setCart(prev => {
      return prev.map(it => {
        if (it.cartId === cartId || it.id_cart_item === cartId) {
          if (newQty <= 0) return null;
          return {
            ...it,
            quantity: newQty,
            totalItemPrice: it.price * newQty
          };
        }
        return it;
      }).filter(Boolean);
    });
  };

  const removeFromCart = async (cartId) => {
    const item = cart.find(i => i.cartId === cartId || i.id_cart_item === cartId);

    if (userId && item?.id_cart_item) {
      try {
        await removeCartItemService(item.id_cart_item);
        await refreshCartFromBackend();
        showToast("Item dihapus dari keranjang", "info");
        return;
      } catch (err) {
        console.error("Gagal hapus item online:", err);
        showToast(err.message || "Gagal menghapus item.", "error");
        return;
      }
    }

    setCart(prev => prev.filter(item => item.cartId !== cartId && item.id_cart_item !== cartId));
    showToast("Item dihapus dari keranjang", "info");
  };

  const clearCart = async () => {
    if (userId) {
      try {
        await clearCartService();
      } catch (err) {
        console.warn("Gagal clear cart online:", err);
      }
    }
    setCart([]);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.totalItemPrice || item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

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
      cartLoading,
      refreshCartFromBackend,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartSubtotal,
      cartCount,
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
        <div className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-xl bg-surface-container-lowest border border-outline-variant/30 text-on-surface animate-bounce">
          <span className={`w-2.5 h-2.5 rounded-full ${toast.type === 'error' ? 'bg-error' : toast.type === 'info' ? 'bg-secondary' : 'bg-primary'}`}></span>
          <span className="font-label-lg text-body-md font-medium">{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
