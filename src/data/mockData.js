// ─── GOLD PRICE SETTINGS (Admin iç kullanım) ──────────────────────────────────
export const goldSettings = {
  gramPrice: 6850,
  lastUpdated: '2026-02-27 09:14',
  currency: 'TRY',
};

// ─── MİLYEM (Millesimal Fineness) ─────────────────────────────────────────────
export const purityToMillesimal = {
  '8 Ayar':  333,
  '14 Ayar': 585,
  '18 Ayar': 750,
  '21 Ayar': 875,
  '22 Ayar': 916,
};

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
export const categories = [
  { id: 'bilezik', name: 'Bilezik', icon: '⭕', count: 48 },
  { id: 'kolye',   name: 'Kolye',   icon: '📿', count: 36 },
  { id: 'yuzuk',   name: 'Yüzük',   icon: '💍', count: 52 },
  { id: 'kupe',    name: 'Küpe',    icon: '✨', count: 29 },
  { id: 'set',     name: 'Set',     icon: '🎁', count: 14 },
];

// ─── PURITY OPTIONS ───────────────────────────────────────────────────────────
export const purities = ['8 Ayar', '14 Ayar', '18 Ayar', '21 Ayar', '22 Ayar'];

// ─── PRODUCERS (Sadece admin panelinde görünür) ────────────────────────────────
export const producers = [
  {
    id: 1,
    name: 'Altın Sanat Atölyesi',
    shortName: 'ASA',
    city: 'İstanbul / Kapalıçarşı',
    rating: 4.9,
    productCount: 87,
    memberSince: '2019',
    logo: 'https://ui-avatars.com/api/?name=Altin+Sanat&background=D4AF37&color=0D0D0D&bold=true&size=128',
    description: 'Kapalıçarşı\'nın köklü ustalarından, geleneksel el işçiliğiyle modern tasarımları buluşturuyoruz.',
    phone: '+90 212 555 01 01',
    verified: true,
  },
  {
    id: 2,
    name: 'Mimar Kuyumculuk',
    shortName: 'MK',
    city: 'İstanbul / Bayrampaşa',
    rating: 4.7,
    productCount: 63,
    memberSince: '2021',
    logo: 'https://ui-avatars.com/api/?name=Mimar+K&background=BF9B2F&color=0D0D0D&bold=true&size=128',
    description: 'Mimari ilhamla tasarlanmış, geometrik ve modern altın takı koleksiyonları.',
    phone: '+90 212 555 02 02',
    verified: true,
  },
  {
    id: 3,
    name: 'Elit Takı Fabrikası',
    shortName: 'ETF',
    city: 'İstanbul / Bağcılar',
    rating: 4.8,
    productCount: 112,
    memberSince: '2018',
    logo: 'https://ui-avatars.com/api/?name=Elit+Taki&background=A08428&color=FDF9EC&bold=true&size=128',
    description: 'Yüksek hacimli üretim kapasitesi ile standart ve özel sipariş koleksiyonları.',
    phone: '+90 212 555 03 03',
    verified: true,
  },
  {
    id: 4,
    name: 'Klasik Gold',
    shortName: 'KG',
    city: 'İstanbul / Kapalıçarşı',
    rating: 4.6,
    productCount: 45,
    memberSince: '2020',
    logo: 'https://ui-avatars.com/api/?name=Klasik+Gold&background=D4AF37&color=0D0D0D&bold=true&size=128',
    description: 'Osmanlı ve Doğu motiflerinden ilham alan klasik koleksiyonlar.',
    phone: '+90 212 555 04 04',
    verified: true,
  },
  {
    id: 5,
    name: 'Modern Altın Tasarım',
    shortName: 'MAT',
    city: 'İstanbul / Zeytinburnu',
    rating: 4.5,
    productCount: 38,
    memberSince: '2022',
    logo: 'https://ui-avatars.com/api/?name=Modern+AT&background=7A6420&color=FDF9EC&bold=true&size=128',
    description: 'Minimalist ve çağdaş çizgilerle genç tasarımcıların el emeği.',
    phone: '+90 212 555 05 05',
    verified: false,
  },
];

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────
// iscilikMilyem: İşçilik milyem cinsinden (ör. 120 → 1 gramda 0.12g işçilik)
// Toplam milyem = milyem + iscilikMilyem
// İşçilik gram = weight × iscilikMilyem / 1000
export const products = [
  {
    id: 1,
    productCode: 'BLZ-001',
    name: 'Narlı Telkari Bilezik',
    category: 'bilezik',
    producerId: 1,           // Sadece admin görür
    purity: '22 Ayar',
    milyem: 916,
    iscilikMilyem: 120,      // Toplam: 1036 milyem / 12g işçilik per 100g
    weight: 16.5,
    productionDays: '7–10 iş günü',
    stock: 8,
    minOrder: 1,
    isNew: true,
    isFeatured: true,
    tags: ['narlı', 'telkari', 'geleneksel', 'el yapımı'],
    description: 'İzmir\'in narlı motifine özgü, Kapalıçarşı ustalarının elinden çıkma telkari işçilikli bilezik. Her biri ayrı ayrı işlenerek tasarlanmıştır.',
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1573408301185-9519f94815b1?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 2,
    productCode: 'KLY-002',
    name: 'Zincir Kolye 45cm',
    category: 'kolye',
    producerId: 2,
    purity: '14 Ayar',
    milyem: 585,
    iscilikMilyem: 65,       // Toplam: 650 milyem / 6.5g işçilik per 100g
    weight: 5.2,
    productionDays: '3–5 iş günü',
    stock: 25,
    minOrder: 3,
    isNew: false,
    isFeatured: true,
    tags: ['zincir', 'minimal', 'günlük'],
    description: 'İnce zincir yapısıyla günlük kullanıma uygun, 45cm uzunluğunda 14 ayar altın kolye.',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 3,
    productCode: 'YZK-003',
    name: 'Taşlı Solitaire Yüzük',
    category: 'yuzuk',
    producerId: 3,
    purity: '18 Ayar',
    milyem: 750,
    iscilikMilyem: 180,      // Toplam: 930 milyem / 18g işçilik per 100g
    weight: 4.8,
    productionDays: '10–14 iş günü',
    stock: 15,
    minOrder: 1,
    isNew: true,
    isFeatured: false,
    tags: ['taşlı', 'solitaire', 'nişan', 'pırlanta'],
    description: 'Merkezi tek taşlı 18 ayar beyaz altın solitaire yüzük. Nişan ve özel günler için ideal.',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 4,
    productCode: 'KPE-004',
    name: 'Damla Küpe Çifti',
    category: 'kupe',
    producerId: 1,
    purity: '14 Ayar',
    milyem: 585,
    iscilikMilyem: 90,       // Toplam: 675 milyem / 9g işçilik per 100g
    weight: 3.1,
    productionDays: '3–5 iş günü',
    stock: 20,
    minOrder: 2,
    isNew: false,
    isFeatured: true,
    tags: ['damla', 'zarif', 'günlük'],
    description: 'Şık damla formundaki 14 ayar altın küpe. Her ortama uyum sağlayan zarif tasarım.',
    images: [
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 5,
    productCode: 'BLZ-005',
    name: 'Hasır Dokuma Bilezik',
    category: 'bilezik',
    producerId: 3,
    purity: '21 Ayar',
    milyem: 875,
    iscilikMilyem: 100,      // Toplam: 975 milyem / 10g işçilik per 100g
    weight: 22.0,
    productionDays: '5–7 iş günü',
    stock: 5,
    minOrder: 1,
    isNew: false,
    isFeatured: false,
    tags: ['hasır', 'dokuma', 'klasik'],
    description: '21 ayar altın hasır dokuma bilezik. Klasik ve timeless bir seçenek.',
    images: [
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 6,
    productCode: 'SET-006',
    name: 'Kolye + Küpe Set',
    category: 'set',
    producerId: 4,
    purity: '18 Ayar',
    milyem: 750,
    iscilikMilyem: 150,      // Toplam: 900 milyem / 15g işçilik per 100g
    weight: 9.5,
    productionDays: '7–10 iş günü',
    stock: 7,
    minOrder: 1,
    isNew: true,
    isFeatured: true,
    tags: ['set', 'kolye', 'küpe', 'hediye'],
    description: 'Eşleşen kolye ve küpe setinden oluşan 18 ayar altın koleksiyonu. Özel günler için mükemmel hediye.',
    images: [
      'https://images.unsplash.com/photo-1573408301185-9519f94815b1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 7,
    productCode: 'YZK-007',
    name: 'Geometrik Yüzük',
    category: 'yuzuk',
    producerId: 2,
    purity: '14 Ayar',
    milyem: 585,
    iscilikMilyem: 85,       // Toplam: 670 milyem / 8.5g işçilik per 100g
    weight: 5.8,
    productionDays: '5–7 iş günü',
    stock: 18,
    minOrder: 2,
    isNew: false,
    isFeatured: false,
    tags: ['geometrik', 'modern', 'minimal'],
    description: 'Mimari ilhamla tasarlanmış geometrik formlu 14 ayar altın yüzük.',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 8,
    productCode: 'KLY-008',
    name: 'Çiçek Motif Kolye',
    category: 'kolye',
    producerId: 5,
    purity: '18 Ayar',
    milyem: 750,
    iscilikMilyem: 130,      // Toplam: 880 milyem / 13g işçilik per 100g
    weight: 7.2,
    productionDays: '7–10 iş günü',
    stock: 12,
    minOrder: 1,
    isNew: true,
    isFeatured: false,
    tags: ['çiçek', 'doğa', 'feminen'],
    description: 'El işlemeli çiçek motifli 18 ayar altın kolye. Doğadan ilham alan feminen tasarım.',
    images: [
      'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 9,
    productCode: 'BLZ-009',
    name: 'Sis Altın Bilezik',
    category: 'bilezik',
    producerId: 2,
    purity: '14 Ayar',
    milyem: 585,
    iscilikMilyem: 60,       // Toplam: 645 milyem / 6g işçilik per 100g
    weight: 11.0,
    productionDays: '3–5 iş günü',
    stock: 30,
    minOrder: 3,
    isNew: false,
    isFeatured: false,
    tags: ['sis', 'minimal', 'sade'],
    description: 'Mat işlem görmüş sis altın yüzeyli 14 ayar bilezik. Modern ve sade tasarım.',
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 10,
    productCode: 'KPE-010',
    name: 'Halka Küpe Çifti',
    category: 'kupe',
    producerId: 3,
    purity: '18 Ayar',
    milyem: 750,
    iscilikMilyem: 80,       // Toplam: 830 milyem / 8g işçilik per 100g
    weight: 4.2,
    productionDays: '3–5 iş günü',
    stock: 22,
    minOrder: 2,
    isNew: false,
    isFeatured: true,
    tags: ['halka', 'büyük', 'trend'],
    description: 'Büyük halka formunda 18 ayar altın küpe. Sezonun en trend modeli.',
    images: [
      'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 11,
    productCode: 'BLZ-011',
    name: '22 Ayar Tam Bilezik',
    category: 'bilezik',
    producerId: 1,
    purity: '22 Ayar',
    milyem: 916,
    iscilikMilyem: 50,       // Toplam: 966 milyem / 5g işçilik per 100g
    weight: 28.0,
    productionDays: '3–5 iş günü',
    stock: 3,
    minOrder: 1,
    isNew: false,
    isFeatured: false,
    tags: ['tam altın', 'yatırım', 'klasik'],
    description: 'Tam altın serisi 22 ayar klasik bilezik. Yatırım değeri yüksek.',
    images: [
      'https://images.unsplash.com/photo-1573408301185-9519f94815b1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 12,
    productCode: 'KLY-012',
    name: 'Örgü Zincir Kolye',
    category: 'kolye',
    producerId: 3,
    purity: '14 Ayar',
    milyem: 585,
    iscilikMilyem: 70,       // Toplam: 655 milyem / 7g işçilik per 100g
    weight: 6.8,
    productionDays: '3–5 iş günü',
    stock: 40,
    minOrder: 5,
    isNew: false,
    isFeatured: false,
    tags: ['örgü', 'zincir', 'çok satış'],
    description: '3+1 örgü zincir yapısıyla sağlam ve şık 14 ayar altın kolye.',
    images: [
      'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
    ],
  },
];

// ─── USERS / JEWELERS ─────────────────────────────────────────────────────────
export const users = [
  {
    id: 1,
    name: 'Mehmet Yılmaz',
    shopName: 'Yılmaz Kuyumculuk',
    city: 'İzmir',
    district: 'Konak',
    email: 'mehmet@yilmazkuyumculuk.com',
    phone: '+90 532 111 22 33',
    status: 'approved',
    memberSince: '2025-03-15',
    totalOrders: 24,
    totalGrams: 202.2,
    avatar: 'https://ui-avatars.com/api/?name=Mehmet+Yilmaz&background=D4AF37&color=0D0D0D&bold=true',
  },
  {
    id: 2,
    name: 'Ayşe Kaya',
    shopName: 'Kaya Gold',
    city: 'İzmir',
    district: 'Bornova',
    email: 'ayse@kayagold.com',
    phone: '+90 535 222 33 44',
    status: 'approved',
    memberSince: '2025-05-10',
    totalOrders: 18,
    totalGrams: 148.5,
    avatar: 'https://ui-avatars.com/api/?name=Ayse+Kaya&background=BF9B2F&color=0D0D0D&bold=true',
  },
  {
    id: 3,
    name: 'Ali Demir',
    shopName: 'Demir Mücevherat',
    city: 'Ankara',
    district: 'Kızılay',
    email: 'ali@demirmucevher.com',
    phone: '+90 533 333 44 55',
    status: 'pending',
    memberSince: '2026-02-20',
    totalOrders: 0,
    totalGrams: 0,
    avatar: 'https://ui-avatars.com/api/?name=Ali+Demir&background=3A3A3A&color=D4AF37&bold=true',
  },
  {
    id: 4,
    name: 'Fatma Şahin',
    shopName: 'Şahin Altın',
    city: 'Bursa',
    district: 'Osmangazi',
    email: 'fatma@sahinaltın.com',
    phone: '+90 536 444 55 66',
    status: 'pending',
    memberSince: '2026-02-25',
    totalOrders: 0,
    totalGrams: 0,
    avatar: 'https://ui-avatars.com/api/?name=Fatma+Sahin&background=3A3A3A&color=D4AF37&bold=true',
  },
  {
    id: 5,
    name: 'Hasan Çelik',
    shopName: 'Çelik Kuyumevi',
    city: 'Antalya',
    district: 'Merkez',
    email: 'hasan@celikkuyum.com',
    phone: '+90 537 555 66 77',
    status: 'approved',
    memberSince: '2025-08-01',
    totalOrders: 31,
    totalGrams: 380.6,
    avatar: 'https://ui-avatars.com/api/?name=Hasan+Celik&background=D4AF37&color=0D0D0D&bold=true',
  },
  {
    id: 6,
    name: 'Zeynep Arslan',
    shopName: 'Arslan Jewelry',
    city: 'İzmir',
    district: 'Alsancak',
    email: 'zeynep@arslanjewelry.com',
    phone: '+90 538 666 77 88',
    status: 'rejected',
    memberSince: '2026-01-15',
    totalOrders: 0,
    totalGrams: 0,
    avatar: 'https://ui-avatars.com/api/?name=Zeynep+Arslan&background=3A3A3A&color=D4AF37&bold=true',
  },
];

// ─── ORDERS ───────────────────────────────────────────────────────────────────
// iscilikMilyem: ürüne atanan işçilik oranı (milyem cinsinden)
// İşçilik gram = weight × iscilikMilyem / 1000
export const orders = [
  {
    id: 'ORD-2026-001',
    userId: 1,
    userName: 'Mehmet Yılmaz',
    shopName: 'Yılmaz Kuyumculuk',
    items: [
      { productId: 1, productCode: 'BLZ-001', name: 'Narlı Telkari Bilezik', quantity: 3, weight: 16.5, milyem: 916, iscilikMilyem: 120 },
      { productId: 4, productCode: 'KPE-004', name: 'Damla Küpe Çifti',      quantity: 5, weight: 3.1,  milyem: 585, iscilikMilyem: 90  },
    ],
    status: 'delivered',
    createdAt: '2026-02-10T09:00:00',
    updatedAt: '2026-02-14T15:30:00',
    notes: 'Lütfen dikkatli paketleyiniz.',
    totalGrams: 65.0,       // (3×16.5) + (5×3.1)
    totalIscilikGrams: 7.3, // (3×16.5×120/1000) + (5×3.1×90/1000)
  },
  {
    id: 'ORD-2026-002',
    userId: 2,
    userName: 'Ayşe Kaya',
    shopName: 'Kaya Gold',
    items: [
      { productId: 6, productCode: 'SET-006', name: 'Kolye + Küpe Set', quantity: 2, weight: 9.5, milyem: 750, iscilikMilyem: 150 },
    ],
    status: 'shipped',
    createdAt: '2026-02-22T11:00:00',
    updatedAt: '2026-02-24T10:00:00',
    notes: '',
    totalGrams: 19.0,       // 2×9.5
    totalIscilikGrams: 2.9, // 2×9.5×150/1000
  },
  {
    id: 'ORD-2026-003',
    userId: 5,
    userName: 'Hasan Çelik',
    shopName: 'Çelik Kuyumevi',
    items: [
      { productId: 3, productCode: 'YZK-003', name: 'Taşlı Solitaire Yüzük', quantity: 4,  weight: 4.8, milyem: 750, iscilikMilyem: 180 },
      { productId: 2, productCode: 'KLY-002', name: 'Zincir Kolye 45cm',      quantity: 10, weight: 5.2, milyem: 585, iscilikMilyem: 65  },
    ],
    status: 'processing',
    createdAt: '2026-02-26T14:00:00',
    updatedAt: '2026-02-26T14:00:00',
    notes: 'Acele sipariş.',
    totalGrams: 71.2,       // (4×4.8) + (10×5.2)
    totalIscilikGrams: 6.8, // (4×4.8×180/1000) + (10×5.2×65/1000)
  },
  {
    id: 'ORD-2026-004',
    userId: 1,
    userName: 'Mehmet Yılmaz',
    shopName: 'Yılmaz Kuyumculuk',
    items: [
      { productId: 9, productCode: 'BLZ-009', name: 'Sis Altın Bilezik', quantity: 6, weight: 11.0, milyem: 585, iscilikMilyem: 60 },
    ],
    status: 'pending',
    createdAt: '2026-02-27T08:30:00',
    updatedAt: '2026-02-27T08:30:00',
    notes: '',
    totalGrams: 66.0,       // 6×11.0
    totalIscilikGrams: 4.0, // 6×11.0×60/1000
  },
];

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────

// İşçilik gramı hesapla: weight(g) × iscilikMilyem / 1000
export function calcIscilikGram(weight, iscilikMilyem) {
  return Math.round((weight * iscilikMilyem / 1000) * 100) / 100;
}

// Toplam milyem: altın milyem + işçilik milyem
export function getTotalMilyem(milyem, iscilikMilyem) {
  return milyem + iscilikMilyem;
}

export function getMillesimal(purity) {
  return purityToMillesimal[purity] ?? '—';
}

export function getProducer(id) {
  return producers.find(p => p.id === id);
}

export function getProduct(id) {
  return products.find(p => p.id === id);
}

// Admin iç kullanım için fiyat hesaplama (kuyumculara gösterilmez)
export function calcPrice(weight, iscilikMilyem, goldPrice = goldSettings.gramPrice) {
  const iscilikGram = weight * iscilikMilyem / 1000;
  return Math.round((weight + iscilikGram) * goldPrice);
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const orderStatuses = {
  pending:    { label: 'Beklemede',     color: 'badge-yellow' },
  processing: { label: 'Hazırlanıyor',  color: 'badge-blue'   },
  shipped:    { label: 'Kargoda',       color: 'badge-gold'   },
  delivered:  { label: 'Teslim Edildi', color: 'badge-green'  },
  cancelled:  { label: 'İptal',         color: 'badge-red'    },
};
