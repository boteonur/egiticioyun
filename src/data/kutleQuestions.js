// 15 metal top: alttan üste açılma sırasıyla (index 0..14)
// En alt sıra: 5 Alüminyum (3)
// 4. sıra: 4 Demir (4)
// 3. sıra: 3 Bakır (6)
// 2. sıra: 2 Gümüş (8)
// En üst sıra: 1 Altın (10)
export const MASS_CATEGORIES = [
  { mass: 3, metal: 'aluminum', label: '3 Kütleli Sorular', ballCount: 5 },
  { mass: 4, metal: 'iron', label: '4 Kütleli Sorular', ballCount: 4 },
  { mass: 6, metal: 'copper', label: '6 Kütleli Sorular', ballCount: 3 },
  { mass: 8, metal: 'silver', label: '8 Kütleli Sorular', ballCount: 2 },
  { mass: 10, metal: 'gold', label: '10 Kütleli Sorular', ballCount: 1 },
];

export const VALID_MASSES = [3, 4, 6, 8, 10];

export const PYRAMID_ROWS = [
  [{ index: 14, metal: 'gold', mass: 10 }],
  [
    { index: 12, metal: 'silver', mass: 8 },
    { index: 13, metal: 'silver', mass: 8 },
  ],
  [
    { index: 9, metal: 'copper', mass: 6 },
    { index: 10, metal: 'copper', mass: 6 },
    { index: 11, metal: 'copper', mass: 6 },
  ],
  [
    { index: 5, metal: 'iron', mass: 4 },
    { index: 6, metal: 'iron', mass: 4 },
    { index: 7, metal: 'iron', mass: 4 },
    { index: 8, metal: 'iron', mass: 4 },
  ],
  [
    { index: 0, metal: 'aluminum', mass: 3 },
    { index: 1, metal: 'aluminum', mass: 3 },
    { index: 2, metal: 'aluminum', mass: 3 },
    { index: 3, metal: 'aluminum', mass: 3 },
    { index: 4, metal: 'aluminum', mass: 3 },
  ],
];

export const BALL_SEQUENCE = [
  { index: 0, metal: 'aluminum', mass: 3 },
  { index: 1, metal: 'aluminum', mass: 3 },
  { index: 2, metal: 'aluminum', mass: 3 },
  { index: 3, metal: 'aluminum', mass: 3 },
  { index: 4, metal: 'aluminum', mass: 3 },
  { index: 5, metal: 'iron', mass: 4 },
  { index: 6, metal: 'iron', mass: 4 },
  { index: 7, metal: 'iron', mass: 4 },
  { index: 8, metal: 'iron', mass: 4 },
  { index: 9, metal: 'copper', mass: 6 },
  { index: 10, metal: 'copper', mass: 6 },
  { index: 11, metal: 'copper', mass: 6 },
  { index: 12, metal: 'silver', mass: 8 },
  { index: 13, metal: 'silver', mass: 8 },
  { index: 14, metal: 'gold', mass: 10 },
];

export const PAN_CAPACITY = 6;
export const QUESTION_TIME_LIMIT = 20;
export const CHOICE_TIME_LIMIT = 12;
// Tek oyunculu modda başarılı sayılmak için 33'ün ÜZERİNDE (en az 34) kütle toplanmalıdır
export const SINGLE_PLAYER_TARGET = 33;

export const QUICK_EMOJIS = ['👏', '🔥', '😎', '🤔', '😅', '🎯', '⚖️', '🏆'];

export const QUICK_MESSAGES = [
  'İyi oyunlar! 🤝',
  'Harika hamle! 👏',
  'Bu top benim! 😎',
  'Al bakalım kefene! 🎯',
  'Eyvah, kefem doluyor! 😅',
  'Çok stratejikti! 🧠',
  'Son top belirleyecek! 🔥',
  'Tebrikler! 🏆',
];

// Soru tipleri:
// - 'mcq' : 4 şıklı test (options: [..4], answer: doğru şık metni)
// - 'tf'  : Doğru / Yanlış (answer: 'DOĞRU' veya 'YANLIŞ')
// - 'text': Tek kelimelik cevap yazma (answer: tek kelime)
export const KUTLE_QUESTION_BANK = [
  // ===================== 3 KÜTLELİ SORULAR (Alüminyum) =====================
  {
    id: 'm3-1',
    mass: 3,
    type: 'mcq',
    q: 'Türkiye’nin başkenti hangi şehirdir?',
    options: ['İstanbul', 'Ankara', 'İzmir', 'Bursa'],
    answer: 'Ankara',
  },
  {
    id: 'm3-2',
    mass: 3,
    type: 'tf',
    q: 'Su, deniz seviyesinde 100 santigrat derecede kaynar.',
    answer: 'DOĞRU',
  },
  {
    id: 'm3-3',
    mass: 3,
    type: 'text',
    q: 'Güneş sistemimizde yaşam olduğu bilinen tek gezegenin adı nedir?',
    answer: 'Dünya',
  },
  {
    id: 'm3-4',
    mass: 3,
    type: 'mcq',
    q: 'Bir yılda kaç mevsim vardır?',
    options: ['2', '3', '4', '6'],
    answer: '4',
  },
  {
    id: 'm3-5',
    mass: 3,
    type: 'tf',
    q: 'Mıknatıs plastik maddeleri çeker.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm3-6',
    mass: 3,
    type: 'text',
    q: 'Üç kenarı ve üç açısı olan geometrik şekle ne ad verilir?',
    answer: 'Üçgen',
  },
  {
    id: 'm3-7',
    mass: 3,
    type: 'mcq',
    q: 'Hangisi bir ana yön değildir?',
    options: ['Kuzey', 'Güney', 'Kuzeydoğu', 'Batı'],
    answer: 'Kuzeydoğu',
  },
  {
    id: 'm3-8',
    mass: 3,
    type: 'tf',
    q: 'Ay, kendi ışığını üreten bir yıldızdır.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm3-9',
    mass: 3,
    type: 'text',
    q: 'Türkiye’nin üç tarafını çevreleyen su kütlesine genel olarak ne denir?',
    answer: 'Deniz',
  },
  {
    id: 'm3-10',
    mass: 3,
    type: 'mcq',
    q: 'Bitkilerin toprak altındaki suyu emmesini sağlayan bölümü hangisidir?',
    options: ['Yaprak', 'Çiçek', 'Kök', 'Meyve'],
    answer: 'Kök',
  },
  {
    id: 'm3-11',
    mass: 3,
    type: 'tf',
    q: 'Bir saat 60 dakikadır.',
    answer: 'DOĞRU',
  },
  {
    id: 'm3-12',
    mass: 3,
    type: 'text',
    q: '“Beyaz” kelimesinin eş anlamlısı olan iki harfli kelime nedir?',
    answer: 'Ak',
  },
  {
    id: 'm3-13',
    mass: 3,
    type: 'mcq',
    q: 'Aşağıdaki hayvanlardan hangisi memeli bir canlıdır?',
    options: ['Yunus', 'Timsah', 'Penguen', 'Alabalık'],
    answer: 'Yunus',
  },
  {
    id: 'm3-14',
    mass: 3,
    type: 'tf',
    q: 'Kütleyi ölçmek için eşit kollu terazi kullanılır.',
    answer: 'DOĞRU',
  },
  {
    id: 'm3-15',
    mass: 3,
    type: 'text',
    q: 'Haftanın ilk günü hangisidir?',
    answer: 'Pazartesi',
  },

  // ===================== 4 KÜTLELİ SORULAR (Demir) =====================
  {
    id: 'm4-1',
    mass: 4,
    type: 'mcq',
    q: 'Güneş’e en yakın gezegen hangisidir?',
    options: ['Venüs', 'Mars', 'Merkür', 'Jüpiter'],
    answer: 'Merkür',
  },
  {
    id: 'm4-2',
    mass: 4,
    type: 'tf',
    q: 'Bir cismin kütlesi Ay’a gidildiğinde değişmez, ağırlığı değişir.',
    answer: 'DOĞRU',
  },
  {
    id: 'm4-3',
    mass: 4,
    type: 'text',
    q: 'İstiklâl Marşı’mızın şairi Mehmet Âkif’in soyadı nedir?',
    answer: 'Ersoy',
  },
  {
    id: 'm4-4',
    mass: 4,
    type: 'mcq',
    q: 'Aşağıdaki elementlerden hangisinin sembolü “Fe”dir?',
    options: ['Fosfor', 'Flor', 'Demir', 'Bakır'],
    answer: 'Demir',
  },
  {
    id: 'm4-5',
    mass: 4,
    type: 'tf',
    q: 'En küçük asal sayı 1’dir.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm4-6',
    mass: 4,
    type: 'text',
    q: 'Suyun katı haline verilen tek kelimelik ad nedir?',
    answer: 'Buz',
  },
  {
    id: 'm4-7',
    mass: 4,
    type: 'mcq',
    q: 'Aşağıdakilerden hangisi yenilenebilir bir enerji kaynağıdır?',
    options: ['Taş kömürü', 'Doğal gaz', 'Rüzgâr', 'Petrol'],
    answer: 'Rüzgâr',
  },
  {
    id: 'm4-8',
    mass: 4,
    type: 'tf',
    q: 'Ekvator çizgisi Dünya’yı Kuzey ve Güney Yarım Küre olarak ikiye ayırır.',
    answer: 'DOĞRU',
  },
  {
    id: 'm4-9',
    mass: 4,
    type: 'mcq',
    q: 'İç açılarının ölçüleri toplamı 180 derece olan çokgen hangisidir?',
    options: ['Kare', 'Üçgen', 'Beşgen', 'Altıgen'],
    answer: 'Üçgen',
  },
  {
    id: 'm4-10',
    mass: 4,
    type: 'mcq',
    q: 'Türkiye’nin en büyük gölü hangisidir?',
    options: ['Tuz Gölü', 'Beyşehir Gölü', 'Van Gölü', 'Eğirdir Gölü'],
    answer: 'Van Gölü',
  },

  // ===================== 6 KÜTLELİ SORULAR (Bakır) =====================
  {
    id: 'm6-1',
    mass: 6,
    type: 'mcq',
    q: 'Maddenin katı halden doğrudan gaz haline geçmesine ne ad verilir?',
    options: ['Yoğuşma', 'Süblimleşme', 'Erime', 'Donma'],
    answer: 'Süblimleşme',
  },
  {
    id: 'm6-2',
    mass: 6,
    type: 'tf',
    q: 'Ses boşlukta ışıktan daha hızlı yayılır.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm6-3',
    mass: 6,
    type: 'text',
    q: 'Hücrenin yönetim ve kalıtım merkezine ne ad verilir?',
    answer: 'Çekirdek',
  },
  {
    id: 'm6-4',
    mass: 6,
    type: 'mcq',
    q: 'Fatih Sultan Mehmet İstanbul’u hangi yılda fethetmiştir?',
    options: ['1071', '1299', '1453', '1517'],
    answer: '1453',
  },
  {
    id: 'm6-5',
    mass: 6,
    type: 'tf',
    q: 'Bakır, elektriği iyi ileten bir metaldir.',
    answer: 'DOĞRU',
  },
  {
    id: 'm6-6',
    mass: 6,
    type: 'text',
    q: 'Bir sayının kendisiyle çarpımına o sayının neyi denir?',
    answer: 'Karesi',
  },
  {
    id: 'm6-7',
    mass: 6,
    type: 'tf',
    q: 'Fotosentez olayı yalnızca karanlık ortamda gerçekleşir.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm6-8',
    mass: 6,
    type: 'text',
    q: 'Kuvvetin birimini bulan ünlü bilim insanının soyadı nedir?',
    answer: 'Newton',
  },
  {
    id: 'm6-9',
    mass: 6,
    type: 'text',
    q: 'Asya ve Avrupa kıtalarını birbirine bağlayan boğazlarımızdan İstanbul dışındaki diğer ilimiz hangisidir?',
    answer: 'Çanakkale',
  },

  // ===================== 8 KÜTLELİ SORULAR (Gümüş) =====================
  {
    id: 'm8-1',
    mass: 8,
    type: 'tf',
    q: 'Birim hacimdeki madde miktarına “özkütle” (yoğunluk) denir.',
    answer: 'DOĞRU',
  },
  {
    id: 'm8-2',
    mass: 8,
    type: 'text',
    q: 'Hücrede enerji üretiminden sorumlu olan organelin adı nedir?',
    answer: 'Mitokondri',
  },
  {
    id: 'm8-3',
    mass: 8,
    type: 'mcq',
    q: 'Gümüş elementinin periyodik tablodaki kimyasal sembolü nedir?',
    options: ['Gm', 'Ag', 'Au', 'Cu'],
    answer: 'Ag',
  },
  {
    id: 'm8-4',
    mass: 8,
    type: 'tf',
    q: 'Aynı hacme sahip iki bilyeden özkütlesi büyük olanın kütlesi daha küçüktür.',
    answer: 'YANLIŞ',
  },
  {
    id: 'm8-5',
    mass: 8,
    type: 'mcq',
    q: 'Dünya tarihinde bilinen en eski tapınak yerleşkesi Göbeklitepe hangi ilimizdedir?',
    options: ['Mardin', 'Gaziantep', 'Şanlıurfa', 'Diyarbakır'],
    answer: 'Şanlıurfa',
  },
  {
    id: 'm8-6',
    mass: 8,
    type: 'text',
    q: 'Atmosferde en yüksek oranda (%78) bulunan gaz hangisidir?',
    answer: 'Azot',
  },
  {
    id: 'm8-7',
    mass: 8,
    type: 'text',
    q: 'Osmanlı Devleti’nin ilk başkenti olarak kabul edilen büyük ilimiz hangisidir?',
    answer: 'Bursa',
  },

  // ===================== 10 KÜTLELİ SORULAR (Altın) =====================
  {
    id: 'm10-1',
    mass: 10,
    type: 'mcq',
    q: 'Periyodik tabloda “Au” sembolüyle gösterilen değerli metal hangisidir?',
    options: ['Gümüş', 'Alüminyum', 'Altın', 'Bakır'],
    answer: 'Altın',
  },
  {
    id: 'm10-2',
    mass: 10,
    type: 'text',
    q: 'Sıfır (0) rakamını ve cebir bilimini geliştiren ünlü İslam bilgini kimdir? (El-...)',
    answer: 'Harezmi',
  },
  {
    id: 'm10-3',
    mass: 10,
    type: 'tf',
    q: 'Işık yılı bir zaman birimi değil, mesafe birimidir.',
    answer: 'DOĞRU',
  },
  {
    id: 'm10-4',
    mass: 10,
    type: 'mcq',
    q: '2, 3, 5, 8, 13, 21 şeklinde devam eden ünlü sayı dizisine ne ad verilir?',
    options: ['Pascal', 'Fibonacci', 'Pisagor', 'Öklid'],
    answer: 'Fibonacci',
  },
  {
    id: 'm10-5',
    mass: 10,
    type: 'mcq',
    q: 'Suyun kaldırma kuvvetini keşfeden antik çağ bilim insanı kimdir?',
    options: ['Arşimet', 'Galileo', 'Aristo', 'Tales'],
    answer: 'Arşimet',
  },
];

export const SAMPLE_AI_JSON = `[
  {
    "mass": 3,
    "type": "mcq",
    "q": "Türkiye'nin en kalabalık şehri hangisidir?",
    "options": ["Ankara", "İstanbul", "İzmir", "Antalya"],
    "answer": "İstanbul"
  },
  {
    "mass": 4,
    "type": "tf",
    "q": "Saf maddeler elementler ve bileşikler olmak üzere ikiye ayrılır.",
    "answer": "DOĞRU"
  },
  {
    "mass": 6,
    "type": "text",
    "q": "Bakır elementinin periyodik tablodaki sembolü nedir?",
    "answer": "Cu"
  },
  {
    "mass": 8,
    "type": "mcq",
    "q": "Hangi gezegen Güneş sisteminin en büyük gezegenidir?",
    "options": ["Satürn", "Mars", "Jüpiter", "Neptün"],
    "answer": "Jüpiter"
  },
  {
    "mass": 10,
    "type": "text",
    "q": "Atom çekirdeğinde bulunan yüksüz parçacığa ne ad verilir?",
    "answer": "Nötron"
  }
]`;
