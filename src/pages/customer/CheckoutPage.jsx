import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  User, 
  Phone, 
  GraduationCap, 
  QrCode, 
  Banknote, 
  CheckCircle2, 
  ShieldCheck, 
  ChevronRight,
  Store,
  Sparkles
} from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, cartSubtotal, user, createOrder, showToast } = useApp();

  const stateData = location.state || {};
  const pickupSlot = stateData.pickupSlot || "Istirahat Siang (12:00 - 12:45)";
  const discount = stateData.discount || 2000;
  const serviceFee = 1000;
  const totalPayment = stateData.totalPayment || Math.max(0, cartSubtotal - discount + serviceFee);

  const [paymentMethod, setPaymentMethod] = useState("qris"); // "qris" or "cash"
  const [selectedWallet, setSelectedWallet] = useState("bca");
  const [customerName, setCustomerName] = useState(user.name || "Dimas Prasetyo");
  const [customerPhone, setCustomerPhone] = useState(user.phone || "0812-3456-7890");
  const [customerDept, setCustomerDept] = useState("Teknik Informatika 2023");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone) {
      showToast("Mohon lengkapi data pemesan", "error");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const orderId = createOrder({
        pickupTime: pickupSlot,
        customerName,
        customerPhone,
        customerDept,
        paymentMethod: paymentMethod === 'qris' ? `QRIS (${selectedWallet.toUpperCase()})` : 'Tunai di Kasir',
        items: [...cart],
        subtotal: cartSubtotal,
        discount,
        serviceFee,
        total: totalPayment,
        notes: stateData.notes || ""
      });

      setIsSubmitting(false);
      navigate('/orders', { state: { newOrderId: orderId } });
    }, 800);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-on-surface">Keranjang Kosong</h2>
        <p className="text-sm text-on-surface-variant mt-2">Tidak ada item yang dapat di-checkout.</p>
        <Link to="/menu" className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Card 1: Data Pemesan */}
          <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <h2 className="text-base font-bold text-on-surface">Data Pemesan (Mahasiswa)</h2>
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
                    placeholder="0812xxxxxxx"
                    required
                  />
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="font-semibold text-on-surface-variant">Program Studi / Angkatan</label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="text"
                    value={customerDept}
                    onChange={(e) => setCustomerDept(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Contoh: Teknik Informatika 2023"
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

            <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Store className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-on-surface">Loket Kantin Utama • Lantai 1</h4>
                  <p className="text-xs text-on-surface-variant">Gedung C Kampus, Counter Warung Bu Siti</p>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>{pickupSlot}</span>
              </div>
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
                    <span className="text-sm font-bold text-on-surface">QRIS Kampus Instan</span>
                  </div>
                  {paymentMethod === 'qris' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </div>
                <p className="text-xs text-on-surface-variant">
                  Bebas biaya admin. Support BCA, Mandiri, GoPay, OVO, ShopeePay, Dana.
                </p>
              </button>

              {/* Cash Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all ${
                  paymentMethod === 'cash'
                    ? 'border-primary bg-primary-fixed/20 shadow-sm'
                    : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-secondary" />
                    <span className="text-sm font-bold text-on-surface">Tunai di Kasir</span>
                  </div>
                  {paymentMethod === 'cash' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                </div>
                <p className="text-xs text-on-surface-variant">
                  Bayar tunai di counter saat mengambil makanan pesananmu.
                </p>
              </button>
            </div>

            {/* QRIS Preview Box if selected */}
            {paymentMethod === 'qris' && (
              <div className="p-4 rounded-2xl bg-surface-container flex flex-col sm:flex-row items-center gap-4 mt-2">
                <div className="w-24 h-24 bg-white p-2 rounded-xl border border-outline-variant/40 flex items-center justify-center shrink-0">
                  {/* Mock QR Code Pattern */}
                  <div className="w-full h-full border-2 border-black flex flex-col justify-between p-1">
                    <div className="flex justify-between">
                      <div className="w-4 h-4 bg-black"></div>
                      <div className="w-4 h-4 bg-black"></div>
                    </div>
                    <div className="text-center font-bold text-[8px] text-primary">QRIS KANTIN</div>
                    <div className="flex justify-between">
                      <div className="w-4 h-4 bg-black"></div>
                      <div className="w-3 h-3 bg-primary"></div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-center sm:text-left">
                  <span className="text-xs font-bold text-on-surface">Scan QRIS Setelah Konfirmasi</span>
                  <p className="text-xs text-on-surface-variant">
                    QRIS akan diproses instan dan langsung terverifikasi ke sistem dapur Warung Bu Siti.
                  </p>
                  <span className="text-[11px] font-semibold text-primary">
                    NMID: ID1020268884920 - KantinKita
                  </span>
                </div>
              </div>
            )}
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
              {cart.map((item) => (
                <div key={item.cartId} className="flex items-center justify-between text-xs py-1 border-b border-surface-container">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-on-surface truncate">{item.name}</span>
                      <span className="text-[10px] text-on-surface-variant">{item.quantity}x @ Rp {item.price.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                  <span className="font-bold text-on-surface shrink-0">
                    Rp {((item.price + (item.extraPrice || 0)) * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="flex flex-col gap-2 text-xs text-on-surface-variant pt-2 border-t border-surface-container">
              <div className="flex items-center justify-between">
                <span>Subtotal Makanan</span>
                <span className="font-semibold text-on-surface">Rp {cartSubtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between text-primary font-semibold">
                <span>Potongan Voucher Kampus</span>
                <span>- Rp {discount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Biaya Layanan</span>
                <span className="font-semibold text-on-surface">Rp {serviceFee.toLocaleString('id-ID')}</span>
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
                <span>Memproses Pesanan...</span>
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
