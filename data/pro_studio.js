// El-Mîzân Pro Stüdyo: 50-40-30 Akıllı Pomodoro, Pro Plan Düzenleyici, Kitap İlerleme & Aktif Hatırlama Kartları

window.DEFAULT_POMODORO_CONFIG = {
  rounds: [50, 40, 30],
  breaks: [10, 10, 15],
  autoAdvance: true,
  soundEnabled: true
};

window.ACTIVE_RECALL_DECK = [
  { ar: 'أَدَّى إِلَى', tr: '...-e yol açmak / sebep olmak', cat: 'Harf-i Cerli Fiil', ex: 'أَدَّى التَّأْخِيرُ إِلَى فَشَلِ الْمَشْرُوعِ.' },
  { ar: 'سَاهَمَ فِي', tr: '...-e katkıda bulunmak', cat: 'Harf-i Cerli Fiil', ex: 'سَاهَمَتِ الدِّرَاسَاتُ فِي تَطْوِيرِ الْمَنْهَجِ.' },
  { ar: 'اِعْتَمَدَ عَلَى', tr: '...-e dayanmak / güvenmek', cat: 'Harf-i Cerli Fiil', ex: 'يَعْتَمِدُ الْبَحْثُ عَلَى مَصَادِرَ أَصِيلَةٍ.' },
  { ar: 'تَمَكَّنَ مِنْ', tr: '...-i başarmak / -ebilmek', cat: 'Harf-i Cerli Fiil', ex: 'تَمَكَّنَتِ الطَّالِبَةُ مِنْ حَلِّ الْأَسْئِلَةِ.' },
  { ar: 'عَلَى الرَّغْمِ مِنْ (+ isim)', tr: '...-e rağmen (sonrası isim/masdar)', cat: 'Zıtlık Bağlacı', ex: 'عَلَى الرَّغْمِ مِنَ الصُّعُوبَاتِ نَجَحَتْ.' },
  { ar: 'رَغْمَ أَنَّ (+ cümle)', tr: '...-e rağmen (sonrası cümle)', cat: 'Zıtlık Bağlacı', ex: 'رَغْمَ أَنَّ الْوَقْتَ ضَيِّقٌ، اسْتَمَرَّتْ فِي الدِّرَاسَةِ.' },
  { ar: 'نَظَراً لِـ', tr: '... göz önüne alındığında / -den dolayı', cat: 'Sebep Bağlacı', ex: 'نَظَراً لِأَهَمِّيَّةِ الْمَوْضُوعِ نُوقِشَ بِعُمْقٍ.' },
  { ar: 'وَبِالتَّالِي', tr: 'dolayısıyla / sonuç olarak', cat: 'Sonuç Bağlacı', ex: 'تَدَرَّبَتْ كَثِيراً وَبِالتَّالِي حَقَّقَتْ نَتِيجَةً عَالِيَةً.' },
  { ar: 'لَوْلَا (+ isim)', tr: 'eğer ... olmasaydı', cat: 'Koşul Edatı', ex: 'لَوْلَا صَبْرُهَا لَمَا وَصَلَتْ إِلَى هَدَفِهَا.' },
  { ar: 'فَضْلاً عَنْ', tr: '...-in yanı sıra / üstelik', cat: 'Ekleme Bağlacı', ex: 'أَتْقَنَتِ النَّحْوَ فَضْلاً عَنِ الْمُفْرَدَاتِ الْحَدِيثَةِ.' },
  { ar: 'فِي ظِلِّ', tr: '... gölgesinde / koşullarında', cat: 'Eşdizimli Kalıp', ex: 'فِي ظِلِّ التَّطَوُّرَاتِ الْحَدِيثَةِ تَغَيَّرَتِ الْمَنَاهِجُ.' },
  { ar: 'عَلَى حَدٍّ سَوَاءٍ', tr: 'eşit ölçüde / aynı şekilde', cat: 'Eşdizimli Kalıp', ex: 'يَهْتَمُّ الْبَاحِثُونَ بِالشَّكْلِ وَالْمَضْمُونِ عَلَى حَدٍّ سَوَاءٍ.' }
];

// Yumuşak Web Audio zil sesi (harici dosya gerektirmez)
window.playChime = function () {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.6);
    });
  } catch (e) {}
};
