import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  getOrderDetail, 
  updateOrderStatus as serviceUpdateOrderStatus, 
  updatePaymentStatus as serviceUpdatePaymentStatus,
  ORDER_STATUS, 
  PAYMENT_STATUS,
  formatOrderStatus,
  formatPaymentStatus
} from '../../services/orderService';
import { getMenuImageUrl } from '../../services/menuService';
import { SERVICE_TYPES, formatServiceType, getServiceTimeLabel } from '../../services/checkoutService';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Phone, 
  User, 
  Printer, 
  ShoppingBag,
  CreditCard,
  Loader2,
  RefreshCw,
  Flame,
  Check,
  Utensils
} from 'lucide-react';

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, fetchOrdersFromDatabase, showToast } = useApp();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);

  const loadOrderDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrderDetail(id);
      setOrder(data);
    } catch (err) {
      console.warn("Gagal memuat dari orderService:", err);
      // Fallback ke AppContext cache jika query database langsung gagal atau offline
      const cached = orders.find(o => String(o.id_order) === String(id) || o.id === id || o.kode_order === id);
      if (cached) {
        setOrder(cached);
      } else {
        setError(err.message || "Pesanan tidak ditemukan.");
      }
    } finally {
      setLoading(false);
    }
  }, [id, orders]);

  useEffect(() => {
    loadOrderDetail();
  }, [loadOrderDetail]);

  const normalizeStatus = (status) => {
    if (!status) return ORDER_STATUS.MENUNGGU;
    const s = String(status).toLowerCase();
    if (s === 'menunggu') return ORDER_STATUS.MENUNGGU;
    if (s === 'diproses' || s === 'sedang dimasak') return ORDER_STATUS.DIPROSES;
    if (s === 'siap_diambil' || s === 'siap diambil') return ORDER_STATUS.SIAP_DIAMBIL;
    if (s === 'selesai') return ORDER_STATUS.SELESAI;
    return s;
  };

  if (loading) {
    return (
      <div className="max-w-[800px] mx-auto flex flex-col items-center justify-center gap-4 py-24 text-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-xs font-semibold text-on-surface-variant">Memuat detail tiket pesanan #{id}...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-[800px] mx-auto flex flex-col items-center gap-4 py-16 text-center">
        <ShoppingBag className="w-12 h-12 text-on-surface-variant opacity-50" />
        <h2 className="text-xl font-bold text-on-surface">Pesanan Tidak Ditemukan</h2>
        <p className="text-xs text-on-surface-variant">
          {error || `Pesanan dengan ID #${id} tidak ditemukan dalam database.`}
        </p>
        <Link
          to="/seller/orders"
          className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold"
        >
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const orderId = order.id_order || order.id || id;
  const displayCode = order.kode_order || `#${orderId}`;
  const currentStatus = normalizeStatus(order.status_pesanan || order.status);

  const steps = [
    { 
      num: 1, 
      statusKey: ORDER_STATUS.MENUNGGU,
      label: "Pesanan Masuk", 
      desc: order.tanggal_pesan ? new Date(order.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : (order.orderTime || "Tercatat") 
    },
    { 
      num: 2, 
      statusKey: ORDER_STATUS.DIPROSES,
      label: "Sedang Dimasak", 
      desc: "Dapur menyiapkan hidangan" 
    },
    { 
      num: 3, 
      statusKey: ORDER_STATUS.SIAP_DIAMBIL,
      label: "Siap Diambil", 
      desc: "Menunggu di meja pengambilan" 
    },
    { 
      num: 4, 
      statusKey: ORDER_STATUS.SELESAI,
      label: "Selesai", 
      desc: "Makanan telah diserahkan" 
    }
  ];

  let currentStep = 1;
  if (currentStatus === ORDER_STATUS.DIPROSES) currentStep = 2;
  else if (currentStatus === ORDER_STATUS.SIAP_DIAMBIL) currentStep = 3;
  else if (currentStatus === ORDER_STATUS.SELESAI) currentStep = 4;

  const handleAdvanceStatus = async () => {
    let nextStatus = ORDER_STATUS.DIPROSES;
    if (currentStep === 1) nextStatus = ORDER_STATUS.DIPROSES;
    else if (currentStep === 2) nextStatus = ORDER_STATUS.SIAP_DIAMBIL;
    else if (currentStep === 3) nextStatus = ORDER_STATUS.SELESAI;

    setUpdatingStatus(true);
    try {
      await serviceUpdateOrderStatus(orderId, nextStatus);
      showToast(`Status pesanan berhasil diubah ke ${formatOrderStatus(nextStatus)}`, "success");
      setOrder(prev => ({ ...prev, status_pesanan: nextStatus, status: nextStatus }));
      if (fetchOrdersFromDatabase) {
        fetchOrdersFromDatabase();
      }
    } catch (err) {
      console.error("Gagal update status pesanan:", err);
      showToast(err.message || "Gagal memperbarui status pesanan", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUpdatePayment = async () => {
    setUpdatingPayment(true);
    try {
      await serviceUpdatePaymentStatus(orderId, PAYMENT_STATUS.DIBAYAR);
      showToast("Status pembayaran diperbarui ke Lunas", "success");
      setOrder(prev => ({ ...prev, status_pembayaran: PAYMENT_STATUS.DIBAYAR, paymentStatus: 'Lunas' }));
      if (fetchOrdersFromDatabase) {
        fetchOrdersFromDatabase();
      }
    } catch (err) {
      console.error("Gagal update status pembayaran:", err);
      showToast(err.message || "Gagal memperbarui pembayaran", "error");
    } finally {
      setUpdatingPayment(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const customerName = order.users?.nama || order.customerName || "Pelanggan Restoran";
  const customerPhone = order.users?.no_hp || order.customerPhone || "";
  const serviceType = order.jenis_layanan === SERVICE_TYPES.DINE_IN ? SERVICE_TYPES.DINE_IN : SERVICE_TYPES.TAKEAWAY;
  const isDineIn = serviceType === SERVICE_TYPES.DINE_IN;
  const serviceTimeLabel = getServiceTimeLabel(serviceType);
  const pickupTimeDisplay = order.waktu_pengambilan
    ? `${new Date(order.waktu_pengambilan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace(':', '.')} WIB`
    : (order.pickupTime || "Segera");
  const orderTimeDisplay = order.tanggal_pesan
    ? `${new Date(order.tanggal_pesan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })}, ${new Date(order.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace(':', '.')} WIB`
    : (order.orderTime || "");
  
  const isPaid = (order.status_pembayaran === PAYMENT_STATUS.DIBAYAR) || (order.paymentStatus === 'Lunas') || (order.status_pembayaran === 'dibayar');
  const paymentMethodDisplay = order.metode_pembayaran === 'qris' ? 'QRIS' : order.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (order.paymentMethod || 'Tunai di Kasir');
  const totalAmount = Number(order.total_bayar || order.total || 0);

  const items = (order.order_details || order.items || []).map(d => ({
    id: d.id_menu || d.id,
    name: d.nama_menu_snapshot || d.name || d.nama_menu || "Menu Restoran",
    price: Number(d.harga_satuan || d.price || d.harga || 0),
    quantity: Number(d.jumlah || d.quantity || 1),
    subtotal: Number(d.subtotal || (d.harga_satuan || d.price || 0) * (d.jumlah || d.quantity || 1)),
    image: d.menus?.foto ? getMenuImageUrl(d.menus.foto) : (d.image || d.foto || "/assets/images/img_04.png"),
    notes: d.catatan || d.notes || ""
  }));

  return (
    <div className="max-w-[900px] mx-auto flex flex-col gap-6 pb-20">
      {/* Back and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/seller/orders"
            className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-primary font-headline-md">
                Tiket Pesanan {displayCode}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-badge text-xs font-bold ${
                  isDineIn
                    ? 'bg-secondary-fixed text-luxury-black border border-luxury-gold/60'
                    : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
                }`}
              >
                {isDineIn ? <Utensils className="w-3 h-3 text-luxury-gold" /> : <ShoppingBag className="w-3 h-3" />}
                <span>{formatServiceType(serviceType)}</span>
              </span>
              <span className={`px-2.5 py-0.5 rounded-badge text-xs font-bold ${
                currentStatus === ORDER_STATUS.SIAP_DIAMBIL ? 'bg-luxury-gold text-luxury-black' :
                currentStatus === ORDER_STATUS.DIPROSES ? 'bg-luxury-black text-luxury-gold' :
                currentStatus === ORDER_STATUS.MENUNGGU ? 'bg-warning-container text-on-warning-container' :
                'bg-success-container text-on-success-container'
              }`}>
                {formatOrderStatus(currentStatus)}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Dipesan pada {orderTimeDisplay} • {order.counter || BRAND_CONFIG.pickupPoint}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadOrderDetail}
            className="p-2.5 rounded-xl border border-outline-variant/30 text-on-surface hover:bg-surface-container transition-colors"
            title="Segarkan Tiket"
          >
            <RefreshCw className="w-4 h-4 text-primary" />
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-bold text-on-surface hover:bg-surface-container transition-colors shrink-0"
          >
            <Printer className="w-4 h-4 text-primary" />
            <span>Cetak Tiket Dapur</span>
          </button>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface">
          Status Alur Pesanan
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative">
          {steps.map((st) => {
            const isCompleted = currentStep >= st.num;
            const isCurrent = currentStep === st.num;

            return (
              <div key={st.num} className="flex flex-col gap-1.5 relative">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isCurrent
                      ? 'bg-secondary-container text-on-secondary-container ring-4 ring-secondary-fixed'
                      : isCompleted
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : st.num}
                  </div>
                  <span className={`text-xs font-bold ${isCompleted ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                    {st.label}
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant pl-10">
                  {st.desc}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick action button to update status */}
        {currentStep < 4 && (
          <div className="pt-4 border-t border-surface-container flex justify-end">
            <button
              onClick={handleAdvanceStatus}
              disabled={updatingStatus}
              className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold text-xs shadow-md hover:bg-primary transition-all active:scale-95 flex items-center gap-1.5"
            >
              {updatingStatus ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memperbarui Status...</span>
                </>
              ) : currentStep === 1 ? (
                <>
                  <Flame className="w-4 h-4" />
                  <span>Konfirmasi & Mulai Masak</span>
                </>
              ) : currentStep === 2 ? (
                <span>Tandai Makanan Selesai Dimasak & Siap Ambil</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Konfirmasi Makanan Telah Diserahkan (Selesai)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Customer & Location Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        {/* Customer Information Card */}
        <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-primary font-bold">
            <User className="w-4 h-4" />
            <span className="text-sm">Data Pemesan</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Nama Pemesan:</span>
              <span className="font-bold text-on-surface">{customerName}</span>
            </div>
            {customerPhone && (
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Nomor WhatsApp:</span>
                <a
                  href={`https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  <span>{customerPhone}</span>
                </a>
              </div>
            )}
            {order.catatan && (
              <div className="p-2.5 rounded-xl bg-secondary-fixed/30 text-secondary text-[11px] font-medium mt-1">
                Catatan Pesanan: "{order.catatan}"
              </div>
            )}
          </div>
        </div>

        {/* Pickup & Payment Card */}
        <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-secondary font-bold">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Jadwal Pengambilan & Bayar</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant">Jenis Layanan:</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-badge text-[11px] font-bold ${
                  isDineIn
                    ? 'bg-secondary-fixed text-luxury-black border border-luxury-gold/60'
                    : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
                }`}
              >
                {isDineIn ? <Utensils className="w-3 h-3 text-luxury-gold" /> : <ShoppingBag className="w-3 h-3" />}
                <span>{formatServiceType(serviceType)}</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">{serviceTimeLabel}:</span>
              <span className="font-bold text-secondary text-sm">{pickupTimeDisplay}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Lokasi Pengambilan:</span>
              <span className="font-semibold text-on-surface">{order.counter || BRAND_CONFIG.pickupPoint}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Metode Pembayaran:</span>
              <span className="font-bold text-primary">{paymentMethodDisplay}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant">Status Pembayaran:</span>
              <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                isPaid ? 'bg-primary-container text-on-primary' : 'bg-amber-100 text-amber-800'
              }`}>
                {isPaid ? 'Lunas / Dibayar' : 'Belum Bayar'}
              </span>
            </div>

            {!isPaid && (
              <button
                onClick={handleUpdatePayment}
                disabled={updatingPayment}
                className="mt-2 w-full py-2 px-3 rounded-xl bg-primary text-on-primary font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-primary-container transition-colors shadow-sm"
              >
                {updatingPayment ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>Konfirmasi Pembayaran Diterima (Lunas)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Items Breakdown Table */}
      <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4 text-xs">
        <h3 className="text-sm font-bold text-on-surface">
          Rincian Menu yang Dipesan
        </h3>

        <div className="divide-y divide-surface-container">
          {items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover border border-surface-container shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-on-surface">{item.name}</span>
                  {item.notes && (
                    <span className="text-on-surface-variant text-[11px] mt-0.5">Catatan: {item.notes}</span>
                  )}
                  <span className="text-on-surface-variant text-[11px]">
                    Rp {item.price.toLocaleString('id-ID')} x {item.quantity} porsi
                  </span>
                </div>
              </div>

              <span className="font-bold text-sm text-on-surface shrink-0">
                Rp {(item.price * item.quantity).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-surface-container flex flex-col gap-1.5 text-xs text-on-surface-variant max-w-xs ml-auto w-full">
          <div className="flex justify-between text-sm font-bold text-on-surface pt-1">
            <span>Total Bayar:</span>
            <span className="text-base text-secondary font-extrabold">
              Rp {totalAmount.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
