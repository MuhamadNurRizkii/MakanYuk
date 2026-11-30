import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Menus state: initialize empty or from localStorage
  const [menus, setMenus] = useState(() => {
    const saved = localStorage.getItem('kantinkita_menus');
    return saved ? JSON.parse(saved) : [];
  });

  // Cart state: initialize empty (no dummy items)
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('kantinkita_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Orders state: initialize empty
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('kantinkita_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // Seller profile state: single vendor KantinKita
  const [sellerProfile, setSellerProfile] = useState(() => {
    const saved = localStorage.getItem('kantinkita_seller');
    return saved ? JSON.parse(saved) : {
      storeName: "KantinKita",
      location: "Kantin Gedung C, Lantai 1",
      openHours: "08.00 - 16.30 WIB",
      isOpen: true,
      avatar: "/assets/images/img_02.png"
    };
  });

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('kantinkita_menus', JSON.stringify(menus));
  }, [menus]);

  useEffect(() => {
    localStorage.setItem('kantinkita_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('kantinkita_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('kantinkita_seller', JSON.stringify(sellerProfile));
  }, [sellerProfile]);

  // Cart operations
  const addToCart = (menu, quantity = 1, customNotes = '') => {
    if (!menu) return;
    const cartId = `${menu.id || menu.id_menu}-${Date.now()}`;
    const price = Number(menu.harga || menu.price || 0);

    setCart(prev => {
      const existingIdx = prev.findIndex(item => (item.menuId === (menu.id || menu.id_menu)) && (item.notes === customNotes));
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
          menuId: menu.id || menu.id_menu,
          name: menu.nama_menu || menu.name,
          price: price,
          quantity,
          totalItemPrice: price * quantity,
          image: menu.foto || menu.image || "/assets/images/img_04.png",
          notes: customNotes
        }
      ];
    });

    showToast(`${menu.nama_menu || menu.name} (${quantity}x) ditambahkan ke keranjang!`);
  };

  const updateCartQty = (cartId, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.cartId === cartId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          return {
            ...item,
            quantity: newQty,
            totalItemPrice: item.price * newQty
          };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
    showToast("Item dihapus dari keranjang", "info");
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.totalItemPrice || item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Seller Menu operations (ready for Supabase migration)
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

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId || o.kode_order === orderId) {
        return { ...o, status: newStatus, status_pesanan: newStatus };
      }
      return o;
    }));
    showToast(`Status pesanan #${orderId} diubah ke ${newStatus}`);
  };

  return (
    <AppContext.Provider value={{
      menus,
      setMenus,
      cart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartSubtotal,
      cartCount,
      orders,
      setOrders,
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
