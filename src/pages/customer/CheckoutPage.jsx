import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import {
  checkoutCart,
  SERVICE_TYPES,
  formatServiceType,
  getServiceTimeLabel,
  getServiceDescription
} from '../../services/checkoutService';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  MapPin, 
  Clock, 
  User, 
  Phone, 
  QrCode, 
  Banknote, 
  CheckCircle2, 
  ShieldCheck, 
  ChevronRight,
  Store,
  Loader2,
  Calendar,
  AlertCircle,
  Utensils,
  ShoppingBag
} from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, cartSubtotal, clearCart, showToast, refreshCartFromBackend } = useApp();
  const { user: authUser, profile } = useAuth();

  const defaultName = profile?.nama || authUser?.user_metadata?.nama || "";
  const defaultPhone = profile?.no_hp || authUser?.user_metadata?.no_hp || "";

  const stateData = location.state || {};
  const totalPayment = stateData.totalPayment || cartSubtotal;

  // Preset pickup slots
  const presetSlots = [
    { label: "15 Menit Lagi", minutes: 15 },
    { label: "30 Menit Lagi", minutes: 30 },
    { label: "Makan Siang (12:00)", fixedTime: "12:00" },
    { label: "Sore (17:00)", fixedTime: "17:00" }
  ];

  const getDefaultDateTimeLocal = (minutesOffset = 30) => {
    const d = new Date(Date.now() + minutesOffset * 60 * 1000);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [serviceType, setServiceType] = useState(SERVICE_TYPES.TAKEAWAY);
  const [pickupDateTime, setPickupDateTime] = useState(() => getDefaultDateTimeLocal(30));
  const [selectedPreset, setSelectedPreset] = useState("30 Menit Lagi");
  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerPhone, setCustomerPhone] = useState(defaultPhone);
  const [orderNotes, setOrderNotes] = useState(stateData.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const serviceTimeLabel = getServiceTimeLabel(serviceType);

  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset.label);
    if (preset.minutes) {
      setPickupDateTime(getDefaultDateTimeLocal(preset.minutes));
    } else if (preset.fixedTime) {
      const [fHours, fMinutes] = preset.fixedTime.split(':');
      const now = new Date();
      const target = new Date();
      target.setHours(Number(fHours), Number(fMinutes), 0, 0);

      if (target <= now) {
        target.setDate(target.getDate() + 1);
      }

      const year = target.getFullYear();
      const month = String(target.getMonth() + 1).padStart(2, '0');
      const day = String(target.getDate()).padStart(2, '0');
      const hours = String(target.getHours()).padStart(2, '0');
      const minutes = String(target.getMinutes()).padStart(2, '0');
      setPickupDateTime(`${year}-${month}-${day}T${hours}:${minutes}`);
    }
  };

  const displayFormattedPickup = useMemo(() => {
    if (!pickupDateTime) return "Belum ditentukan";
    try {
      const d = new Date(pickupDateTime);
      if (Number.isNaN(d.getTime())) return pickupDateTime;
      return d.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }) + ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    } catch {
      return pickupDateTime;
    }
  }, [pickupDateTime]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim() || !customerPhone.trim()) {
      const msg = "Mohon lengkapi nama dan nomor WhatsApp pemesan.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    if (!pickupDateTime) {
      const msg = `${serviceTimeLabel} wajib diisi.`;
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    const pickupDate = new Date(pickupDateTime);
    if (Number.isNaN(pickupDate.getTime()) || pickupDate <= new Date()) {
      const msg = `${serviceTimeLabel} harus berada di masa depan.`;
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await checkoutCart({
        waktuPengambilan: pickupDate.toISOString(),
        jenisLayanan: serviceType,
        metodePembayaran: paymentMethod,
        catatan: orderNotes
      });

      await clearCart();
      if (refreshCartFromBackend) {
        await refreshCartFromBackend();
      }

      showToast("Pesanan berhasil dibuat!", "success");

      navigate('/orders', { 
        state: { 
          newOrderId: result?.kode_order || result?.id_order,
          orderSuccess: true
        } 
      });
    } catch (err) {
      console.error("Gagal melakukan checkout:", err);
      const msg = err.message || "Gagal memproses pesanan. Pastikan Anda sudah masuk ke akun dan stok tersedia.";
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-luxury-black">Keranjang Kosong</h2>
        <p className="text-sm text-luxury-gray-dark mt-2">Tidak ada item yang dapat di-checkout.</p>
        <Link to="/menu" className="mt-5 inline-block px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-semibold hover:bg-luxury-gold-hover transition-colors">
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 pb-24">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-luxury-gray-dark mb-6">
        <Link to="/" className="hover:text-luxury-black transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <Link to="/cart" className="hover:text-luxury-black transition-colors">Keranjang</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <span className="text-luxury-black font-semibold">Checkout</span>
      </nav>

      <div className="flex flex-col gap-1 mb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
          Konfirmasi Pemesanan
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight">
          Checkout Pesanan
        </h1>
        <p className="text-sm text-luxury-gray-dark">
          Lengkapi informasi kontak dan pilih metode pembayaran untuk mendapatkan tiket pengambilan.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-card bg-error-container text-on-error-container text-xs flex items-center gap-3 border border-error/25">
          <AlertCircle className="w-5 h-5 text-error shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Card 1: Data Pemesan */}
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
              <User className="w-4 h-4 text-luxury-gold" />
              <h2 className="text-base font-bold text-luxury-black">Informasi Pelanggan</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-luxury-black">Nama Lengkap</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-luxury-gray" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                    placeholder="Nama lengkap Anda"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-luxury-black">Nomor WhatsApp Aktif</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-luxury-gray" />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                    placeholder="08xxxxxxxxxx"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Jenis Layanan (Dine-In / Takeaway) */}
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
              <Utensils className="w-4 h-4 text-luxury-gold" />
              <h2 className="text-base font-bold text-luxury-black">Jenis Layanan</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  value: SERVICE_TYPES.TAKEAWAY,
                  label: formatServiceType(SERVICE_TYPES.TAKEAWAY),
                  desc: getServiceDescription(SERVICE_TYPES.TAKEAWAY),
                  Icon: ShoppingBag,
                },
                {
                  value: SERVICE_TYPES.DINE_IN,
                  label: formatServiceType(SERVICE_TYPES.DINE_IN),
                  desc: getServiceDescription(SERVICE_TYPES.DINE_IN),
                  Icon: Utensils,
                },
              ].map(({ value, label, desc, Icon }) => {
                const isSelected = serviceType === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setServiceType(value)}
                    className={`p-4 rounded-btn border text-left flex flex-col gap-2 transition-all ${
                      isSelected
                        ? 'border-luxury-gold bg-secondary-fixed/40'
                        : 'border-outline-variant bg-luxury-gray-light hover:border-luxury-gray'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-luxury-black" />
                        <span className="text-sm font-bold text-luxury-black">{label}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-luxury-gold" />}
                    </div>
                    <p className="text-xs text-luxury-gray-dark">{desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: Lokasi & Waktu Layanan */}
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
              <MapPin className="w-4 h-4 text-luxury-gold" />
              <h2 className="text-base font-bold text-luxury-black">Lokasi & {serviceTimeLabel}</h2>
            </div>

            {/* Restaurant Location Box */}
            <div className="p-4 rounded-btn bg-luxury-black text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Store className="w-5 h-5 text-luxury-gold shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-white">{BRAND_CONFIG.pickupPoint}</h4>
                  <p className="text-xs text-luxury-gray">{BRAND_CONFIG.name} • {BRAND_CONFIG.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-badge bg-white/10 border border-luxury-gold/30 text-luxury-gold text-xs font-semibold shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>{displayFormattedPickup}</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-col gap-2 pt-1 text-xs">
              <span className="font-semibold text-luxury-black">Pilih Estimasi Cepat:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {presetSlots.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`py-2 px-2.5 rounded-btn text-center font-medium border transition-all ${
                      selectedPreset === preset.label
                        ? 'border-luxury-gold bg-secondary-fixed/50 text-luxury-black font-semibold'
                        : 'border-outline-variant bg-luxury-gray-light text-luxury-gray-dark hover:text-luxury-black'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom DateTime Picker */}
            <div className="flex flex-col gap-1.5 pt-1 text-xs">
              <label htmlFor="service-datetime" className="font-semibold text-luxury-black flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-luxury-gold" />
                <span>{serviceTimeLabel}</span>
              </label>
              <input
                id="service-datetime"
                type="datetime-local"
                value={pickupDateTime}
                onChange={(e) => {
                  setPickupDateTime(e.target.value);
                  setSelectedPreset('');
                }}
                min={getDefaultDateTimeLocal(1)}
                required
                className="w-full sm:w-72 px-3.5 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black font-medium focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
              <span className="text-[11px] text-luxury-gray-dark">
                {serviceType === SERVICE_TYPES.DINE_IN
                  ? "Hidangan akan disiapkan segar menjelang estimasi waktu kedatangan Anda di restoran."
                  : "Hidangan akan dimasak dan disiapkan tepat sebelum waktu pengambilan Anda tiba."}
              </span>
            </div>
          </div>

          {/* Card 3: Metode Pembayaran */}
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
              <QrCode className="w-4 h-4 text-luxury-gold" />
              <h2 className="text-base font-bold text-luxury-black">Metode Pembayaran</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* QRIS Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('qris')}
                className={`p-4 rounded-btn border text-left flex flex-col gap-2 transition-all ${
                  paymentMethod === 'qris'
                    ? 'border-luxury-gold bg-secondary-fixed/40'
                    : 'border-outline-variant bg-luxury-gray-light hover:border-luxury-gray'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-luxury-black" />
                    <span className="text-sm font-bold text-luxury-black">QRIS Instan</span>
                  </div>
                  {paymentMethod === 'qris' && <CheckCircle2 className="w-4 h-4 text-luxury-gold" />}
                </div>
                <p className="text-xs text-luxury-gray-dark">
                  Bayar langsung melalui e-wallet atau mobile banking apa saja.
                </p>
              </button>

              {/* Cash Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('tunai')}
                className={`p-4 rounded-btn border text-left flex flex-col gap-2 transition-all ${
                  paymentMethod === 'tunai'
                    ? 'border-luxury-gold bg-secondary-fixed/40'
                    : 'border-outline-variant bg-luxury-gray-light hover:border-luxury-gray'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-luxury-black" />
                    <span className="text-sm font-bold text-luxury-black">Tunai di Kasir</span>
                  </div>
                  {paymentMethod === 'tunai' && <CheckCircle2 className="w-4 h-4 text-luxury-gold" />}
                </div>
                <p className="text-xs text-luxury-gray-dark">
                  Bayar tunai di kasir restoran saat mengambil pesanan Anda.
                </p>
              </button>
            </div>

            {/* QRIS Instruction Box */}
            {paymentMethod === 'qris' && (
              <div className="p-4 rounded-btn bg-luxury-gray-light border border-outline-variant flex items-center gap-4 mt-1">
                <div className="w-14 h-14 bg-white p-2 rounded-btn border border-outline-variant flex items-center justify-center shrink-0">
                  <QrCode className="w-9 h-9 text-luxury-black" />
                </div>
                <div className="flex flex-col gap-0.5 text-xs text-luxury-black">
                  <span className="font-bold">Pembayaran QRIS Terverifikasi</span>
                  <p className="text-luxury-gray-dark text-[11px]">
                    Pembayaran QRIS akan diverifikasi oleh pihak restoran saat penyiapan pesanan.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Card 4: Catatan Pesanan */}
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-3">
            <h2 className="text-base font-bold text-luxury-black">Catatan Tambahan untuk Dapur (Opsional)</h2>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Contoh: Sambal dipisah, tingkat kepedasan sedang..."
              className="w-full p-3 rounded-input bg-luxury-gray-light border border-outline-variant text-xs text-luxury-black placeholder:text-luxury-gray focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
            />
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 flex flex-col gap-5 sticky top-24">
          <div className="p-6 rounded-card bg-white border border-outline-variant shadow-elevated flex flex-col gap-4">
            <h3 className="text-base font-bold text-luxury-black border-b border-outline-variant/60 pb-3">
              Ringkasan Pesanan ({cart.length} item)
            </h3>

            {/* Items Mini List */}
            <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => {
                const currentId = item.id_cart_item || item.cartId || item.id_menu;
                return (
                  <div key={currentId} className="flex items-center justify-between text-xs py-2 border-b border-outline-variant/50">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={item.image || "/assets/images/img_04.png"} 
                        alt={item.name} 
                        onError={(e) => { e.target.src = "/assets/images/img_04.png"; }}
                        className="w-10 h-10 rounded-btn object-cover border border-outline-variant shrink-0" 
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-luxury-black truncate">{item.name}</span>
                        <span className="text-[11px] text-luxury-gray-dark">
                          {item.quantity}x @ Rp {Number(item.price || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                    <span className="font-bold text-luxury-black shrink-0">
                      Rp {Number((item.price || 0) * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Price Breakdown */}
            <div className="flex flex-col gap-2 text-xs text-luxury-gray-dark pt-2">
              <div className="flex items-center justify-between">
                <span>Jenis Layanan</span>
                <span className="font-semibold text-luxury-black">{formatServiceType(serviceType)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="shrink-0">{serviceTimeLabel}</span>
                <span className="font-semibold text-luxury-black text-right">{displayFormattedPickup}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Subtotal Hidangan</span>
                <span className="font-semibold text-luxury-black">Rp {cartSubtotal.toLocaleString('id-ID')}</span>
              </div>

              <div className="border-t border-outline-variant/60 my-1"></div>

              <div className="flex items-center justify-between text-base font-bold text-luxury-black">
                <span>Total Bayar</span>
                <span className="text-xl font-bold text-luxury-gold">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Submit Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-btn bg-luxury-gold text-luxury-black font-bold text-sm hover:bg-luxury-gold-hover transition-all active:scale-95 disabled:opacity-50 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses Pesanan...</span>
                </>
              ) : (
                <>
                  <span>Konfirmasi & Buat Pesanan</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-[11px] text-luxury-gray-dark justify-center text-center">
              <ShieldCheck className="w-4 h-4 text-luxury-gold shrink-0" />
              <span>Tiket pengambilan otomatis tersimpan di riwayat pesanan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
