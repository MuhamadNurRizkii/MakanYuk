import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { checkoutCart } from '../../services/checkoutService';
import { 
  ArrowLeft, 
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
  AlertCircle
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
    { label: "Istirahat Siang (12:00)", fixedTime: "12:00" },
    { label: "Jeda Kuliah Sore (15:00)", fixedTime: "15:00" }
  ];

  // Helper untuk mendapatkan default waktu (misal 30 menit dari sekarang)
  const getDefaultDateTimeLocal = (minutesOffset = 30) => {
    const d = new Date(Date.now() + minutesOffset * 60 * 1000);
    // Format YYYY-MM-DDTHH:mm
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [pickupDateTime, setPickupDateTime] = useState(() => getDefaultDateTimeLocal(30));
  const [selectedPreset, setSelectedPreset] = useState("30 Menit Lagi");
  const [paymentMethod, setPaymentMethod] = useState("qris"); // "qris" atau "tunai"
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerPhone, setCustomerPhone] = useState(defaultPhone);
  const [orderNotes, setOrderNotes] = useState(stateData.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle preset slot click
  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset.label);
    if (preset.minutes) {
      setPickupDateTime(getDefaultDateTimeLocal(preset.minutes));
    } else if (preset.fixedTime) {
      const [fHours, fMinutes] = preset.fixedTime.split(':');
      const now = new Date();
      const target = new Date();
      target.setHours(Number(fHours), Number(fMinutes), 0, 0);

      // Jika waktu hari ini sudah lewat, jadwalkan besok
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

  // Format tampilan tanggal/jam yang dipilih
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
      const msg = "Mohon tentukan waktu pengambilan pesanan.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    const pickupDate = new Date(pickupDateTime);
    if (pickupDate <= new Date()) {
      const msg = "Waktu pengambilan harus di masa depan (minimal 5 menit dari sekarang).";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    setIsSubmitting(true);

    try {
      // Panggil checkoutCart dari checkoutService
      const result = await checkoutCart({
        waktuPengambilan: pickupDate.toISOString(),
        metodePembayaran: paymentMethod, // 'qris' | 'tunai'
        catatan: orderNotes
      });

      // Update state cart lokal di AppContext
      await clearCart();
      if (refreshCartFromBackend) {
        await refreshCartFromBackend();
      }

      showToast("Pesanan berhasil dibuat!", "success");

      // Redirect ke riwayat pesanan dengan membawa informasi order baru jika ada
      navigate('/orders', { 
        state: { 
          newOrderId: result?.kode_order || result?.id_order,
          orderSuccess: true
        } 
      });
    } catch (err) {
      console.error("Gagal melakukan checkout:", err);
      const msg = err.message || "Gagal memproses pesanan. Pastikan kamu sudah masuk ke akun dan saldo stok tersedia.";
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-on-surface">Keranjang Kosong</h2>
        <p className="text-sm text-on-surface-variant mt-2">Tidak ada item yang dapat di-checkout.</p>
        <Link to="/menu" className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm">
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/cart" className="hover:text-primary transition-colors">Keranjang</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-on-surface font-semibold">Checkout</span>
      </nav>

      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline-md">
          Checkout Pesanan KantinKita
        </h1>
        <p className="text-sm text-on-surface-variant">
          Konfirmasi informasi kontak dan pilih metode pembayaran untuk mendapatkan tiket pengambilan makanan.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-error-container text-on-error-container text-xs flex items-center gap-3 border border-error/20">
          <AlertCircle className="w-5 h-5 text-error shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Card 1: Data Pemesan */}
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <h2 className="text-base font-bold text-on-surface">Data Pemesan</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-on-surface-variant">Nama Lengkap</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Nama mahasiswa"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-on-surface-variant">Nomor WhatsApp Aktif</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="08xxxxxxxxxx"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Lokasi & Waktu Pengambilan */}
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-secondary" />
              <h2 className="text-base font-bold text-on-surface">Lokasi & Waktu Pengambilan</h2>
            </div>

            {/* Counter Location Box */}
            <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Store className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-on-surface">Loket Kantin Utama • Lantai 1</h4>
                  <p className="text-xs text-on-surface-variant">Gedung C Kampus, Counter KantinKita</p>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>{displayFormattedPickup}</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-col gap-2 pt-1 text-xs">
              <span className="font-semibold text-on-surface-variant">Pilih Estimasi Pickup Cepat:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {presetSlots.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`py-2 px-2.5 rounded-xl text-center font-medium border transition-all ${
                      selectedPreset === preset.label
                        ? 'border-primary bg-primary-fixed/30 text-primary font-bold shadow-sm'
                        : 'border-outline-variant/30 bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom DateTime Picker */}
            <div className="flex flex-col gap-1.5 pt-1 text-xs">
              <label className="font-semibold text-on-surface-variant flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>Atau Atur Tanggal & Jam Pengambilan Spesifik:</span>
              </label>
              <input
                type="datetime-local"
                value={pickupDateTime}
                onChange={(e) => {
                  setPickupDateTime(e.target.value);
                  setSelectedPreset('');
                }}
                min={getDefaultDateTimeLocal(5)}
                className="w-full sm:w-72 px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="text-[11px] text-on-surface-variant">
                Pesanan akan dimasak dan disiapkan tepat sebelum waktu pengambilan tiba.
              </span>
            </div>
          </div>

          {/* Card 3: Metode Pembayaran */}
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              <h2 className="text-base font-bold text-on-surface">Pilih Metode Pembayaran</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* QRIS Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('qris')}
                className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all ${
                  paymentMethod === 'qris'
                    ? 'border-primary bg-primary-fixed/20 shadow-sm'
                    : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-primary" />
                    <span className="text-sm font-bold text-on-surface">QRIS Kantin Instan</span>
                  </div>
                  {paymentMethod === 'qris' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </div>
                <p className="text-xs text-on-surface-variant">
                  Bayar langsung melalui e-wallet atau mobile banking apa saja.
                </p>
              </button>

              {/* Cash Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('tunai')}
                className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all ${
                  paymentMethod === 'tunai'
                    ? 'border-primary bg-primary-fixed/20 shadow-sm'
                    : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-secondary" />
                    <span className="text-sm font-bold text-on-surface">Tunai di Kasir</span>
                  </div>
                  {paymentMethod === 'tunai' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </div>
                <p className="text-xs text-on-surface-variant">
                  Bayar tunai di counter saat mengambil makanan pesananmu.
                </p>
              </button>
            </div>

            {/* QRIS Instruction Box */}
            {paymentMethod === 'qris' && (
              <div className="p-4 rounded-2xl bg-surface-container flex items-center gap-4 mt-2">
                <div className="w-14 h-14 bg-white p-2 rounded-xl border border-outline-variant/40 flex items-center justify-center shrink-0">
                  <QrCode className="w-10 h-10 text-primary" />
                </div>
                <div className="flex flex-col gap-0.5 text-xs text-on-surface">
                  <span className="font-bold">Scan QRIS Setelah Konfirmasi</span>
                  <p className="text-on-surface-variant text-[11px]">
                    QRIS akan diverifikasi langsung oleh pihak kantin saat penyiapan pesanan.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Card 4: Catatan Pesanan */}
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
            <h2 className="text-base font-bold text-on-surface">Catatan Tambahan untuk Kasir / Dapur (Opsional)</h2>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Contoh: Sambal dibungkus terpisah, jangan terlalu pedas, garpu 1..."
              className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 flex flex-col gap-5 sticky top-24">
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-lg flex flex-col gap-4">
            <h3 className="text-base font-bold text-primary font-headline-sm">
              Ringkasan Pesanan ({cart.length} item)
            </h3>

            {/* Items Mini List */}
            <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => {
                const currentId = item.id_cart_item || item.cartId || item.id_menu;
                return (
                  <div key={currentId} className="flex items-center justify-between text-xs py-1.5 border-b border-surface-container">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={item.image || "/assets/images/img_04.png"} 
                        alt={item.name} 
                        onError={(e) => { e.target.src = "/assets/images/img_04.png"; }}
                        className="w-9 h-9 rounded-lg object-cover border border-surface-container shrink-0" 
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-on-surface truncate">{item.name}</span>
                        <span className="text-[10px] text-on-surface-variant">
                          {item.quantity}x @ Rp {Number(item.price || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                    <span className="font-bold text-on-surface shrink-0">
                      Rp {Number((item.price || 0) * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Price Breakdown */}
            <div className="flex flex-col gap-2 text-xs text-on-surface-variant pt-2 border-t border-surface-container">
              <div className="flex items-center justify-between">
                <span>Subtotal Makanan</span>
                <span className="font-semibold text-on-surface">Rp {cartSubtotal.toLocaleString('id-ID')}</span>
              </div>

              <div className="border-t border-surface-container my-1"></div>

              <div className="flex items-center justify-between text-base font-bold text-on-surface">
                <span>Total Bayar</span>
                <span className="text-xl font-extrabold text-secondary">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Submit Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-50 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses Checkout...</span>
                </>
              ) : (
                <>
                  <span>Konfirmasi & Buat Pesanan</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-[11px] text-on-surface-variant justify-center text-center">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Tiket pengambilan otomatis tersimpan di riwayat pesanan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
