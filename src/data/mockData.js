export const INITIAL_MENUS = [
  {
    id: 1,
    name: "Nasi Ayam Geprek Sambal Bawang",
    category: "Nasi & Lauk",
    price: 15000,
    prepTime: "10-15 mnt",
    rating: 4.9,
    reviewsCount: 142,
    image: "/assets/images/img_04.png",
    gallery: [
      "/assets/images/img_30.png",
      "/assets/images/img_31.png",
      "/assets/images/img_32.png",
      "/assets/images/img_33.png",
      "/assets/images/img_34.png"
    ],
    badge: "Favorit Mahasiswa",
    badgeType: "popular",
    description: "Ayam krispi renyah digeprek dengan cabai rawit pedas mantap plus nasi pulen hangat dan lalapan mentimun segar.",
    available: true,
    stock: 45,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {
      spiciness: [
        { label: "Level 0 (Tidak Pedas)", price: 0 },
        { label: "Level 1 (Pedas Sedang)", price: 0 },
        { label: "Level 2 (Pedas Nampol)", price: 0, default: true },
        { label: "Level 3 (Pedas Mampus +3k)", price: 3000 }
      ],
      rice: [
        { label: "Nasi Putih Pulen", price: 0, default: true },
        { label: "Nasi Uduk Gurih (+2k)", price: 2000 }
      ],
      addons: [
        { id: "egg", label: "Telur Dadar Crispy (+4k)", price: 4000 },
        { id: "cheese", label: "Topping Keju Mozzarella (+5k)", price: 5000 },
        { id: "sambal", label: "Ekstra Sambal Korek (+2k)", price: 2000 },
        { id: "tempe", label: "Tahu & Tempe Goreng (+3k)", price: 3000 }
      ]
    }
  },
  {
    id: 2,
    name: "Nasi Goreng Spesial Telur Ceplok",
    category: "Nasi & Lauk",
    price: 14000,
    prepTime: "10 mnt",
    rating: 4.8,
    reviewsCount: 98,
    image: "/assets/images/img_05.png",
    gallery: [
      "/assets/images/img_05.png",
      "/assets/images/img_13.png"
    ],
    badge: "Chef Recommended",
    badgeType: "recommended",
    description: "Nasi goreng aroma smokey racikan bumbu khas kantin dengan topping telur ceplok setengah matang dan kerupuk gurih.",
    available: true,
    stock: 35,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {
      spiciness: [
        { label: "Tidak Pedas", price: 0 },
        { label: "Sedang", price: 0, default: true },
        { label: "Pedas", price: 0 }
      ],
      addons: [
        { id: "egg_extra", label: "Ekstra Telur Ceplok (+4k)", price: 4000 },
        { id: "sosis", label: "Topping Sosis & Bakso (+3k)", price: 3000 }
      ]
    }
  },
  {
    id: 3,
    name: "Ayam Bakar Madu Pedas Manis",
    category: "Nasi & Lauk",
    price: 18000,
    prepTime: "15 mnt",
    rating: 4.9,
    reviewsCount: 110,
    image: "/assets/images/img_06.png",
    gallery: [
      "/assets/images/img_06.png",
      "/assets/images/img_14.png"
    ],
    badge: "Best Seller",
    badgeType: "popular",
    description: "Daging ayam empuk berbumbu madu karamel dengan aroma bakar harum plus nasi gurih hangat dan sambal terasi lezat.",
    available: true,
    stock: 20,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {
      addons: [
        { id: "tahu_tempe", label: "Tahu & Tempe Bacem (+3k)", price: 3000 },
        { id: "sambal_extra", label: "Ekstra Sambal (+2k)", price: 2000 }
      ]
    }
  },
  {
    id: 4,
    name: "Mie Nyemek Telur Pedas Lv 2",
    category: "Mie & Pasta",
    price: 12000,
    prepTime: "8-10 mnt",
    rating: 4.8,
    reviewsCount: 87,
    image: "/assets/images/img_07.png",
    gallery: [
      "/assets/images/img_07.png",
      "/assets/images/img_15.png"
    ],
    badge: "Pedas Gurih",
    badgeType: "spicy",
    description: "Kuah kental kaya rempah dengan telur orak-arik dan cabai rawit pedas nampol pengusir kantuk kuliah berjam-jam.",
    available: true,
    stock: 30,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {
      spiciness: [
        { label: "Level 1 (Sedang)", price: 0 },
        { label: "Level 2 (Pedas Nampol)", price: 0, default: true },
        { label: "Level 3 (Ekstra Pedas)", price: 1000 }
      ],
      addons: [
        { id: "meatball", label: "Bakso Sapi (3 pcs) (+4k)", price: 4000 },
        { id: "cheese", label: "Keju Parut (+3k)", price: 3000 }
      ]
    }
  },
  {
    id: 5,
    name: "Nasi Telur Dadar Sambal Matah",
    category: "Nasi & Lauk",
    price: 10000,
    prepTime: "5-7 mnt",
    rating: 4.7,
    reviewsCount: 76,
    image: "/assets/images/img_08.png",
    gallery: [
      "/assets/images/img_08.png",
      "/assets/images/img_18.png"
    ],
    badge: "Super Hemat",
    badgeType: "budget",
    description: "Telur dadar tebal garing barendo berpadu sambal matah harum segar dan nasi putih hangat. Pilihan tepat tanggal tua!",
    available: true,
    stock: 50,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 6,
    name: "Tahu & Tempe Mendoan (4 pcs)",
    category: "Camilan",
    price: 8000,
    prepTime: "5 mnt",
    rating: 4.8,
    reviewsCount: 65,
    image: "/assets/images/img_09.png",
    gallery: [
      "/assets/images/img_09.png",
      "/assets/images/img_22.png"
    ],
    badge: "Camilan Favorit",
    badgeType: "budget",
    description: "Gorengan gurih hangat dengan cocolan sambal kecap pedas manis, pas untuk sharing saat kerja kelompok atau diskusi tugas.",
    available: true,
    stock: 40,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 7,
    name: "Es Teh Kampus Jumbo Segar",
    category: "Minuman",
    price: 4000,
    prepTime: "2 mnt",
    rating: 4.9,
    reviewsCount: 215,
    image: "/assets/images/img_10.png",
    gallery: [
      "/assets/images/img_10.png",
      "/assets/images/img_25.png"
    ],
    badge: "Penyegar Kuliah",
    badgeType: "budget",
    description: "Teh melati seduh wangi dengan manis pas porsi jumbo dingin maksimal melepas dahaga seusai kuliah siang.",
    available: true,
    stock: 100,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {
      sweetness: [
        { label: "Normal Manis", price: 0, default: true },
        { label: "Less Sugar", price: 0 },
        { label: "Tawar (Tanpa Gula)", price: 0 }
      ]
    }
  },
  {
    id: 8,
    name: "Kopi Susu Gula Aren Dingin",
    category: "Minuman",
    price: 8000,
    prepTime: "3 mnt",
    rating: 4.8,
    reviewsCount: 92,
    image: "/assets/images/img_11.png",
    gallery: [
      "/assets/images/img_11.png",
      "/assets/images/img_26.png"
    ],
    badge: "Kopi Mahasiswa",
    badgeType: "budget",
    description: "Espresso robusta mantap dengan susu segar kental manis dan lelehan gula aren murni. Booster fokus kuliah dan skripsi.",
    available: true,
    stock: 60,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 9,
    name: "Chicken Katsu Saus Teriyaki",
    category: "Nasi & Lauk",
    price: 16000,
    prepTime: "12 mnt",
    rating: 4.8,
    reviewsCount: 54,
    image: "/assets/images/img_16.png",
    gallery: ["/assets/images/img_16.png"],
    badge: "Populer",
    badgeType: "popular",
    description: "Fillet ayam berbalut tepung roti krispi dengan siraman saus teriyaki gurih manis dan salad kol segar.",
    available: true,
    stock: 25,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 10,
    name: "Ayam Geprek Sambal Matah",
    category: "Nasi & Lauk",
    price: 16000,
    prepTime: "10-12 mnt",
    rating: 4.9,
    reviewsCount: 78,
    image: "/assets/images/img_17.png",
    gallery: ["/assets/images/img_17.png"],
    badge: "Favorit",
    badgeType: "spicy",
    description: "Ayam krispi digeprek dengan rajangan bawang merah, serai wangi, dan irisan cabai rawit minyak kelapa panas.",
    available: true,
    stock: 30,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 11,
    name: "Cumi Asin Cabe Ijo Kenyang",
    category: "Nasi & Lauk",
    price: 17000,
    prepTime: "10 mnt",
    rating: 4.7,
    reviewsCount: 43,
    image: "/assets/images/img_19.png",
    gallery: ["/assets/images/img_19.png"],
    badge: "Pedas Gurih",
    badgeType: "spicy",
    description: "Tumisan cumi asin empuk tidak alot dengan paduan cabai hijau melimpah dan tomat hijau segar.",
    available: true,
    stock: 18,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 12,
    name: "Mie Goreng Spesial Sosis Telur",
    category: "Mie & Pasta",
    price: 13000,
    prepTime: "8-10 mnt",
    rating: 4.7,
    reviewsCount: 61,
    image: "/assets/images/img_20.png",
    gallery: ["/assets/images/img_20.png"],
    badge: "Favorit Nugas",
    badgeType: "popular",
    description: "Mie goreng tekstur kenyal dengan potongan sosis sapi, sayuran sawi hijau, dan orak arik telur bumbu pedas manis.",
    available: true,
    stock: 35,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 13,
    name: "Dimsum Mentai Mozzarella (4 pcs)",
    category: "Camilan",
    price: 15000,
    prepTime: "7 mnt",
    rating: 4.8,
    reviewsCount: 89,
    image: "/assets/images/img_21.png",
    gallery: ["/assets/images/img_21.png"],
    badge: "Trending",
    badgeType: "popular",
    description: "Dimsum ayam lembut dengan saus mentai gurih creamy yang ditorch wangi dan topping keju lumer.",
    available: true,
    stock: 25,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 14,
    name: "Pisang Goreng Keju Cokelat",
    category: "Camilan",
    price: 9000,
    prepTime: "5 mnt",
    rating: 4.9,
    reviewsCount: 52,
    image: "/assets/images/img_23.png",
    gallery: ["/assets/images/img_23.png"],
    badge: "Manis Gurih",
    badgeType: "budget",
    description: "Pisang kepok manis digoreng krispi dibalut parutan keju cheddar melimpah dan kental manis cokelat.",
    available: true,
    stock: 30,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 15,
    name: "Kentang Goreng Mayo Keju",
    category: "Camilan",
    price: 9000,
    prepTime: "5 mnt",
    rating: 4.6,
    reviewsCount: 38,
    image: "/assets/images/img_24.png",
    gallery: ["/assets/images/img_24.png"],
    badge: "Snack Nugas",
    badgeType: "budget",
    description: "French fries kentang renyah bumbu tabur gurih dengan cocolan saus sambal dan mayones creamy.",
    available: true,
    stock: 40,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  },
  {
    id: 16,
    name: "Jus Mangga Manis Dingin",
    category: "Minuman",
    price: 7000,
    prepTime: "3 mnt",
    rating: 4.8,
    reviewsCount: 47,
    image: "/assets/images/img_27.png",
    gallery: ["/assets/images/img_27.png"],
    badge: "Buah Asli",
    badgeType: "budget",
    description: "Jus buah mangga harum manis asli diblender kental dan segar, tinggi vitamin C pengembali energi.",
    available: true,
    stock: 35,
    seller: "Warung Bu Siti",
    counter: "Loket Kantin Utama • Lt. 1",
    options: {}
  }
];

export const INITIAL_ORDERS = [
  {
    id: "KTK-98421",
    orderTime: "29 Nov 2026, 11:45",
    pickupTime: "Istirahat Siang (12:00 - 12:30)",
    status: "Siap Diambil",
    statusStep: 3, // 1: Diterima, 2: Dimasak, 3: Siap Diambil, 4: Selesai
    customerName: "Dimas Prasetyo",
    customerPhone: "0812-3456-7890",
    customerDept: "Teknik Informatika 2023",
    counter: "Loket Kantin Utama • Lt. 1",
    paymentMethod: "QRIS Kampus (BCA)",
    paymentStatus: "Lunas",
    notes: "Sambal dipisah ya bu Siti, terima kasih!",
    items: [
      {
        id: 1,
        name: "Nasi Ayam Geprek Sambal Bawang",
        price: 15000,
        quantity: 1,
        image: "/assets/images/img_04.png",
        optionsText: "Level 2 (Pedas Nampol), Nasi Putih Pulen, Ekstra Sambal (+2k)"
      },
      {
        id: 7,
        name: "Es Teh Kampus Jumbo Segar",
        price: 4000,
        quantity: 1,
        image: "/assets/images/img_10.png",
        optionsText: "Normal Manis, Es Banyak"
      }
    ],
    subtotal: 21000,
    discount: 2000,
    serviceFee: 1000,
    total: 20000
  },
  {
    id: "KTK-98319",
    orderTime: "29 Nov 2026, 10:15",
    pickupTime: "Istirahat 1 (10:30 - 10:50)",
    status: "Sedang Dimasak",
    statusStep: 2,
    customerName: "Anindya Putri",
    customerPhone: "0857-9876-5432",
    customerDept: "Manajemen Bisnis 2024",
    counter: "Loket Kantin Utama • Lt. 1",
    paymentMethod: "QRIS Kampus (GoPay)",
    paymentStatus: "Lunas",
    notes: "Kuah nyemek jangan terlalu banyak.",
    items: [
      {
        id: 4,
        name: "Mie Nyemek Telur Pedas Lv 2",
        price: 12000,
        quantity: 2,
        image: "/assets/images/img_07.png",
        optionsText: "Level 2 (Pedas Nampol)"
      },
      {
        id: 6,
        name: "Tahu & Tempe Mendoan (4 pcs)",
        price: 8000,
        quantity: 1,
        image: "/assets/images/img_09.png",
        optionsText: "Sambal Kecap Ekstra"
      }
    ],
    subtotal: 32000,
    discount: 0,
    serviceFee: 1000,
    total: 33000
  },
  {
    id: "KTK-97812",
    orderTime: "28 Nov 2026, 12:10",
    pickupTime: "12:35",
    status: "Selesai",
    statusStep: 4,
    customerName: "Dimas Prasetyo",
    customerPhone: "0812-3456-7890",
    customerDept: "Teknik Informatika 2023",
    counter: "Loket Kantin Utama • Lt. 1",
    paymentMethod: "Tunai di Kasir",
    paymentStatus: "Lunas",
    notes: "",
    items: [
      {
        id: 2,
        name: "Nasi Goreng Spesial Telur Ceplok",
        price: 14000,
        quantity: 1,
        image: "/assets/images/img_05.png",
        optionsText: "Pedas Sedang, Telur Setengah Matang"
      },
      {
        id: 8,
        name: "Kopi Susu Gula Aren Dingin",
        price: 8000,
        quantity: 1,
        image: "/assets/images/img_11.png",
        optionsText: "Normal"
      }
    ],
    subtotal: 22000,
    discount: 0,
    serviceFee: 1000,
    total: 23000
  },
  {
    id: "KTK-96540",
    orderTime: "27 Nov 2026, 09:30",
    pickupTime: "10:00",
    status: "Selesai",
    statusStep: 4,
    customerName: "Dimas Prasetyo",
    customerPhone: "0812-3456-7890",
    customerDept: "Teknik Informatika 2023",
    counter: "Loket Kantin Utama • Lt. 1",
    paymentMethod: "QRIS Kampus (Mandiri)",
    paymentStatus: "Lunas",
    notes: "",
    items: [
      {
        id: 5,
        name: "Nasi Telur Dadar Sambal Matah",
        price: 10000,
        quantity: 1,
        image: "/assets/images/img_08.png",
        optionsText: "Sambal Matah Pedas"
      },
      {
        id: 7,
        name: "Es Teh Kampus Jumbo Segar",
        price: 4000,
        quantity: 1,
        image: "/assets/images/img_10.png",
        optionsText: "Kurang Manis"
      }
    ],
    subtotal: 14000,
    discount: 0,
    serviceFee: 1000,
    total: 15000
  }
];

export const SELLER_PROFILE = {
  storeName: "Warung Bu Siti",
  location: "Kantin Gedung C, Lantai 1",
  openHours: "08.00 - 16.30 WIB",
  isOpen: true,
  avatar: "/assets/images/img_02.png",
  totalSalesToday: 840000,
  totalOrdersToday: 38,
  readyOrdersToday: 5,
  outOfStockCount: 1
};
