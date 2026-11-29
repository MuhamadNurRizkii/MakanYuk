import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Clock, 
  Store, 
  ShoppingBag, 
  Tag, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateCartQty, removeFromCart, cartSubtotal, cartCount, showToast } = useApp();

  const [pickupSlot, setPickupSlot] = useState("Istirahat Siang (12:00 - 12:45)");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(2000); // Default promo applied
  const [promoApplied, setPromoApplied] = useState(true);
  const [notes, setNotes] = useState("");

  const serviceFee = 1000;
  const totalPayment = Math.max(0, cartSubtotal - (promoApplied ? discount : 0) + serviceFee);

  const applyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'HEMATKAMPUS' || promoCode.trim().toUpperCase() === 'KANTINKITA') {
      setDiscount(3000);
      setPromoApplied(true);
      showToast("Voucher HEMATKAMPUS berhasil dipasang! Hemat Rp 3.000");
    } else if (promoCode.trim()) {
      showToast("Kode voucher tidak valid atau sudah kadaluarsa", "error");
    }
  };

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

      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline-md">
          Keranjang Belanja KantinKita
        </h1>
        <p className="text-sm text-on-surface-variant">
          Periksa kembali rincian pesanan dan tentukan waktu pengambilan di counter kantin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items & Pickup slot */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Store Info Header */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Store className="w-5 h-5 text-secondary" />
              <div>
                <h3 className="text-sm font-bold text-on-surface">Warung Bu Siti</h3>
                <p className="text-xs text-on-surface-variant">Loket Kantin Utama • Lantai 1</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
              Buka (Pickup Siap)
            </span>
          </div>

          {/* Cart Item Cards List */}
          <div className="flex flex-col gap-3">
            {cart.map((item) => (
              <div
                key={item.cartId}
                className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover border border-surface-container shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <h4 className="text-sm font-bold text-on-surface truncate">{item.name}</h4>
                    {item.optionsText && (
                      <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">
                        {item.optionsText}
                      </p>
                    )}
                    <span className="text-xs font-bold text-secondary mt-1">
                      Rp {(item.price + (item.extraPrice || 0)).toLocaleString('id-ID')} / porsi
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-0 border-surface-container">
                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-surface-container">
                    <button
                      onClick={() => updateCartQty(item.cartId, -1)}
                      className="w-6 h-6 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container-high font-bold"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQty(item.cartId, 1)}
                      className="w-6 h-6 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container-high font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Subtotal Item Price */}
                  <span className="text-sm font-bold text-on-surface min-w-[70px] text-right">
                    Rp {((item.price + (item.extraPrice || 0)) * item.quantity).toLocaleString('id-ID')}
                  </span>

                  {/* Delete button */}
                  <button
                    onClick={() => removeFromCart(item.cartId)}
                    className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors"
                    title="Hapus Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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
              {[
                "Istirahat 1 (10:00 - 10:30)",
                "Istirahat Siang (12:00 - 12:45)",
                "Jeda Kuliah Sore (14:30 - 15:00)",
                "Segera / 15 Menit Lagi"
              ].map((slot, idx) => (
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
            <h3 className="text-sm font-bold text-on-surface">Catatan Tambahan untuk Kasir / Dapur</h3>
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

            {/* Voucher Code Form */}
            <form onSubmit={applyPromo} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Kode: HEMATKAMPUS"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface uppercase font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors"
              >
                Gunakan
              </button>
            </form>

            {promoApplied && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-fixed/20 text-primary text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Promo Mahasiswa Aktif Hemat Rp {discount.toLocaleString('id-ID')}</span>
              </div>
            )}

            {/* Price Calculations */}
            <div className="flex flex-col gap-2.5 text-xs text-on-surface-variant border-t border-surface-container pt-3">
              <div className="flex items-center justify-between">
                <span>Subtotal ({cartCount} item)</span>
                <span className="font-semibold text-on-surface">
                  Rp {cartSubtotal.toLocaleString('id-ID')}
                </span>
              </div>

              {promoApplied && (
                <div className="flex items-center justify-between text-primary font-semibold">
                  <span>Diskon Promo Kampus</span>
                  <span>- Rp {discount.toLocaleString('id-ID')}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span>Biaya Layanan & Pemeliharaan</span>
                <span className="font-semibold text-on-surface">
                  Rp {serviceFee.toLocaleString('id-ID')}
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
              onClick={() => {
                navigate('/checkout', { state: { pickupSlot, notes, discount, totalPayment } });
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all active:scale-95"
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
