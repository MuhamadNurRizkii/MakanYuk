import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { PICKUP_TIME_SLOTS } from '../../data/mockData';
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
  const { session } = useAuth();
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
        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
        <h2 className="text-base font-bold text-on-surface">Memuat Keranjang...</h2>
        <p className="text-xs text-on-surface-variant mt-1">Mengambil data keranjang dari server.</p>
      </div>
    );
  }

  if (cartError && cart.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-error-container text-error flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-on-surface font-headline-md">Gagal Memuat Keranjang</h1>
        <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-2 leading-relaxed">
          {cartError}
        </p>
        <button
          type="button"
          onClick={refreshCartFromBackend}
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-sm hover:bg-primary-hover transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant mb-4">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-on-surface font-headline-md">Keranjang Belanja Masih Kosong</h1>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto mt-2 leading-relaxed">
          Yuk cari makanan atau minuman favoritmu di kantin kampus sekarang sebelum kehabisan!
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-2xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-colors"
        >
          <span>Jelajahi Menu Kantin</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/menu" className="hover:text-primary transition-colors">Katalog Menu</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-on-surface font-semibold">Keranjang Belanja</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline-md">
            Keranjang Belanja KantinKita
          </h1>
          <p className="text-sm text-on-surface-variant">
            Periksa kembali rincian pesanan dan tentukan waktu pengambilan di counter kantin.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearCart}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-container/30 rounded-xl transition-colors w-fit"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Kosongkan Keranjang</span>
        </button>
      </div>

      {hasUnavailableItems && (
        <div className="mb-6 p-4 rounded-2xl bg-error-container text-on-error-container text-xs flex items-center gap-3 border border-error/20">
          <AlertTriangle className="w-5 h-5 text-error shrink-0" />
          <span>Beberapa menu di keranjang Anda sedang habis atau melebihi sisa stok loket. Harap sesuaikan porsi sebelum lanjut checkout.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items & Pickup slot */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Store Info Header */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Store className="w-5 h-5 text-secondary" />
              <div>
                <h3 className="text-sm font-bold text-on-surface">KantinKita</h3>
                <p className="text-xs text-on-surface-variant">Loket Kantin Utama • Lantai 1</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
              Buka (Pickup Siap)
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
                  className={`p-4 rounded-2xl bg-surface-container-lowest border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                    isUnavailable ? 'border-error/40 bg-error-container/10' : 'border-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.image || "/assets/images/img_04.png"}
                      alt={item.name}
                      onError={(e) => { e.target.src = "/assets/images/img_04.png"; }}
                      className="w-16 h-16 rounded-xl object-cover border border-surface-container shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-on-surface truncate">{item.name}</h4>
                        {isUnavailable && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-error text-on-error shrink-0">
                            Stok Habis / Kurang
                          </span>
                        )}
                        {isItemSyncing && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-on-surface-variant shrink-0">
                            <Loader2 className="w-3 h-3 animate-spin text-primary" />
                            <span>Menyimpan</span>
                          </span>
                        )}
                      </div>
                      {item.notes && (
                        <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">
                          Catatan: {item.notes}
                        </p>
                      )}
                      <span className="text-xs font-bold text-secondary mt-1">
                        Rp {Number(item.price || 0).toLocaleString('id-ID')} / porsi
                        {item.stock !== undefined && (
                          <span className="text-[11px] font-normal text-on-surface-variant ml-1.5">
                            (Stok: {item.stock})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-0 border-surface-container">
                    {/* Quantity Stepper — Optimistic UI, selalu responsif */}
                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-surface-container">
                      <button
                        type="button"
                        disabled={isMinQty}
                        onClick={() => handleUpdateQty(currentId, -1)}
                        className="w-6 h-6 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container-high font-bold disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-transform"
                        title={isMinQty ? "Minimal 1 porsi" : "Kurangi jumlah"}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="text-xs font-bold w-6 text-center select-none">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={isMaxStock}
                        onClick={() => handleUpdateQty(currentId, 1)}
                        className="w-6 h-6 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container-high font-bold disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-transform"
                        title={isMaxStock ? "Mencapai batas stok" : "Tambah jumlah"}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Subtotal Item Price */}
                    <span className="text-sm font-bold text-on-surface min-w-[75px] text-right">
                      Rp {Number((item.price || 0) * item.quantity).toLocaleString('id-ID')}
                    </span>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(currentId)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors active:scale-95"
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
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold text-on-surface">Pilih Waktu Pengambilan Makanan</h3>
            </div>
            <p className="text-xs text-on-surface-variant">
              Makanan akan dimasak dan disiapkan tepat sebelum waktu pickup pilihanmu tiba.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {PICKUP_TIME_SLOTS.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPickupSlot(slot)}
                  className={`flex items-center justify-between p-3 rounded-xl text-xs font-medium border text-left transition-all ${
                    pickupSlot === slot
                      ? 'border-primary bg-primary-fixed/20 text-primary font-bold shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <span>{slot}</span>
                  {pickupSlot === slot && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </button>
              ))}
            </div>
          </div>

          {/* Catatan untuk Pesanan */}
          <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-2">
            <h3 className="text-sm font-bold text-on-surface">Catatan Tambahan untuk Kasir / Dapur (Opsional)</h3>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Tolong sambal dibungkus terpisah, sendok plastik 1..."
              className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 flex flex-col gap-5 sticky top-24">
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-lg flex flex-col gap-5">
            <h3 className="text-base font-bold text-primary font-headline-sm">
              Ringkasan Pembayaran
            </h3>

            {/* Price Calculations */}
            <div className="flex flex-col gap-2.5 text-xs text-on-surface-variant border-t border-surface-container pt-3">
              <div className="flex items-center justify-between">
                <span>Subtotal ({cartCount} item)</span>
                <span className="font-semibold text-on-surface">
                  Rp {cartSubtotal.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="border-t border-surface-container my-1"></div>

              <div className="flex items-center justify-between text-base font-bold text-on-surface">
                <span>Total Pembayaran</span>
                <span className="text-xl text-secondary font-extrabold">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              type="button"
              onClick={handleProceedToCheckout}
              disabled={hasUnavailableItems}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Lanjut ke Pembayaran</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Note */}
            <div className="flex items-center gap-2 text-[11px] text-on-surface-variant justify-center text-center">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Jaminan Makanan Siap Tepat Waktu Tanpa Antre</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
