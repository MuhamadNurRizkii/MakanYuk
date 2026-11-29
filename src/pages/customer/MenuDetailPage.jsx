import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  Store, 
  Plus, 
  Minus, 
  ShoppingCart, 
  Check, 
  Share2, 
  Heart,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

const MenuDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menus, addToCart } = useApp();

  const menu = menus.find(m => m.id === Number(id)) || menus[0];

  const [selectedImage, setSelectedImage] = useState(menu.image);
  const [quantity, setQuantity] = useState(1);
  const [selectedSpiciness, setSelectedSpiciness] = useState("Level 2 (Pedas Nampol)");
  const [spicinessExtra, setSpicinessExtra] = useState(0);
  const [selectedRice, setSelectedRice] = useState("Nasi Putih Pulen");
  const [riceExtra, setRiceExtra] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [notes, setNotes] = useState("");

  const toggleAddon = (addon) => {
    if (selectedAddons.some(a => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter(a => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const addonsExtra = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = menu.price + spicinessExtra + riceExtra + addonsExtra;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    const customOptions = [
      selectedSpiciness,
      selectedRice,
      ...selectedAddons.map(a => a.label)
    ].filter(Boolean).join(", ");

    addToCart(menu, quantity, { extraPrice: spicinessExtra + riceExtra + addonsExtra }, customOptions);
  };

  const relatedMenus = menus.filter(m => m.id !== menu.id).slice(0, 4);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/menu" className="hover:text-primary transition-colors">Katalog Menu</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-on-surface font-semibold truncate">{menu.name}</span>
      </nav>

      {/* Main Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-surface-container shadow-sm border border-surface-container">
            <img
              src={selectedImage || menu.image}
              alt={menu.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {menu.badge && (
              <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-bold shadow-sm">
                {menu.badge}
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {menu.gallery && menu.gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
              {menu.gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    (selectedImage || menu.image) === img ? 'border-primary ring-2 ring-primary/20 scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Options */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Seller & Rating Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-xs font-semibold text-primary">
              <Store className="w-3.5 h-3.5 text-secondary" />
              <span>{menu.seller || "Warung Bu Siti"} • {menu.counter || "Loket Lt. 1"}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
              <Star className="w-4 h-4 fill-secondary text-secondary" />
              <span>{menu.rating || 4.9}</span>
              <span className="text-on-surface-variant font-normal">({menu.reviewsCount || 142} ulasan)</span>
            </div>
          </div>

          {/* Title & Price */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface font-headline-md">
              {menu.name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-secondary">
                Rp {unitPrice.toLocaleString('id-ID')}
              </span>
              <div className="flex items-center gap-1 text-xs text-on-surface-variant font-medium bg-surface-container px-2.5 py-1 rounded-md">
                <Clock className="w-3.5 h-3.5" />
                <span>Estimasi {menu.prepTime || "10-15 mnt"}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {menu.description}
          </p>

          <hr className="border-surface-container" />

          {/* Options: Level Pedas */}
          {menu.options?.spiciness && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                Tingkat Kepedasan
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                {menu.options.spiciness.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedSpiciness(opt.label);
                      setSpicinessExtra(opt.price || 0);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                      selectedSpiciness === opt.label
                        ? 'border-primary bg-primary-fixed/20 text-primary font-bold shadow-sm'
                        : 'border-outline-variant/30 bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selectedSpiciness === opt.label && <Check className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Options: Pilihan Nasi */}
          {menu.options?.rice && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                Pilihan Nasi
              </label>
              <div className="grid grid-cols-2 gap-2">
                {menu.options.rice.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedRice(opt.label);
                      setRiceExtra(opt.price || 0);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                      selectedRice === opt.label
                        ? 'border-primary bg-primary-fixed/20 text-primary font-bold shadow-sm'
                        : 'border-outline-variant/30 bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selectedRice === opt.label && <Check className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Options: Tambahan / Addons */}
          {menu.options?.addons && menu.options.addons.length > 0 && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                Tambahan / Topping (Opsional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {menu.options.addons.map((opt) => {
                  const isChecked = selectedAddons.some(a => a.id === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleAddon(opt)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                        isChecked
                          ? 'border-primary bg-primary-fixed/20 text-primary font-bold shadow-sm'
                          : 'border-outline-variant/30 bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${isChecked ? 'bg-primary border-primary text-on-primary' : 'border-outline'}`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Catatan untuk dapur */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
              Catatan Pesanan
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Sambal dipisah, jangan pakai bawang goreng..."
              className="px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>

          <hr className="border-surface-container" />

          {/* Action Row: Quantity & Add to Cart Button */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-4 px-4 py-2.5 rounded-2xl bg-surface-container border border-surface-container-high">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high flex items-center justify-center font-bold disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-base w-8 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high flex items-center justify-center font-bold"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleAddToCart}
              className="flex-1 w-full flex items-center justify-between px-6 py-3.5 rounded-2xl bg-primary-container text-on-primary font-bold hover:bg-primary transition-all shadow-md active:scale-95"
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                <span>Tambah ke Keranjang</span>
              </div>
              <span>Rp {totalPrice.toLocaleString('id-ID')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Menu Pelengkap Favorit */}
      <div className="mt-16 pt-10 border-t border-surface-container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-primary font-headline-sm">
              Menu Pelengkap Favorit
            </h2>
            <p className="text-xs text-on-surface-variant">
              Cocok dinikmati bersama hidangan pilihanmu
            </p>
          </div>
          <Link to="/menu" className="text-xs font-semibold text-primary hover:underline">
            Lihat Menu Lainnya →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedMenus.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all group"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
                <Link to={`/menu/${item.id}`}>
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </Link>
              </div>
              <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
                <Link to={`/menu/${item.id}`}>
                  <h3 className="text-xs font-bold text-on-surface line-clamp-1 hover:text-primary">
                    {item.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-bold text-secondary">
                    Rp {item.price.toLocaleString('id-ID')}
                  </span>
                  <button
                    onClick={() => addToCart(item, 1)}
                    className="p-1.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MenuDetailPage;
