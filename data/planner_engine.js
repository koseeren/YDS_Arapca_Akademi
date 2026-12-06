// Merve'nin Kişisel Kitaplık Analizi ve Dinamik İleri Düzey YDS Planlayıcı Motoru

window.BOOK_LIBRARY = [
  {
    id: 'yoldaki_isaretler',
    title: 'İleri Seviye Arapça YDS-YÖKDİL ("Yoldaki İşaretler")',
    author: 'Abdullah Bilir',
    priority: 'birincil',
    badge: '🥇 1. Öncelik · Ana Sınav Omurgası',
    ydsImpact: '%45 Doğrudan Etki',
    role: 'B1 altyapısını 80+ puanlık ÖSYM seviyesine taşıyan ana köprü kitap.',
    howToUse: 'Her hafta 2 ünite ilerle. Konu anlatımını hızlıca geçip doğrudan modern cümle kalıplarına, harf-i cerli fiillere ve soru çözüm tekniklerine odaklan.',
    skipRule: 'Çok iyi bildiğin temel sarf girişlerini atla; enerjini bağlaç, cümle tamamlama ve akademik metin bölümlerine ver.'
  },
  {
    id: 'edevat_rabt',
    title: 'أدوات ربط الجمل في اللغة العربية (Cümle Bağlaçları)',
    author: 'Arapça Bağlaçlar Kaynağı',
    priority: 'birincil',
    badge: '🥇 1. Öncelik · Puan Kalesi',
    ydsImpact: '%25 Doğrudan Etki',
    role: 'YDS’nin 7–16 (Dilbilgisi), 17–26 (Cloze), 27–36 (Cümle Tamamlama) ve 72–80 (Paragraf Akışı) sorularının kilidini açar.',
    howToUse: 'Bağlaçları anlam gruplarına göre çalış: (1) Zıtlık (رغم أن، إلا أن), (2) Sebep-Sonuç (نظراً لـ، وبالتالي), (3) Koşul (لولا، لو). Her öğrendiğin bağlacı bu platformda ilgili soru filtresiyle pekiştir.',
    skipRule: 'Sadece tanım ezberleme; bağlaçtan sonra isim/masdar mı yoksa fiil/isim cümlesi mi geldiğini işaretle.'
  },
  {
    id: 'genel_arapca',
    title: 'Başlangıç ve Orta Seviye Genel Arapça (442 sf.)',
    author: 'Abdullah Bilir',
    priority: 'ikincil',
    badge: '🥈 2. Öncelik · Nokta Atışı Tamir',
    ydsImpact: '%15 Tamamlayıcı Etki',
    role: 'B1 seviyesindeki eksikleri hızlıca kapatmak için modüler gramer tamir kitabı.',
    howToUse: 'Baştan sona okuma! Sadece platformda yanlış yaptığın gramer başlıklarını (İsm-i Mevsul, İsm-i Tafdîl, Sayılar العدد والمعدود, İstisna, Hâl, Temyiz) açıp kontrol et.',
    skipRule: 'İsim cümlesi, müzekker-müennes, temel mazi-muzari çekimi gibi B1’de zaten bildiğin ilk 150 sayfayı kesinlikle tekrar etme.'
  },
  {
    id: 'secme_hikayeler',
    title: 'Türkçe Çevirileriyle Arapça Seçme Hikâyeler 1 & 80 Günde Devr-i Âlem (Seviye 2)',
    author: 'Musa Yıldız & Erkan Avşar / Akdem',
    priority: 'ucuncul',
    badge: '🥉 3. Öncelik · Okuma Hızı & Akıcılık',
    ydsImpact: '%15 Paragraf Hızı',
    role: 'Klasik Kuran/Hadis okuma alışkanlığından modern akıcı cümle takibine geçiş sağlar.',
    howToUse: 'Akşamları uyumadan 15–20 dakika sözlüğe boğulmadan, sadece akışı yakalamak için oku. Bilmediğin sadece harf-i cerli fiilleri not al.',
    skipRule: 'Türkçe çeviriye cümle cümle bakma; önce Arapça sayfayı bitir, sonra anlamı kontrol et.'
  },
  {
    id: 'cortu_gunday',
    title: 'Arapça Dilbilgisi Nahiv (Çörtü & Günday–Şahin) + Uygulamalı Arapça 1',
    author: 'M. Meral Çörtü / H. Günday–Ş. Şahin / Hikmet Cücen',
    priority: 'referans',
    badge: '📚 Referans · Başvuru Kaynağı',
    ydsImpact: 'Dolaylı (Sadece Başvuru)',
    role: 'İlahiyat fakültesi ve klasik nahiv için çok güçlü başvuru kitaplarıdır.',
    howToUse: 'YDS çalışırken bunları baştan sona ders kitabı gibi okuma. Sadece çok spesifik bir irap veya nahiv detayı aklına takıldığında ansiklopedi gibi açıp bak.',
    skipRule: 'Bu 3 kitabı YDS haftalık ders programının merkezine koymak zaman kaybı yaratır.'
  },
  {
    id: 'belagat',
    title: 'البلاغة الميسّرة (Meânî – Beyân – Bedî‘)',
    author: 'Prof. Dr. Ali Bulut',
    priority: 'ertele',
    badge: '⏸️ YDS Sonrasına Ertele',
    ydsImpact: '%0 Doğrudan Etki (Yüksek Lisans Alanı)',
    role: 'İlahiyat ve Kuran belagati için harika bir eserdir; ancak YDS Arapça sınavında belagat sorusu çıkmaz.',
    howToUse: 'YDS 80+ puan hedefi tamamlanana kadar sadece fakülte derslerin gerektirdiğinde kullan; YDS çalışma saatinden buraya süre ayırma.',
    skipRule: 'YDS hazırlık takviminden tamamen çıkar.'
  }
];

window.generateSmartWeeklyPlan = function (semesterMode, dailyMinutes) {
  const isExamWeek = semesterMode === 'exam';
  const isCamp = semesterMode === 'camp';

  const paraCount = isExamWeek ? '1 Paragraf' : '2 Paragraf';
  const qCount = dailyMinutes >= 150 ? '25–30 Soru' : (dailyMinutes >= 90 ? '15–20 Soru' : '8–10 Soru');

  const days = [
    {
      day: 'Pazartesi',
      theme: 'Bağlaç Kalesi & Dilbilgisi',
      blocks: [
        { id: 'mon_1', title: `أدوات ربط الجمل: Zıtlık & Sebep Bağlaçları`, detail: '15–20 dk · Örnek kalıpları not et (رغم أن / نظراً لـ)' },
        { id: 'mon_2', title: `Platform: Dilbilgisi (7–16) & Cloze Test`, detail: `${qCount} çöz + Yapısal Analiz kutusunu oku` },
        { id: 'mon_3', title: `Günlük Kas Hafızası: ${paraCount}`, detail: 'Platformda 43–62 arası 1 okuma metnini bağlaç tarayarak çöz' }
      ]
    },
    {
      day: 'Salı',
      theme: 'Yoldaki İşaretler & Harf-i Cerler',
      blocks: [
        { id: 'tue_1', title: `Abdullah Bilir (Yoldaki İşaretler): Ünite Çalışması`, detail: isExamWeek ? '20 dk özet tarama' : '35 dk harf-i cerli fiiller ve eşdizimler' },
        { id: 'tue_2', title: `Platform: Kelime (1–6) & Cümle Tamamlama (27–36)`, detail: `${qCount} çöz · Harf-i cer eşleşmelerini kontrol et` },
        { id: 'tue_3', title: `Günlük Kas Hafızası: ${paraCount}`, detail: 'Zamir mercii (هذا، تلك، التي) takibiyle oku' }
      ]
    },
    {
      day: 'Çarşamba',
      theme: 'Kale Bölüm: Çeviri (37–42) & 3. Gün Tekrarı',
      blocks: [
        { id: 'wed_1', title: `Platform: Çeviri Soruları (37–42) Hız Antrenmanı`, detail: 'Ana Yüklem → Özne → Bağlaç 30 sn tekniğiyle %95 hedefi' },
        { id: 'wed_2', title: `Aralıklı Tekrar (3. Gün): Tekrar Kutusu`, detail: 'Pazartesi/Salı yanlışlarını yeniden çöz' },
        { id: 'wed_3', title: `Genel Arapça (Nokta Atışı Tamir)`, detail: 'Eksik hissettiğin 1 gramer başlığını (örn. Sayılar / İsm-i Tafdîl) 15 dk incele' }
      ]
    },
    {
      day: 'Perşembe',
      theme: 'Okuma Parçaları & Diyalog / Yakın Anlam',
      blocks: [
        { id: 'thu_1', title: `Yoldaki İşaretler: Akademik Metin Analizi`, detail: isExamWeek ? '1 kısa metin' : '1 uzun akademik metin + kelime defteri' },
        { id: 'thu_2', title: `Platform: Diyalog (63–67) & Yakın Anlam (68–71)`, detail: `${qCount} çöz · Daralma/genişleme tuzaklarını ele` },
        { id: 'thu_3', title: `Günlük Kas Hafızası: ${paraCount}`, detail: 'Önce soru kökü → sonra metin taraması uygula' }
      ]
    },
    {
      day: 'Cuma',
      theme: 'Paragraf Akışı (72–80) & Hikâye Okuması',
      blocks: [
        { id: 'fri_1', title: `Platform: Paragraf Tamamlama & Anlamı Bozan (72–80)`, detail: `${qCount} çöz · Zaman kipi ve işaret zamiri köprülerini gör` },
        { id: 'fri_2', title: `أدوات ربط الجمل: Koşul & Sonuç Bağlaçları`, detail: '15 dk hızlı tekrar + 5 örnek cümle' },
        { id: 'fri_3', title: `Seçme Hikâyeler / 80 Günde Devr-i Âlem`, detail: '15–20 dk sözlüksüz akıcı okuma (MSA refleksi için)' }
      ]
    },
    {
      day: 'Cumartesi',
      theme: isExamWeek ? 'Hafif Tekrar & Dinlenme' : 'Mini Deneme / Çıkmış Sınav Simülasyonu',
      blocks: [
        { id: 'sat_1', title: isCamp ? 'Tam 80 Soruluk Çıkmış YDS Denemesi (150 Dk)' : (isExamWeek ? 'Tekrar Kutusu: 15 Soru' : '40 Soruluk Yarı Deneme (75 Dk)'), detail: 'Platformda Deneme Modu + Kronometre ile çöz' },
        { id: 'sat_2', title: 'Hata Otopsisi (Koç & Oran Ekranı)', detail: 'En düşük oranlı 2 kategoriyi tespit edip not al' }
      ]
    },
    {
      day: 'Pazar',
      theme: '7–14–30. Gün Tekrarı & Ödül Günü',
      blocks: [
        { id: 'sun_1', title: 'Aralıklı Tekrar (Tekrar Kutusu & Favoriler)', detail: 'Hafta içi yıldızladığın ve yanlış yaptığın tüm soruları temizle' },
        { id: 'sun_2', title: 'Haftalık Konu Takibi Güncellemesi', detail: 'Konu Takibi sekmesinde tamamladığın başlıkları işaretle ve kendine güzel bir kahve ısmarla ☕🌸' }
      ]
    }
  ];

  return days;
};
