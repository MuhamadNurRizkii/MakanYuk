import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { PICKUP_TIME_SLOTS } from '../../data/mockData';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Clock, 
  Store, 
  ShoppingBag, 
  CheckCircle2, 
  ChevronRight,
  ShieldCheck,
  Loader2,
  AlertTriangle,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

const CartPage = () => {
  const navigate = useNavigate();
  const { 
    cart, 
    cartLoading,
    cartError,
    pendingCartItems,
    refreshCartFromBackend,
    updateCartQty, 
    removeFromCart, 
    clearCart, 
    cartSubtotal, 
    cartCount,
    showToast 
  } = useApp();

  const [pickupSlot, setPickupSlot] = useState(PICKUP_TIME_SLOTS[1] || "Istirahat Siang (12:00 - 12:45)");
  const [notes, setNotes] = useState("");

  const totalPayment = cartSubtotal;

  const handleUpdateQty = (cartId, delta) => {
    updateCartQty(cartId, delta);
  };

  const handleRemoveItem = (cartId) => {
    removeFromCart(cartId);
  };

  const handleClearCart = async () => {
    if (window.confirm("Kosongkan semua item di keranjang?")) {
      const ok = await clearCart();
      if (ok) {
        showToast("Keranjang telah dikosongkan.", "info");
      }
    }
  };

  const hasUnavailableItems = cart.some(item => item.is_available === false);

  const handleProceedToCheckout = () => {
    if (hasUnavailableItems) {
      showToast("Terdapat menu yang stoknya tidak mencukupi atau habis.", "error");
      return;
    }
    navigate('/checkout', { state: { pickupSlot, notes, totalPayment } });
  };

  if (cartLoading && cart.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-24 text-center">
        <Loader2 className="w-9 h-9 text-luxury-gold animate-spin mx-auto mb-3" />
        <h2 className="text-base font-bold text-luxury-black">Memuat Keranjang...</h2>
        <p className="text-xs text-luxury-gray-dark mt-1">Mengambil data keranjang dari server.</p>
      </div>
    );
  }

  if (cartError && cart.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center">
        <div className="w-14 h-14 mx-auto rounded-card bg-error-container text-error flex items-center justify-center mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-luxury-black">Gagal Memuat Keranjang</h1>
        <p className="text-xs text-luxury-gray-dark max-w-md mx-auto mt-2 leading-relaxed">
          {cartError}
        </p>
        <button
          type="button"
          onClick={refreshCartFromBackend}
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-btn bg-luxury-black text-white font-semibold text-xs hover:bg-primary-hover transition-colors"
        >
          <RefreshCw className="w-4 h-4 text-luxury-gold" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 mx-auto rounded-card bg-white border border-outline-variant flex items-center justify-center text-luxury-gray mb-4 shadow-card">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-luxury-black">Keranjang Belanja Kosong</h1>
        <p className="text-sm text-luxury-gray-dark max-w-md mx-auto mt-2 leading-relaxed">
          Jelajahi katalog hidangan kami dan pilih menu favorit Anda untuk dipesan terlebih dahulu.
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-btn bg-luxury-gold text-luxury-black font-semibold text-sm hover:bg-luxury-gold-hover transition-colors"
        >
          <span>Jelajahi Menu Restoran</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 pb-24">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-luxury-gray-dark mb-6">
        <Link to="/" className="hover:text-luxury-black transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <Link to="/menu" className="hover:text-luxury-black transition-colors">Katalog Menu</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <span className="text-luxury-black font-semibold">Keranjang Belanja</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
            Pesanan Anda
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight">
            Keranjang Belanja
          </h1>
          <p className="text-sm text-luxury-gray-dark">
            Periksa rincian hidangan dan atur preferensi waktu pengambilan Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearCart}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-error bg-white border border-outline-variant hover:border-error/40 hover:bg-error-container/30 rounded-btn transition-colors w-fit"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Kosongkan Keranjang</span>
        </button>
      </div>

      {hasUnavailableItems && (
        <div className="mb-6 p-4 rounded-card bg-error-container text-on-error-container text-xs flex items-center gap-3 border border-error/25">
          <AlertTriangle className="w-5 h-5 text-error shrink-0" />
          <span>Beberapa menu di keranjang Anda sedang habis atau melebihi sisa stok tersedia. Harap sesuaikan porsi sebelum lanjut checkout.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items & Pickup slot */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Restaurant Info Header */}
          <div className="p-4 rounded-card bg-luxury-black text-white flex items-center justify-between border border-luxury-black">
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-luxury-gold" />
              <div>
                <h3 className="text-sm font-bold text-white">{BRAND_CONFIG.name}</h3>
                <p className="text-xs text-luxury-gray">{BRAND_CONFIG.pickupPoint}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-badge bg-white/10 text-luxury-gold border border-luxury-gold/30 text-[11px] font-semibold">
              Buka • Siap Pre-Order
            </span>
          </div>

          {/* Cart Item Cards List */}
          <div className="flex flex-col gap-3">
            {cart.map((item) => {
              const currentId = item.id_cart_item || item.cartId;
              const itemKey = `menu-${item.id_menu}`;
              const isItemSyncing = Boolean(pendingCartItems?.[itemKey]);
              const isUnavailable = item.is_available === false;
              const isMinQty = Number(item.quantity) <= 1;
              const isMaxStock = item.stock !== undefined && Number(item.quantity) >= Number(item.stock);

              return (
                <div
                  key={currentId}
                  className={`p-4 rounded-card bg-white border shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                    isUnavailable ? 'border-error/40 bg-error-container/10' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.image || "/assets/images/img_04.png"}
                      alt={item.name}
                      onError={(e) => { e.target.src = "/assets/images/img_04.png"; }}
                      className="w-16 h-16 rounded-btn object-cover border border-outline-variant shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-luxury-black truncate">{item.name}</h4>
                        {isUnavailable && (
                          <span className="px-2 py-0.5 rounded-badge text-[10px] font-bold bg-error text-white shrink-0">
                            Stok Habis / Kurang
                          </span>
                        )}
                        {isItemSyncing && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-luxury-gray-dark shrink-0">
                            <Loader2 className="w-3 h-3 animate-spin text-luxury-gold" />
                            <span>Menyimpan</span>
                          </span>
                        )}
                      </div>
                      {item.notes && (
                        <p className="text-xs text-luxury-gray-dark line-clamp-1 mt-0.5">
                          Catatan: {item.notes}
                        </p>
                      )}
                      <span className="text-xs font-semibold text-luxury-gold mt-1">
                        Rp {Number(item.price || 0).toLocaleString('id-ID')} / porsi
                        {item.stock !== undefined && (
                          <span className="text-[11px] font-normal text-luxury-gray ml-1.5">
                            (Stok: {item.stock})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-0 border-outline-variant/60">
                    {/* Quantity Stepper — Optimistic UI, selalu responsif */}
                    <div className="flex items-center gap-2 px-2 py-1 rounded-btn bg-luxury-gray-light border border-outline-variant">
                      <button
                        type="button"
                        disabled={isMinQty}
                        onClick={() => handleUpdateQty(currentId, -1)}
                        className="w-6 h-6 rounded-badge bg-white border border-outline-variant flex items-center justify-center text-luxury-black hover:border-luxury-gold font-bold disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all"
                        title={isMinQty ? "Minimal 1 porsi" : "Kurangi jumlah"}
                      >
                        <Minus className="w-3 h-3" />
                      </button>

                      <span className="text-xs font-bold w-6 text-center select-none text-luxury-black">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={isMaxStock}
                        onClick={() => handleUpdateQty(currentId, 1)}
                        className="w-6 h-6 rounded-badge bg-white border border-outline-variant flex items-center justify-center text-luxury-black hover:border-luxury-gold font-bold disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all"
                        title={isMaxStock ? "Mencapai batas stok" : "Tambah jumlah"}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Subtotal Item Price */}
                    <span className="text-sm font-bold text-luxury-black min-w-[85px] text-right">
                      Rp {Number((item.price || 0) * item.quantity).toLocaleString('id-ID')}
                    </span>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(currentId)}
                      className="p-1.5 rounded-btn text-luxury-gray hover:text-error hover:bg-error-container/30 transition-colors active:scale-95"
                      title="Hapus Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estimasi Jam Pengambilan (Pickup Time) */}
          <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-luxury-gold" />
              <h3 className="text-sm font-bold text-luxury-black">Preferensi Waktu Pengambilan</h3>
            </div>
            <p className="text-xs text-luxury-gray-dark">
              Hidangan akan disiapkan segar menjelang waktu kedatangan Anda.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {PICKUP_TIME_SLOTS.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPickupSlot(slot)}
                  className={`flex items-center justify-between p-3 rounded-btn text-xs font-medium border text-left transition-all ${
                    pickupSlot === slot
                      ? 'border-luxury-gold bg-secondary-fixed/50 text-luxury-black font-semibold'
                      : 'border-outline-variant bg-luxury-gray-light text-luxury-gray-dark hover:text-luxury-black'
                  }`}
                >
                  <span>{slot}</span>
                  {pickupSlot === slot && <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Catatan untuk Pesanan */}
          <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-2">
            <h3 className="text-sm font-bold text-luxury-black">Catatan Tambahan untuk Dapur (Opsional)</h3>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Tolong sambal dibungkus terpisah, tanpa MSG..."
              className="w-full p-3 rounded-input bg-luxury-gray-light border border-outline-variant text-xs text-luxury-black placeholder:text-luxury-gray focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
            />
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 flex flex-col gap-5 sticky top-24">
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-elevated flex flex-col gap-5">
            <h3 className="text-base font-bold text-luxury-black border-b border-outline-variant/60 pb-3">
              Ringkasan Pembayaran
            </h3>

            {/* Price Calculations */}
            <div className="flex flex-col gap-2.5 text-xs text-luxury-gray-dark">
              <div className="flex items-center justify-between">
                <span>Subtotal ({cartCount} item)</span>
                <span className="font-semibold text-luxury-black">
                  Rp {cartSubtotal.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="border-t border-outline-variant/60 my-1"></div>

              <div className="flex items-center justify-between text-base font-bold text-luxury-black">
                <span>Total Pembayaran</span>
                <span className="text-xl text-luxury-gold font-bold">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              type="button"
              onClick={handleProceedToCheckout}
              disabled={hasUnavailableItems}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-btn bg-luxury-gold text-luxury-black font-bold text-sm hover:bg-luxury-gold-hover transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Lanjut ke Pembayaran</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Note */}
            <div className="flex items-center gap-2 text-[11px] text-luxury-gray-dark justify-center text-center">
              <ShieldCheck className="w-4 h-4 text-luxury-gold shrink-0" />
              <span>Hidangan disiapkan tepat waktu sesuai jadwal pengambilan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
