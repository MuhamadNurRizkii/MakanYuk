import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_MENUS, INITIAL_ORDERS, SELLER_PROFILE } from '../data/mockData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Menus state
  const [menus, setMenus] = useState(() => {
    const saved = localStorage.getItem('kantinkita_menus');
    return saved ? JSON.parse(saved) : INITIAL_MENUS;
  });

  // Cart state
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('kantinkita_cart');
    return saved ? JSON.parse(saved) : [
      {
        cartId: 'item-1-default',
        menuId: 1,
        name: "Nasi Ayam Geprek Sambal Bawang",
        price: 15000,
        quantity: 1,
        image: "/assets/images/img_04.png",
        optionsText: "Level 2 (Pedas Nampol), Nasi Putih",
        extraPrice: 0,
        totalItemPrice: 15000
      },
      {
        cartId: 'item-7-default',
        menuId: 7,
        name: "Es Teh Kampus Jumbo Segar",
        price: 4000,
        quantity: 1,
        image: "/assets/images/img_10.png",
        optionsText: "Normal Manis",
        extraPrice: 0,
        totalItemPrice: 4000
      }
    ];
  });

  // Orders state
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('kantinkita_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  // User state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('kantinkita_user');
    return saved ? JSON.parse(saved) : {
      name: "Dimas Prasetyo",
      shortName: "Dimas P.",
      role: "customer", // or "seller"
      badge: "Mahasiswa",
      email: "dimas.prasetyo@mhs.ac.id",
      phone: "0812-3456-7890",
      avatar: "/assets/images/img_02.png"
    };
  });

  // Seller profile state
  const [sellerProfile, setSellerProfile] = useState(() => {
    const saved = localStorage.getItem('kantinkita_seller');
    return saved ? JSON.parse(saved) : SELLER_PROFILE;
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
    localStorage.setItem('kantinkita_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('kantinkita_seller', JSON.stringify(sellerProfile));
  }, [sellerProfile]);

  // Cart operations
  const addToCart = (menu, quantity = 1, options = {}, customOptionsText = '') => {
    const extraPrice = options.extraPrice || 0;
    const finalPrice = menu.price + extraPrice;
    const cartId = `${menu.id}-${Date.now()}`;
    const optionsText = customOptionsText || (options.spiciness ? `${options.spiciness}` : '');

    setCart(prev => {
      // Check if identical item already in cart
      const existingIdx = prev.findIndex(item => item.menuId === menu.id && item.optionsText === optionsText);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        updated[existingIdx].totalItemPrice = (updated[existingIdx].price + updated[existingIdx].extraPrice) * updated[existingIdx].quantity;
        return updated;
      }
      return [
        ...prev,
        {
          cartId,
          menuId: menu.id,
          name: menu.name,
          price: menu.price,
          extraPrice,
          totalItemPrice: finalPrice * quantity,
          quantity,
          image: menu.image,
          optionsText
        }
      ];
    });

    showToast(`${menu.name} (${quantity}x) berhasil dimasukkan ke keranjang!`);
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
            totalItemPrice: (item.price + item.extraPrice) * newQty
          };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
    showToast("Item berhasil dihapus dari keranjang", "info");
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.totalItemPrice || item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Seller Menu operations
  const addMenu = (newMenuData) => {
    const id = menus.length ? Math.max(...menus.map(m => m.id)) + 1 : 1;
    const menuObj = {
      id,
      rating: 5.0,
      reviewsCount: 1,
      available: true,
      seller: sellerProfile.storeName,
      counter: sellerProfile.location,
      gallery: [newMenuData.image || "/assets/images/img_04.png"],
      badge: "Menu Baru",
      badgeType: "popular",
      ...newMenuData,
      price: Number(newMenuData.price) || 10000,
      stock: Number(newMenuData.stock) || 30
    };
    setMenus(prev => [menuObj, ...prev]);
    showToast("Menu berhasil ditambahkan!");
    return id;
  };

  const updateMenu = (id, updatedData) => {
    setMenus(prev => prev.map(m => m.id === Number(id) ? { ...m, ...updatedData } : m));
    showToast("Menu berhasil diperbarui!");
  };

  const deleteMenu = (id) => {
    setMenus(prev => prev.filter(m => m.id !== Number(id)));
    showToast("Menu berhasil dihapus!", "info");
  };

  const toggleMenuAvailability = (id) => {
    setMenus(prev => prev.map(m => {
      if (m.id === Number(id)) {
        const nextAvail = !m.available;
        showToast(`Menu status diubah ke ${nextAvail ? 'Tersedia' : 'Habis'}`);
        return { ...m, available: nextAvail };
      }
      return m;
    }));
  };

  // Order operations
  const createOrder = (orderData) => {
    const orderId = `KTK-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      id: orderId,
      orderTime: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      status: "Sedang Dimasak",
      statusStep: 2,
      counter: "Loket Kantin Utama • Lt. 1",
      customerName: user.name,
      customerPhone: user.phone,
      customerDept: "Teknik Informatika 2023",
      paymentStatus: "Lunas",
      ...orderData
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    showToast(`Pesanan #${orderId} berhasil dibuat!`);
    return orderId;
  };

  const updateOrderStatus = (orderId, newStatus, newStep) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: newStatus, statusStep: newStep };
      }
      return o;
    }));
    showToast(`Status pesanan #${orderId} diubah ke ${newStatus}`);
  };

  // Auth operations
  const login = (emailOrPhone, password) => {
    const isSeller = emailOrPhone.includes('penjual') || emailOrPhone.includes('kantin') || emailOrPhone === 'seller';
    if (isSeller) {
      setUser({
        name: "Ibu Siti Nurhaliza",
        shortName: "Warung Bu Siti",
        role: "seller",
        badge: "Pemilik Kantin",
        email: emailOrPhone,
        phone: "0813-8888-9999",
        avatar: "/assets/images/img_02.png"
      });
      showToast("Selamat datang di Dashboard Penjual KantinKita!");
      return "seller";
    } else {
      setUser({
        name: "Dimas Prasetyo",
        shortName: "Dimas P.",
        role: "customer",
        badge: "Mahasiswa",
        email: emailOrPhone || "dimas.prasetyo@mhs.ac.id",
        phone: "0812-3456-7890",
        avatar: "/assets/images/img_02.png"
      });
      showToast("Berhasil masuk ke akun!");
      return "customer";
    }
  };

  const register = (formData) => {
    setUser({
      name: formData.name || "Mahasiswa Baru",
      shortName: (formData.name || "Mahasiswa").split(' ')[0],
      role: "customer",
      badge: "Mahasiswa",
      email: formData.email,
      phone: formData.phone || "0812-3456-7890",
      avatar: "/assets/images/img_02.png"
    });
    showToast("Pendaftaran berhasil! Selamat datang di KantinKita.");
  };

  const logout = () => {
    setUser({
      name: "Tamu",
      shortName: "Tamu",
      role: "guest",
      badge: "Pengunjung",
      email: "",
      phone: "",
      avatar: "/assets/images/img_02.png"
    });
    showToast("Anda telah keluar akun", "info");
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
      createOrder,
      updateOrderStatus,
      user,
      login,
      register,
      logout,
      sellerProfile,
      setSellerProfile,
      addMenu,
      updateMenu,
      deleteMenu,
      toggleMenuAvailability,
      showToast
    }}>
      {children}
      {/* Toast Notification Container */}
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
