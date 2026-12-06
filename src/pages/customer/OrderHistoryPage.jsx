import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { getCustomerOrders, formatOrderStatus, formatPaymentStatus } from '../../services/orderService';
import { SERVICE_TYPES, formatServiceType, getServiceTimeLabel } from '../../services/checkoutService';
import { getMenuImageUrl } from '../../services/menuService';
import { getMyReviews, createReview } from '../../services/reviewService';
import StarRating from '../../components/StarRating';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  Clock, 
  CheckCircle2, 
  Store, 
  QrCode, 
  RotateCcw, 
  ShoppingBag, 
  X,
  AlertCircle,
  RefreshCw,
  LogIn,
  Star,
  Utensils
} from 'lucide-react';

const formatJakartaDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
};

const formatJakartaTime = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const timeStr = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  });
  return `${timeStr.replace(':', '.')} WIB`;
};

const formatJakartaDateTime = (value) => {
  const datePart = formatJakartaDate(value);
  const timePart = formatJakartaTime(value);
  if (!datePart) return '';
  return timePart ? `${datePart}, ${timePart}` : datePart;
};

const normalizeServiceType = (jenisLayanan) => {
  return jenisLayanan === SERVICE_TYPES.DINE_IN
    ? SERVICE_TYPES.DINE_IN
    : SERVICE_TYPES.TAKEAWAY;
};

const OrderHistoryPage = () => {
  const location = useLocation();
  const { addToCart, showToast } = useApp();
  const { session, profile, loading: authLoading } = useAuth();
  const userId = session?.user?.id;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Semua");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [selectedTicketOrder, setSelectedTicketOrder] = useState(null);

  // Rating & Ulasan (fitur baru)
  const [reviewedKeys, setReviewedKeys] = useState(new Set());
  const [reviewTarget, setReviewTarget] = useState(null); // { order, item }
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const reviewKey = (idOrder, idMenu) => `${idOrder}_${idMenu}`;

  const loadMyReviews = useCallback(async () => {
    if (!userId) return;
    try {
      const myReviews = await getMyReviews();
      setReviewedKeys(new Set(myReviews.map(r => reviewKey(r.id_order, r.id_menu))));
    } catch (err) {
      console.warn("Gagal memuat status ulasan:", err);
    }
  }, [userId]);

  const tabs = [
    { id: "Semua", label: "Semua Pesanan" },
    { id: "Diproses", label: "Diproses / Siap Ambil" },
    { id: "Selesai", label: "Selesai" }
  ];

  // Fetch riwayat pesanan milik pelanggan yang sedang login dari Supabase
  const fetchMyOrders = useCallback(async () => {
    if (!userId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getCustomerOrders();

      const mapped = (data || []).map(o => {
        const details = Array.isArray(o.order_details) ? o.order_details : [];
        const items = details.map(d => {
          const foto = d.menus?.foto || d.foto;
          return {
            id: d.id_menu,
            menuId: d.id_menu,
            name: d.nama_menu_snapshot || "Menu",
            nama_menu: d.nama_menu_snapshot || "Menu",
            price: Number(d.harga_satuan || 0),
            harga: Number(d.harga_satuan || 0),
            quantity: Number(d.jumlah || 1),
            image: foto ? getMenuImageUrl(foto) : "/assets/images/img_04.png",
            notes: d.catatan || ""
          };
        });

        const normalizedServiceType = normalizeServiceType(o.jenis_layanan);

        return {
          id: o.kode_order || String(o.id_order),
          kode_order: o.kode_order,
          id_order: o.id_order,
          jenis_layanan: normalizedServiceType,
          customerName: profile?.nama || session?.user?.user_metadata?.nama || "Pelanggan",
          customerPhone: profile?.no_hp || session?.user?.user_metadata?.no_hp || "",
          pickupTime: o.waktu_pengambilan 
            ? formatJakartaDateTime(o.waktu_pengambilan)
            : "Segera",
          pickupClock: o.waktu_pengambilan
            ? formatJakartaTime(o.waktu_pengambilan)
            : "Segera",
          waktu_pengambilan: o.waktu_pengambilan,
          orderTime: o.tanggal_pesan 
            ? formatJakartaDateTime(o.tanggal_pesan)
            : "",
          tanggal_pesan: o.tanggal_pesan,
          status: o.status_pesanan,
          status_pesanan: o.status_pesanan,
          status_pembayaran: o.status_pembayaran,
          paymentStatus: o.status_pembayaran,
          paymentMethod: o.metode_pembayaran === 'qris' ? 'QRIS' : o.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (o.metode_pembayaran || 'Tunai di Kasir'),
          metode_pembayaran: o.metode_pembayaran,
          counter: BRAND_CONFIG.pickupPoint,
          notes: o.catatan || "",
          total: Number(o.total_bayar || 0),
          total_bayar: Number(o.total_bayar || 0),
          items: items
        };
      });

      setOrders(mapped);

      if (location.state?.newOrderId) {
        const found = mapped.find(ord => 
          ord.kode_order === location.state.newOrderId || 
          String(ord.id_order) === String(location.state.newOrderId)
        );
        if (found) {
          setSelectedTicketOrder(found);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil riwayat pesanan pelanggan:", err);
      setError(err.message || "Gagal memuat riwayat pesanan.");
    } finally {
      setLoading(false);
    }
  }, [userId, profile, session, location.state]);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  useEffect(() => {
    loadMyReviews();
  }, [loadMyReviews]);

  const openReviewModal = (order, item) => {
    setReviewTarget({ order, item });
    setReviewRating(0);
    setReviewComment("");
  };

  const closeReviewModal = () => {
    if (reviewSubmitting) return;
    setReviewTarget(null);
  };

  const handleSubmitReview = async () => {
    if (!reviewTarget || reviewRating < 1) return;

    setReviewSubmitting(true);
    try {
      await createReview({
        idMenu: reviewTarget.item.menuId || reviewTarget.item.id,
        idOrder: reviewTarget.order.id_order,
        rating: reviewRating,
        komentar: reviewComment,
      });

      setReviewedKeys(prev => new Set(prev).add(
        reviewKey(reviewTarget.order.id_order, reviewTarget.item.menuId || reviewTarget.item.id)
      ));
      showToast?.("Terima kasih atas ulasanmu!", "success");
      setReviewTarget(null);
    } catch (err) {
      showToast?.(err.message || "Gagal mengirim ulasan.", "error");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const s = String(order.status || order.status_pesanan || '').toLowerCase();
    const matchesStatus =
      activeTab === "Diproses"
        ? s === "menunggu" || s === "diproses" || s === "sedang dimasak" || s === "siap_diambil" || s === "siap diambil"
        : activeTab === "Selesai"
        ? s === "selesai"
        : true;

    const matchesService =
      serviceFilter === "all"
        ? true
        : normalizeServiceType(order.jenis_layanan) === serviceFilter;

    return matchesStatus && matchesService;
  });

  const handleReorder = async (order) => {
    const items = order.items || [];
    if (items.length === 0) {
      showToast("Tidak ada item menu pada pesanan ini.", "error");
      return;
    }

    for (const item of items) {
      await addToCart({
        id: item.id || item.menuId,
        id_menu: item.id || item.menuId,
        nama_menu: item.name,
        harga: item.price,
        foto: item.image
      }, item.quantity, item.notes || "");
    }
  };

  if (!authLoading && !userId) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <div className="w-14 h-14 rounded-card bg-luxury-black text-luxury-gold flex items-center justify-center mx-auto mb-4">
          <LogIn className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-luxury-black">Masuk untuk Melihat Riwayat</h2>
        <p className="text-sm text-luxury-gray-dark mt-2 max-w-sm mx-auto">
          Anda harus masuk terlebih dahulu untuk melihat daftar pesanan dan tiket pengambilan {BRAND_CONFIG.name}.
        </p>
        <Link
          to="/login"
          state={{ from: '/orders' }}
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors"
        >
          <LogIn className="w-4 h-4" />
          <span>Masuk ke Akun</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 pb-24">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
            Aktivitas Pesanan
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight">
            Riwayat Pesanan
          </h1>
          <p className="text-sm text-luxury-gray-dark">
            Pantau status pesanan Anda secara real-time dan tunjukkan tiket saat pengambilan.
          </p>
        </div>

        <button
          onClick={fetchMyOrders}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-white border border-outline-variant text-xs font-semibold text-luxury-black hover:border-luxury-gold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-luxury-gold ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Filter Tabs: Status & Jenis Layanan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-btn text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
                  : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: "all", label: "Semua Layanan" },
            { id: SERVICE_TYPES.DINE_IN, label: "Dine-In" },
            { id: SERVICE_TYPES.TAKEAWAY, label: "Takeaway" },
          ].map((svc) => (
            <button
              key={svc.id}
              onClick={() => setServiceFilter(svc.id)}
              className={`px-3.5 py-2 rounded-btn text-xs font-semibold whitespace-nowrap transition-all ${
                serviceFilter === svc.id
                  ? 'bg-luxury-gold text-luxury-black border border-luxury-gold'
                  : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
              }`}
            >
              {svc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 mb-6 rounded-card bg-error-container text-on-error-container text-xs flex items-center justify-between gap-3 border border-error/25">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchMyOrders}
            className="px-3 py-1.5 rounded-btn bg-white text-luxury-black font-semibold text-[11px] border border-outline-variant hover:border-luxury-gold shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-card bg-white border border-outline-variant shadow-card animate-pulse flex flex-col gap-4">
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/60">
                <div className="h-5 bg-surface-container-high rounded-sm w-32"></div>
                <div className="h-6 bg-surface-container-high rounded-sm w-24"></div>
              </div>
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-surface-container-high rounded-btn"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-container-high rounded-sm w-1/3"></div>
                  <div className="h-3 bg-surface-container-high rounded-sm w-1/4"></div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-outline-variant/60">
                <div className="h-4 bg-surface-container-high rounded-sm w-28"></div>
                <div className="h-8 bg-surface-container-high rounded-btn w-32"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-card bg-white border border-outline-variant shadow-card">
          <ShoppingBag className="w-10 h-10 text-luxury-gray mx-auto mb-3" />
          <h3 className="text-base font-bold text-luxury-black">Belum ada pesanan pada tab ini</h3>
          <p className="text-xs text-luxury-gray-dark mt-1">
            Pesanan makanan dan minuman yang Anda buat akan muncul di sini.
          </p>
          <Link
            to="/menu"
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors"
          >
            <span>Pesan Hidangan Sekarang</span>
          </Link>
        </div>
      ) : (
        /* Orders List */
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => {
            const s = String(order.status || order.status_pesanan || '').toLowerCase();
            const isReady = s === "siap_diambil" || s === "siap diambil";
            const isCooking = s === "diproses" || s === "sedang dimasak";
            const isDone = s === "selesai";
            const isPaid = String(order.status_pembayaran || '').toLowerCase() === 'dibayar';
            const serviceType = normalizeServiceType(order.jenis_layanan);
            const isDineIn = serviceType === SERVICE_TYPES.DINE_IN;
            const timeLabel = isDineIn ? "Estimasi Kedatangan" : "Waktu Pengambilan";

            return (
              <div
                key={order.id || order.kode_order}
                className="p-5 rounded-card bg-white border border-outline-variant shadow-card hover:border-luxury-gold/60 transition-all flex flex-col gap-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/60">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-base text-luxury-black tracking-tight">
                      #{order.id || order.kode_order}
                    </span>
                    {/* Service Type Badge */}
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
                    <span className="text-xs text-luxury-gray-dark">
                      • {order.orderTime || formatJakartaDateTime(order.tanggal_pesan)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1 text-xs text-luxury-gray-dark font-medium">
                      <Store className="w-3.5 h-3.5 text-luxury-gold" />
                      {order.counter || BRAND_CONFIG.pickupPoint}
                    </span>

                    {/* Payment Status Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-badge text-[11px] font-semibold ${
                        isPaid
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {formatPaymentStatus(order.status_pembayaran)}
                    </span>

                    {/* Order Status Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-badge text-[11px] font-bold flex items-center gap-1.5 ${
                        isReady
                          ? 'bg-luxury-gold text-luxury-black'
                          : isCooking
                          ? 'bg-luxury-black text-luxury-gold'
                          : isDone
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
                      }`}
                    >
                      {isReady && <span className="w-1.5 h-1.5 rounded-full bg-luxury-black"></span>}
                      {isCooking && <Clock className="w-3 h-3" />}
                      {isDone && <CheckCircle2 className="w-3 h-3" />}
                      <span>{formatOrderStatus(order.status_pesanan || order.status)}</span>
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="flex flex-col gap-3">
                  {(order.items || []).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image || "/assets/images/img_04.png"}
                          alt={item.name || item.nama_menu}
                          className="w-12 h-12 rounded-btn object-cover shrink-0 border border-outline-variant"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-luxury-black truncate">{item.name || item.nama_menu}</span>
                          <span className="text-luxury-gray-dark line-clamp-1">
                            {item.quantity}x @ Rp {Number(item.price || item.harga || 0).toLocaleString('id-ID')}
                            {item.notes ? ` • ${item.notes}` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-sm text-luxury-black">
                          Rp {((item.price || item.harga || 0) * item.quantity).toLocaleString('id-ID')}
                        </span>

                        {isDone && (
                          reviewedKeys.has(reviewKey(order.id_order, item.menuId || item.id)) ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-badge bg-success-container text-on-success-container text-[10px] font-semibold">
                              <Star className="w-3 h-3 fill-current" />
                              Diulas
                            </span>
                          ) : (
                            <button
                              onClick={() => openReviewModal(order, item)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-badge border border-luxury-gold text-luxury-black text-[10px] font-semibold hover:bg-luxury-gold hover:text-luxury-black transition-colors"
                            >
                              <Star className="w-3 h-3" />
                              Beri Ulasan
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant/60 text-xs">
                  <div className="flex items-center gap-2 text-luxury-gray-dark">
                    <Clock className="w-4 h-4 text-luxury-gold" />
                    <span>{timeLabel}: <strong className="text-luxury-black">{order.pickupTime || formatJakartaDateTime(order.waktu_pengambilan)}</strong></span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex flex-col text-right mr-1">
                      <span className="text-[10px] text-luxury-gray uppercase tracking-wider">Total</span>
                      <span className="text-base font-bold text-luxury-gold">
                        Rp {Number(order.total || order.total_bayar || 0).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedTicketOrder(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-luxury-black text-white font-semibold text-xs hover:bg-primary-hover transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5 text-luxury-gold" />
                      <span>Detail & Kode</span>
                    </button>

                    <button
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-luxury-gray-light border border-outline-variant text-luxury-black hover:border-luxury-gold font-semibold text-xs transition-colors"
                      title="Pesan menu ini lagi"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Pesan Lagi</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail & Ticket Modal */}
      {selectedTicketOrder && (() => {
        const modalServiceType = normalizeServiceType(selectedTicketOrder.jenis_layanan);
        const modalIsDineIn = modalServiceType === SERVICE_TYPES.DINE_IN;
        const modalTimeLabel = getServiceTimeLabel(modalServiceType);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-luxury-black/70 backdrop-blur-sm" onClick={() => setSelectedTicketOrder(null)}></div>
            <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-card bg-white p-6 shadow-elevated border border-outline-variant flex flex-col gap-4 z-10">
              <button
                onClick={() => setSelectedTicketOrder(null)}
                className="absolute right-4 top-4 p-1.5 rounded-btn text-luxury-gray hover:text-luxury-black hover:bg-luxury-gray-light"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="flex flex-col items-center text-center gap-1.5 pt-1">
                <span className="text-[11px] uppercase font-bold text-luxury-gold tracking-[0.16em]">
                  Detail & Tiket Pesanan
                </span>
                <h3 className="text-2xl font-bold text-luxury-black tracking-tight">
                  #{selectedTicketOrder.id || selectedTicketOrder.kode_order}
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-badge text-[11px] font-bold ${
                      modalIsDineIn
                        ? 'bg-secondary-fixed text-luxury-black border border-luxury-gold/60'
                        : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
                    }`}
                  >
                    {modalIsDineIn ? <Utensils className="w-3 h-3 text-luxury-gold" /> : <ShoppingBag className="w-3 h-3" />}
                    <span>{formatServiceType(modalServiceType)}</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-badge bg-luxury-black text-luxury-gold text-[11px] font-bold">
                    {formatOrderStatus(selectedTicketOrder.status_pesanan || selectedTicketOrder.status)}
                  </span>
                </div>
              </div>

              {/* QR Card */}
              <div className="w-full p-4 rounded-btn bg-luxury-gray-light border border-outline-variant flex flex-col items-center gap-2">
                <div className="w-28 h-28 bg-white p-2 rounded-btn border border-outline-variant flex items-center justify-center">
                  <QrCode className="w-20 h-20 text-luxury-black" />
                </div>
                <span className="text-[11px] font-semibold text-luxury-black text-center">
                  {selectedTicketOrder.counter || BRAND_CONFIG.pickupPoint}
                </span>
              </div>

              {/* Informasi Layanan & Pelanggan */}
              <div className="w-full text-left text-xs text-luxury-gray-dark flex flex-col gap-2 bg-luxury-gray-light border border-outline-variant p-3.5 rounded-btn">
                <div className="flex justify-between gap-2">
                  <span>Jenis Layanan:</span>
                  <span className="font-bold text-luxury-black">{formatServiceType(modalServiceType)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{modalTimeLabel}:</span>
                  <span className="font-bold text-luxury-black text-right">
                    {selectedTicketOrder.pickupClock || formatJakartaTime(selectedTicketOrder.waktu_pengambilan)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Tanggal Pesan:</span>
                  <span className="font-semibold text-luxury-black text-right">{selectedTicketOrder.orderTime}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Pemesan:</span>
                  <span className="font-semibold text-luxury-black text-right">
                    {selectedTicketOrder.customerName}
                    {selectedTicketOrder.customerPhone ? ` (${selectedTicketOrder.customerPhone})` : ''}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Metode & Status Bayar:</span>
                  <span className="font-semibold text-luxury-black text-right">
                    {selectedTicketOrder.paymentMethod || selectedTicketOrder.metode_pembayaran} • {formatPaymentStatus(selectedTicketOrder.status_pembayaran)}
                  </span>
                </div>
                {selectedTicketOrder.notes && (
                  <div className="flex flex-col gap-0.5 border-t border-outline-variant pt-2">
                    <span className="text-[11px] text-luxury-gray">Catatan Pesanan:</span>
                    <span className="font-medium text-luxury-black">"{selectedTicketOrder.notes}"</span>
                  </div>
                )}
              </div>

              {/* Daftar Menu */}
              <div className="w-full text-left text-xs flex flex-col gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-luxury-black">
                  Rincian Hidangan
                </span>
                <div className="flex flex-col divide-y divide-outline-variant/60 border border-outline-variant rounded-btn px-3 bg-white">
                  {(selectedTicketOrder.items || []).map((item, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between gap-3">
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-luxury-black truncate">{item.name}</span>
                        <span className="text-[11px] text-luxury-gray-dark">
                          {item.quantity}x @ Rp {Number(item.price || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <span className="font-bold text-luxury-black shrink-0">
                        Rp {Number((item.price || 0) * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-outline-variant">
                  <span className="font-bold text-luxury-black">Total Pembayaran</span>
                  <span className="font-bold text-luxury-gold text-base">
                    Rp {Number(selectedTicketOrder.total || selectedTicketOrder.total_bayar || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedTicketOrder(null)}
                className="w-full py-2.5 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        );
      })()}

      {/* Modal Beri Ulasan (fitur baru) */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-luxury-black/70 backdrop-blur-sm" onClick={closeReviewModal}></div>
          <div className="relative w-full max-w-sm rounded-card bg-white p-6 shadow-elevated border border-outline-variant flex flex-col gap-4 z-10">
            <button
              onClick={closeReviewModal}
              className="absolute right-4 top-4 p-1.5 rounded-btn text-luxury-gray hover:text-luxury-black hover:bg-luxury-gray-light"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pr-6">
              <img
                src={reviewTarget.item.image || "/assets/images/img_04.png"}
                alt={reviewTarget.item.name}
                className="w-14 h-14 rounded-btn object-cover border border-outline-variant"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] uppercase font-bold text-luxury-gold tracking-wider">
                  Beri Ulasan
                </span>
                <span className="text-sm font-bold text-luxury-black truncate">
                  {reviewTarget.item.name}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 py-2">
              <span className="text-xs text-luxury-gray-dark">Bagaimana rasanya?</span>
              <StarRating
                rating={reviewRating}
                size={32}
                interactive
                onChange={setReviewRating}
              />
            </div>

            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Ceritakan pengalamanmu (opsional)..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-btn border border-outline-variant text-sm text-luxury-black placeholder:text-luxury-gray focus:outline-none focus:border-luxury-gold resize-none"
            />

            <button
              onClick={handleSubmitReview}
              disabled={reviewRating < 1 || reviewSubmitting}
              className="w-full py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {reviewSubmitting ? "Mengirim..." : "Kirim Ulasan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
