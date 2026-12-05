// YDS Arapça 80 Soruluk Sınav Anatomisi, Dilbilimsel Yapı Çözümleyici ve Strateji Motoru

window.YDS_CATEGORIES = [
  {
    id: 'kelime',
    name: 'Kelime Bilgisi',
    range: [1, 6],
    targetTime: '45 sn',
    targetAccuracy: 80,
    osymRule: 'Tekil kelime ezberi değil; Harf-i Cerli Fiiller (الأفعال بحروف الجر) ve Eşdizimli Kalıplar (المتلازمات اللفظية) üzerinden eleme yap.',
    steps: [
      'Boşluktan hemen sonra gelen harf-i ceri (بـ، على، إلى، عن، من، في) kontrol et.',
      'Klasik Arapça anlamı yerine modern akademik/basın kullanımını (MSA) düşün.',
      'Özne-nesne uyumuna (akıl sahibi/akılsız çoğul) uymayan şıkları doğrudan ele.'
    ],
    trap: 'ÖSYM, aynı kökten türeyen veya kulağa aşina gelen klasik anlamlı kelimeleri çeldirici olarak koyar; bağlamdaki eşdizimi (collocation) kontrol etmeden işaretleme.'
  },
  {
    id: 'dilbilgisi',
    name: 'Dilbilgisi (Sarf-Nahiv)',
    range: [7, 16],
    targetTime: '50 sn',
    targetAccuracy: 85,
    osymRule: 'Bağlaçlar (zıtlık, sebep-sonuç, koşul), Edatlar, İsm-i Mevsul, İsm-i Tafdîl, Temyiz, Hâl, İstisna ve Sayılar (العدد والمعدود) kurallarını uygula.',
    steps: [
      'Boşluk iki cümleyi bağlıyorsa önce anlam ilişkisini (zıtlık mı, sebep-sonuç mu, koşul mu) belirle.',
      'Bağlaçtan sonra isim/masdar mı yoksa fiil cümlesi mi geldiğine (أنّ vs لأنّ vs رغم أن vs رغم) bak.',
      'İsm-i Mevsul ve sayı sorularında cinsiyet (müzekker-müennes) ve sayı uyumunu eşleştir.'
    ],
    trap: 'Anlamca yakın iki bağlaçtan biri isim cümlesi (ör. رغم + isim), diğeri fiil/isim cümlesi (رغم أن + cümle) ister; irap ve yapı uyumunu mutlaka kontrol et.'
  },
  {
    id: 'cloze',
    name: 'Cloze Test',
    range: [17, 26],
    targetTime: '60 sn',
    targetAccuracy: 75,
    osymRule: 'Paragrafın tamamını çevirmek yerine boşluğun hemen öncesi ve sonrasındaki harf-i cer, zamir uyumu ve cümleler arası geçişe odaklan.',
    steps: [
      'Boşluğun bağlı olduğu cümlenin başını ve sonunu tek bütün olarak oku.',
      'Boşluk fiil ise sonrasındaki harf-i ceri; bağlaç ise bir önceki cümleyle mantık bağını yakala.',
      'Zamir mercii (الضمير العائد) uyumu ile tekil/çoğul ve müzekker/müennes şıkları ele.'
    ],
    trap: 'Sadece boşluğun bulunduğu satıra bakıp bir önceki cümledeki zamir veya zaman kipi bağlantısını kaçırmak.'
  },
  {
    id: 'cumle_tamamlama',
    name: 'Cümle Tamamlama',
    range: [27, 36],
    targetTime: '60 sn',
    targetAccuracy: 80,
    osymRule: 'Zaman uyumu, özne takibi, zamir mercii (الضمير العائد) ve bağlaç mantığı (ör. رغم أن varsa zıtlık ara) ile şıkları ikiye indir.',
    steps: [
      'Verilen yarım cümledeki bağlacı daire içine al ve ikinci kısmın yönünü (zıtlık/sebep/sonuç) tahmin et.',
      'Cümledeki zamirlerin (هو، هي، هم، هذا، تلك) karşı tarafta karşılığı olup olmadığını denetle.',
      'Zaman kipi ve özne bütünlüğünü bozan şıkları ele.'
    ],
    trap: 'Aynı kelimeleri tekrar eden ama anlamca zıtlık/sebep bağlacının mantığını ters kuran çeldirici şıklar.'
  },
  {
    id: 'ceviri',
    name: 'Çeviri Soruları',
    range: [37, 42],
    targetTime: '30 sn',
    targetAccuracy: 95,
    osymRule: 'En hızlı net çıkarılan "kale" bölümdür. Önce ANA YÜKLEMİ, sonra ÖZNEYİ, ardından BAĞLAÇLARI eşleştirerek 30 saniyede doğru şıkkı bul.',
    steps: [
      'Cümlenin ana yüklemini (fiil/haber) ve zaman kipini tespit et; yüklemi tutmayan 2-3 şıkkı hemen ele.',
      'Ana özneyi (fail/mübteda) ve sıfat tamlamalarının sınırını kontrol et.',
      'Kalan iki şık arasında bağlaç (ancak, rağmen, dolayısıyla) ve olumsuzluk/vurgu farkına bak.'
    ],
    trap: 'Yan cümledeki fiili ana yüklem sanmak veya Türkçe şıklarda etken-edilgen (malum-meçhul) kaymasına dikkat etmemek.'
  },
  {
    id: 'paragraf',
    name: 'Okuma Parçaları (Paragraf)',
    range: [43, 62],
    targetTime: '90 sn',
    targetAccuracy: 75,
    osymRule: 'Paragrafı baştan sona çevirmeye çalışma. Önce soru köklerini oku, anahtar kelime taraması yap ve "metinde geçmeyen genelleme / aşırı yorum" tuzaklarını ele.',
    steps: [
      'Önce soru kökünü (ماذا، لماذا، وفقاً للنص، يمكن القول إن) oku ve anahtar kavramı belirle.',
      'Metinde o kavramın geçtiği cümleyi ve bir önceki/sonraki cümleyi tara.',
      '"Her zaman, tamamen, asla, sadece" gibi aşırı genelleme yapan veya metin dışı bilgi ekleyen şıkları ele.'
    ],
    trap: 'Kendi genel kültürünle doğru bildiğin ama metinde açıkça söylenmeyen bir ifadeyi işaretlemek.'
  },
  {
    id: 'diyalog',
    name: 'Diyalog Tamamlama',
    range: [63, 67],
    targetTime: '50 sn',
    targetAccuracy: 85,
    osymRule: 'Boşluktan hem önceki hem sonraki konuşmayı oku; özellikle boşluktan sonraki cevabın hangi soruya veya tepkiye karşılık geldiğini yakala.',
    steps: [
      'Boşluktan sonraki konuşmacının ilk cümlesindeki onay/ret/şaşkınlık veya zamir ipucunu yakala.',
      'Konuşmacılar arasındaki resmiyet düzeyini ve zamir (أنتَ/أنتِ/أنتم) uyumunu kontrol et.',
      'Konuyu saptıran veya diyalog akışını atlayan şıkları ele.'
    ],
    trap: 'Sadece boşluktan önceki cümleye cevap verip boşluktan sonraki cümleyi havada bırakan şıklar.'
  },
  {
    id: 'yakin_anlam',
    name: 'Yakın Anlam',
    range: [68, 71],
    targetTime: '65 sn',
    targetAccuracy: 75,
    osymRule: 'Anlam daralması veya genişlemesi yapan şıkları ele; eş anlamlı yapı dönüşümlerini (aktif-pasif, isim cümlesi-fiil cümlesi, olumlu-çift olumsuz) yakala.',
    steps: [
      'Orijinal cümledeki tüm temel öğeleri (koşul, sebep, sınırlama, zaman) işaretle.',
      'Bu öğelerden birini eksilten (daraltma) veya yeni yorum ekleyen (genişletme) şıkları ele.',
      'Eş anlamlı fiil ve bağlaç dönüşümlerini (ör. لم يعد = artık değil) eşleştir.'
    ],
    trap: 'Orijinal cümleyle neredeyse aynı kelimeleri kullanıp tek bir bağlaçla anlamı tersine çeviren şıklar.'
  },
  {
    id: 'paragraf_tamamlama',
    name: 'Paragraf Tamamlama',
    range: [72, 75],
    targetTime: '70 sn',
    targetAccuracy: 75,
    osymRule: 'Konu akışı, zaman kipi ve özellikle boşluktan sonraki cümledeki işaret zamirlerinin (هذا، هذه، تلك، ذلك) boşluğa bağlanıp bağlanmadığını kontrol et.',
    steps: [
      'Boşluğun hemen öncesindeki son cümle ile boşluktan sonraki ilk cümleyi köprü gibi düşün.',
      'Sonraki cümlede "هذا الأمر / هذه الظاهرة / لذلك" gibi bir atıf varsa, boşluktaki şık o atfın karşılığını taşımalıdır.',
      'Paragrafın ana fikrinden uzaklaşan veya yeni bir konu açan şıkları ele.'
    ],
    trap: 'Paragrafın genel konusuyla ilgili doğru bir bilgi verip iki komşu cümle arasındaki köprüyü kuramayan şık.'
  },
  {
    id: 'anlami_bozan',
    name: 'Anlamı Bozan Cümle',
    range: [76, 80],
    targetTime: '60 sn',
    targetAccuracy: 80,
    osymRule: 'Konu akışı, zaman kipi kayması ve işaret zamirlerinin (هذا، تلك، ذلك) kendinden önceki cümleye bağlanıp bağlanmadığını test et.',
    steps: [
      'I. cümleyi referans al; II. cümlenin I. cümleyle zamir veya konu bağı olup olmadığına bak.',
      'Bir cümleyi çıkardığında önceki ve sonraki cümlenin birbirine pürüzsüz bağlanıp bağlanmadığını dene.',
      'Aynı konudan bahsetse bile bakış açısını, zaman dilimini veya özneyi ansızın değiştiren cümleyi yakala.'
    ],
    trap: 'I. cümlenin akışı bozduğunu gözden kaçırıp II. cümleyi işaretlemek (I. cümle de bozabilir!).'
  }
];

window.getCategoryForQuestion = function(qNum) {
  for (const cat of window.YDS_CATEGORIES) {
    if (qNum >= cat.range[0] && qNum <= cat.range[1]) return cat;
  }
  return window.YDS_CATEGORIES[0];
};

// Arapça metinde kritik YDS bağlaçları, harf-i cerli fiiller ve zamirleri tespit eden sözlük
window.YDS_MARKERS = {
  connectors: [
    { ar: 'على الرغم من', tr: '...-e rağmen (sonrası isim/masdar)', type: 'Zıtlık Bağlacı' },
    { ar: 'رغم أن', tr: '...-e rağmen (sonrası cümle)', type: 'Zıtlık Bağlacı' },
    { ar: 'بالرغم من', tr: '...-e rağmen', type: 'Zıtlık Bağlacı' },
    { ar: 'إلا أن', tr: 'ancak / ne var ki', type: 'Zıtlık / İstisna' },
    { ar: 'غير أن', tr: 'ancak / şu kadar var ki', type: 'Zıtlık Bağlacı' },
    { ar: 'ولكن', tr: 'fakat / ama', type: 'Zıtlık Bağlacı' },
    { ar: 'بينما', tr: '... iken / oysa', type: 'Zaman / Zıtlık' },
    { ar: 'في حين', tr: '... iken / buna karşın', type: 'Zıtlık / Zaman' },
    { ar: 'بسبب', tr: '... sebebiyle / yüzünden', type: 'Sebep Bağlacı' },
    { ar: 'نظراً ل', tr: '... göz önüne alındığında / -den dolayı', type: 'Sebep Bağlacı' },
    { ar: 'لأن', tr: 'çünkü', type: 'Sebep Bağlacı' },
    { ar: 'حيث إن', tr: 'zira / şöyle ki', type: 'Açıklama / Sebep' },
    { ar: 'لذلك', tr: 'bu nedenle / bundan dolayı', type: 'Sonuç Bağlacı' },
    { ar: 'وبالتالي', tr: 'dolayısıyla / sonuç olarak', type: 'Sonuç Bağlacı' },
    { ar: 'مما', tr: 'ki bu da ...-e yol açar', type: 'Sonuç / Bağlantı' },
    { ar: 'فضلاً عن', tr: '...-in yanı sıra / üstelik', type: 'Ekleme Bağlacı' },
    { ar: 'بالإضافة إلى', tr: '...-e ek olarak', type: 'Ekleme Bağlacı' },
    { ar: 'علاوة على', tr: 'buna ilaveten', type: 'Ekleme Bağlacı' },
    { ar: 'لولا', tr: 'eğer ... olmasaydı', type: 'Koşul Edatı' },
    { ar: 'إذا', tr: 'eğer / -dığında', type: 'Koşul / Zaman' },
    { ar: 'لو', tr: 'şayet / keşke (gerçekleşmemiş koşul)', type: 'Koşul Edatı' },
    { ar: 'حتى', tr: '...-e kadar / hatta / -sın diye', type: 'Amaç / Sınır' },
    { ar: 'لكي', tr: '...-mek için / -sın diye', type: 'Amaç Bağlacı' },
    { ar: 'من أجل', tr: '... uğruna / ... için', type: 'Amaç Kalıbı' },
    { ar: 'سواء', tr: 'ister ... ister ...', type: 'Seçenek / Eşitlik' },
    { ar: 'وإنما', tr: 'bilakis / ancak', type: 'Hasr / Vurgu' }
  ],
  prepositional: [
    { ar: 'أدى إلى', tr: '...-e yol açmak / sebep olmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'تؤدي إلى', tr: '...-e yol açar', type: 'Harf-i Cerli Fiil' },
    { ar: 'ساهم في', tr: '...-e katkıda bulunmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'يساهم في', tr: '...-e katkıda bulunur', type: 'Harf-i Cerli Fiil' },
    { ar: 'اعتمد على', tr: '...-e dayanmak / güvenmek', type: 'Harf-i Cerli Fiil' },
    { ar: 'يعتمد على', tr: '...-e dayanır', type: 'Harf-i Cerli Fiil' },
    { ar: 'تمكن من', tr: '...-i başarmak / -ebilmek', type: 'Harf-i Cerli Fiil' },
    { ar: 'حصل على', tr: '...-i elde etmek', type: 'Harf-i Cerli Fiil' },
    { ar: 'تعلق ب', tr: '... ile ilgili olmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'ارتبط ب', tr: '... ile bağlantılı olmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'أشار إلى', tr: '...-e işaret etmek', type: 'Harf-i Cerli Fiil' },
    { ar: 'عبر عن', tr: '...-i ifade etmek', type: 'Harf-i Cerli Fiil' },
    { ar: 'دافع عن', tr: '...-i savunmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'بحث عن', tr: '...-i aramak / araştırmak', type: 'Harf-i Cerli Fiil' },
    { ar: 'في ظل', tr: '... gölgesinde / koşullarında', type: 'Eşdizimli Kalıp' },
    { ar: 'من خلال', tr: '... aracılığıyla / yoluyla', type: 'Eşdizimli Kalıp' },
    { ar: 'على حد سواء', tr: 'eşit ölçüde / aynı şekilde', type: 'Eşdizimli Kalıp' },
    { ar: 'بناء على', tr: '...-e dayanarak / göre', type: 'Eşdizimli Kalıp' },
    { ar: 'وفقاً ل', tr: '...-e göre / uyarınca', type: 'Eşdizimli Kalıp' }
  ],
  pronouns: [
    { ar: 'الذي', tr: 'ki o (tekil müzekker ilgi zamiri)', type: 'İsm-i Mevsul' },
    { ar: 'التي', tr: 'ki o (tekil müennes / akılsız çoğul)', type: 'İsm-i Mevsul' },
    { ar: 'الذين', tr: 'ki onlar (çoğul müzekker)', type: 'İsm-i Mevsul' },
    { ar: 'هذا', tr: 'bu (müzekker işaret)', type: 'İşaret Zamiri' },
    { ar: 'هذه', tr: 'bu (müennes / akılsız çoğul)', type: 'İşaret Zamiri' },
    { ar: 'ذلك', tr: 'şu / o (müzekker uzak işaret)', type: 'İşaret Zamiri' },
    { ar: 'تلك', tr: 'şu / o (müennes uzak işaret)', type: 'İşaret Zamiri' },
    { ar: 'هؤلاء', tr: 'bunlar (akıllı çoğul)', type: 'İşaret Zamiri' }
  ]
};

// Harekeleri yoksayarak Arapça metin eşleştirme yardımcısı
window.stripTashkeel = function(str) {
  return (str || '').replace(/[\u064B-\u065F\u0670]/g, '');
};

window.analyzeQuestionStructure = function(q, examType) {
  const cat = window.getCategoryForQuestion(q.number);
  const fullText = [q.text || '', q.passage || '', ...Object.values(q.options || {})].join(' ');
  const plain = window.stripTashkeel(fullText);

  const foundConnectors = [];
  const foundPrep = [];
  const foundPronouns = [];

  for (const item of window.YDS_MARKERS.connectors) {
    if (plain.includes(window.stripTashkeel(item.ar))) {
      foundConnectors.push(item);
    }
  }
  for (const item of window.YDS_MARKERS.prepositional) {
    if (plain.includes(window.stripTashkeel(item.ar))) {
      foundPrep.push(item);
    }
  }
  for (const item of window.YDS_MARKERS.pronouns) {
    if (plain.includes(window.stripTashkeel(item.ar))) {
      foundPronouns.push(item);
    }
  }

  let translationDirection = null;
  if (cat.id === 'ceviri') {
    const stem = q.text || '';
    const arabicCount = (stem.match(/[\u0600-\u06FF]/g) || []).length;
    translationDirection = arabicCount > 15 ? 'Arapça → Türkçe Çeviri' : 'Türkçe → Arapça Çeviri';
  }

  return {
    category: cat,
    translationDirection,
    markers: {
      connectors: foundConnectors.slice(0, 6),
      prepositional: foundPrep.slice(0, 6),
      pronouns: foundPronouns.slice(0, 5)
    }
  };
};

// Metin içinde tespit edilen yapıları görsel olarak vurgulama
window.highlightArabicText = function(text) {
  if (!text) return '';
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Boşluk çizgilerini vurgula
  html = html.replace(/----+|____+|\.{3,}/g, '<span class="ar-blank">ـــــــــــــ</span>');

  const applyHighlight = (items, cls) => {
    for (const item of items) {
      const escaped = item.ar.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(`(${escaped})`, 'g');
      html = html.replace(rx, `<span class="hl ${cls}" title="${item.type}: ${item.tr}">$1</span>`);
    }
  };

  applyHighlight(window.YDS_MARKERS.connectors, 'hl-conn');
  applyHighlight(window.YDS_MARKERS.prepositional, 'hl-prep');
  return html;
};
