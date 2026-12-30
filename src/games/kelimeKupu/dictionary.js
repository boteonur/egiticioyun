const TR_UPPER_MAP = {
  i: 'İ',
  ı: 'I',
  ğ: 'Ğ',
  ü: 'Ü',
  ş: 'Ş',
  ö: 'Ö',
  ç: 'Ç',
  â: 'A',
  î: 'İ',
  û: 'U',
  Â: 'A',
  Î: 'İ',
  Û: 'U',
};

export function toTurkishUpper(str) {
  if (!str) return '';
  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    out += TR_UPPER_MAP[ch] || ch.toUpperCase();
  }
  return out;
}

export const FALLBACK_WORDS = [
  'ABA', 'ACI', 'AÇI', 'ADA', 'ADI', 'AĞA', 'AĞI', 'AİT', 'AKA', 'AKI',
  'ALA', 'ALI', 'AMA', 'ANA', 'ANI', 'ARA', 'ARI', 'ARZ', 'ASA', 'ASI',
  'ATA', 'AŞK', 'AYI', 'AZA', 'AZI', 'BAD', 'BAĞ', 'BAK', 'BAL', 'BAN',
  'BAR', 'BAS', 'BAT', 'BAY', 'BAZ', 'BEL', 'BEN', 'BEŞ', 'BEY', 'BEZ',
  'BİN', 'BİR', 'BİT', 'BİZ', 'BOŞ', 'BOY', 'BOZ', 'BÖL', 'BUL', 'BUZ',
  'BÜK', 'CAM', 'CAN', 'CEP', 'ÇAĞ', 'ÇAL', 'ÇAM', 'ÇAN', 'ÇAR', 'ÇAT',
  'ÇAY', 'ÇEK', 'ÇİL', 'ÇİN', 'ÇİT', 'ÇİZ', 'ÇOK', 'ÇÖK', 'ÇÖL', 'ÇÖZ',
  'DAĞ', 'DAL', 'DAM', 'DAR', 'DAŞ', 'DEF', 'DEM', 'DER', 'DEV', 'DIŞ',
  'DİK', 'DİL', 'DİN', 'DİP', 'DİŞ', 'DİZ', 'DOĞ', 'DOL', 'DON', 'DOZ',
  'DÖK', 'DÖN', 'DÖŞ', 'DUL', 'DUR', 'DUT', 'DUY', 'DÜŞ', 'DÜZ', 'ECE',
  'EDA', 'EGE', 'ELA', 'ELİ', 'EMA', 'ENE', 'ERŞ', 'ESİ', 'ETİ', 'EZA',
  'FAL', 'FAR', 'FAS', 'FEN', 'FES', 'FİL', 'FİŞ', 'FOŞ', 'GAK', 'GAM',
  'GAR', 'GAZ', 'GEÇ', 'GEL', 'GEM', 'GEN', 'GER', 'GEZ', 'GİZ', 'GOL',
  'GÖÇ', 'GÖK', 'GÖL', 'GÖR', 'GÖZ', 'GÜÇ', 'GÜL', 'GÜN', 'GÜR', 'GÜZ',
  'HAÇ', 'HAK', 'HAL', 'HAM', 'HAN', 'HAP', 'HAR', 'HAS', 'HAT', 'HAY',
  'HAZ', 'HEP', 'HER', 'HIÇ', 'HIZ', 'HİÇ', 'HOŞ', 'HUY', 'IRK', 'ISI',
  'IŞI', 'İÇİ', 'İDE', 'İLA', 'İLE', 'İLK', 'İMÇ', 'İNE', 'İNİ', 'İRİ',
  'İSE', 'İSİ', 'İŞİ', 'İTİ', 'İYİ', 'KAÇ', 'KAL', 'KAM', 'KAN', 'KAP',
  'KAR', 'KAS', 'KAŞ', 'KAT', 'KAY', 'KAZ', 'KEK', 'KEL', 'KEM', 'KES',
  'KIŞ', 'KIZ', 'KİL', 'KİM', 'KİN', 'KİR', 'KİŞ', 'KOD', 'KOK', 'KOL',
  'KON', 'KOR', 'KOŞ', 'KOT', 'KOY', 'KOZ', 'KÖK', 'KÖR', 'KÖŞ', 'KÖY',
  'KUL', 'KUM', 'KUR', 'KUS', 'KUŞ', 'KUT', 'KÜF', 'KÜL', 'KÜP', 'KÜR',
  'LAF', 'LAL', 'LAZ', 'LEP', 'LİG', 'LOŞ', 'MAÇ', 'MAL', 'MAT', 'MAV',
  'MEY', 'MİL', 'MİS', 'MOD', 'MOR', 'MUŞ', 'MÜZ', 'NAL', 'NAM', 'NAR',
  'NAZ', 'NEM', 'NET', 'NEY', 'NİL', 'NOT', 'NUR', 'ODA', 'OĞA', 'OKÇ',
  'OKU', 'OLA', 'OMA', 'ONA', 'ORA', 'OTA', 'OYA', 'ÖDÜ', 'ÖGE', 'ÖĞE',
  'ÖKÜ', 'ÖLÜ', 'ÖNE', 'ÖNÜ', 'ÖRÜ', 'ÖTE', 'ÖZÜ', 'PAK', 'PAL', 'PAS',
  'PAY', 'PEK', 'PER', 'PİR', 'PİS', 'POP', 'POS', 'POT', 'POZ', 'PUL',
  'PUS', 'PUT', 'RAB', 'RAF', 'RAM', 'RAY', 'RAZ', 'REN', 'ROL', 'RUH',
  'RUM', 'SAÇ', 'SAĞ', 'SAK', 'SAL', 'SAM', 'SAN', 'SAP', 'SAR', 'SAT',
  'SAV', 'SAY', 'SAZ', 'SEÇ', 'SEK', 'SEL', 'SEN', 'SER', 'SES', 'SET',
  'SEV', 'SIK', 'SIR', 'SİS', 'SİT', 'SİZ', 'SOF', 'SOK', 'SOL', 'SON',
  'SOR', 'SOY', 'SÖZ', 'SUT', 'SÜT', 'ŞAH', 'ŞAK', 'ŞAL', 'ŞAN', 'ŞAP',
  'ŞAR', 'ŞAT', 'ŞEK', 'ŞEN', 'ŞEY', 'ŞIK', 'Şİİ', 'ŞİŞ', 'ŞOK', 'ŞÖF',
  'ŞUŞ', 'TAÇ', 'TAĞ', 'TAK', 'TAL', 'TAM', 'TAN', 'TAR', 'TAS', 'TAŞ',
  'TAT', 'TAV', 'TAY', 'TAZ', 'TEK', 'TEL', 'TEM', 'TEN', 'TER', 'TEZ',
  'TIĞ', 'TIP', 'TİK', 'TİM', 'TİP', 'TİZ', 'TOK', 'TON', 'TOP', 'TOR',
  'TOZ', 'TÖV', 'TUĞ', 'TUL', 'TUN', 'TUR', 'TUT', 'TUZ', 'TÜL', 'TÜM',
  'TÜR', 'TÜY', 'UÇU', 'UFA', 'ULU', 'UMA', 'UNU', 'URA', 'UŞA', 'UYA',
  'ÜÇÜ', 'ÜFE', 'ÜLK', 'ÜMİ', 'ÜNÜ', 'ÜRE', 'ÜST', 'ÜTİ', 'VAR', 'VAS',
  'VAY', 'VER', 'VUR', 'YAD', 'YAĞ', 'YAK', 'YAL', 'YAN', 'YAP', 'YAR',
  'YAS', 'YAŞ', 'YAT', 'YAY', 'YAZ', 'YEK', 'YEL', 'YEM', 'YEN', 'YER',
  'YET', 'YIL', 'YİT', 'YOĞ', 'YOK', 'YOL', 'YON', 'YÖN', 'YUR', 'YUT',
  'YÜK', 'YÜN', 'YÜR', 'YÜZ', 'ZAM', 'ZAR', 'ZAT', 'ZEM', 'ZIT', 'ZİL',
  'ZOR',
  'AĞAÇ', 'AİLE', 'AKIL', 'ALEV', 'ALTIN', 'AMCA', 'ANLA', 'ANNE', 'ARABA',
  'ARAZ', 'ARMA', 'ARPA', 'ARZU', 'ASLAN', 'ATEŞ', 'ATKI', 'AVLU', 'AYAK',
  'AYNA', 'BABA', 'BADE', 'BAĞA', 'BALA', 'BALE', 'BANT', 'BARI', 'BASI',
  'BATI', 'BAZA', 'BERİ', 'BEYA', 'BİLE', 'BİNA', 'BOĞA', 'BORÇ', 'BÖLÜ',
  'BUĞU', 'BUZİ', 'CADDE', 'CAMİ', 'CANA', 'CEVİZ', 'CİLT', 'CUMA', 'ÇABA',
  'ÇADIR', 'ÇAKA', 'ÇALI', 'ÇATI', 'ÇENE', 'ÇİÇEK', 'ÇİLE', 'ÇİMEN', 'ÇİVİ',
  'ÇORBA', 'ÇÖPÇÜ', 'ÇUBUK', 'DAMA', 'DANS', 'DARI', 'DAVA', 'DEDE', 'DEFA',
  'DENİZ', 'DERİ', 'DERS', 'DERYA', 'DOĞA', 'DOLU', 'DÖRT', 'DUVAR', 'DÜĞÜN',
  'DÜNYA', 'EDEBİ', 'EKİM', 'EKİN', 'EKMEK', 'ELMA', 'EMEK', 'ESER', 'EŞİK',
  'EŞYA', 'ETEK', 'EVDE', 'EYLÜL', 'FARE', 'FARK', 'FİDE', 'FİLM', 'FIRIN',
  'GECE', 'GEMİ', 'GENÇ', 'GEZİ', 'GIDA', 'GİDİŞ', 'GÖLGE', 'GÖREV', 'GÖZDE',
  'GÜLME', 'GÜNEŞ', 'GÜRZ', 'GÜZEL', 'HAVA', 'HAYAL', 'HAYAT', 'HECE', 'HALI',
  'HIZLI', 'IŞIK', 'ISIN', 'ILIK', 'İĞNE', 'İLAÇ', 'İLKE', 'İMZA', 'İNAN',
  'İNSAN', 'İPEK', 'İSİM', 'İSTEK', 'KABAK', 'KADER', 'KADIN', 'KAĞIT', 'KAHVE',
  'KALE', 'KALEM', 'KALP', 'KAMP', 'KAPI', 'KARA', 'KARGA', 'KARIN', 'KART',
  'KAŞIK', 'KAYA', 'KAZAK', 'KEÇİ', 'KEDİ', 'KELİME', 'KEMER', 'KENT', 'KILIÇ',
  'KILIF', 'KİLO', 'KİMYA', 'KİRAZ', 'KİTAP', 'KOKU', 'KOLTUK', 'KONU', 'KORU',
  'KÖPEK', 'KÖPRÜ', 'KÖŞE', 'KREMA', 'KUĞU', 'KULAK', 'KUMAŞ', 'KURT', 'KURU',
  'KUŞAK', 'KUTU', 'KUZU', 'KÜRE', 'KÜRSÜ', 'LALE', 'LAMBA', 'LEKE', 'LİMON',
  'LİSE', 'LOKMA', 'MASA', 'MASAL', 'MAVİ', 'MELEK', 'MERAK', 'MEŞE', 'MEYVE',
  'MİDYE', 'MİMAR', 'MODA', 'MUTLU', 'MÜZİK', 'NAĞME', 'NANE', 'NEFES', 'NEHİR',
  'NEŞE', 'NİSAN', 'NOKTA', 'OCAK', 'ODUN', 'OĞUL', 'OKUL', 'OLAY', 'OLTA',
  'ORMAN', 'OTOBÜS', 'OYUN', 'ÖĞRETMEN', 'ÖĞRENCİ', 'ÖLÇÜ', 'ÖMÜR', 'ÖRDEK',
  'ÖRTÜ', 'ÖYKÜ', 'ÖZLEM', 'PASTA', 'PAZAR', 'PENCERE', 'PERDE', 'PİLAV', 'PLAJ',
  'POSTA', 'PUAN', 'RADYO', 'RENK', 'RESİM', 'RÜYA', 'RÜZGAR', 'SAAT', 'SABAH',
  'SAHNE', 'SALON', 'SANAT', 'SANDAL', 'SARI', 'SAYFA', 'SAYGI', 'SEBZE', 'SEDA',
  'SEHPA', 'SEPET', 'SEVGİ', 'SIRA', 'SİNEMA', 'SİSTEM', 'SOBA', 'SOFRA', 'SOKAK',
  'SOLUK', 'SORU', 'SUAL', 'SÜTÇÜ', 'ŞARKI', 'ŞEHİR', 'ŞEKER', 'ŞİİR', 'ŞÖFÖR',
  'TABAK', 'TABLO', 'TAHTA', 'TAKIM', 'TARAK', 'TARİH', 'TARLA', 'TAVUK', 'TAYFA',
  'TAZE', 'TEPE', 'TERZİ', 'TOKAT', 'TOPLU', 'TOPRAK', 'TÖREN', 'TUĞLA', 'TURŞU',
  'TUTKU', 'TUZAK', 'TÜRKÇE', 'UÇAK', 'UÇUŞ', 'UFUK', 'UMUT', 'USTA', 'UYKU',
  'UZAY', 'ÜÇGEN', 'ÜLKE', 'ÜZÜM', 'VAPUR', 'VATAN', 'VAZO', 'VERGİ', 'VİDA',
  'YAĞMUR', 'YAKA', 'YALAN', 'YAMA', 'YAPI', 'YAPRAK', 'YARA', 'YARIN', 'YATAK',
  'YAVAŞ', 'YAYLA', 'YAZI', 'YEMEK', 'YENİ', 'YEŞİL', 'YILDIZ', 'YILAN', 'YOLA',
  'YONCA', 'YUMURTA', 'YUNUS', 'YURT', 'YUVA', 'YÜREK', 'YÜZÜK', 'ZAMAN', 'ZEKA',
  'ZENGİN', 'ZEYTİN', 'ZİNCİR',
];

let cachedDictionaryPromise = null;

export function loadTurkishDictionary() {
  if (cachedDictionaryPromise) {
    return cachedDictionaryPromise;
  }

  cachedDictionaryPromise = (async () => {
    try {
      const response = await fetch('/tr_words.txt');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const text = await response.text();
      const words = new Set();
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        const w = toTurkishUpper(lines[i].trim());
        if (w.length >= 3) {
          words.add(w);
        }
      }
      if (words.size < 1000) {
        throw new Error('Dictionary file too small');
      }
      return {
        words,
        count: words.size,
        source: 'tdk',
      };
    } catch {
      const fallback = new Set(FALLBACK_WORDS.map(toTurkishUpper));
      return {
        words: fallback,
        count: fallback.size,
        source: 'fallback',
      };
    }
  })();

  return cachedDictionaryPromise;
}
