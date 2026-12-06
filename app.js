(function () {
  const STORAGE_KEY = 'yds_akademi_state_v3';
  const DEFAULT_LETTER = {
    to: 'Canım Merve’mm',
    body: `İlahiyat’taki bütün emeklerinin yanına bu yıl çok güzel bir hayal daha ekliyoruz: Yüksek lisans hedefin için hak ettiğin o yüksek YDS puanını almak.\n\nSenin azmine, zekâna ve temel Arapça birikimine en başından beri çok güveniyorum. Bu platformu da sadece çıkmış soruları çözmen için değil; yorulduğunda nefes alman, takıldığında yolunu kolayca bulman ve her adımda yalnız olmadığını hissetmen için sana özel hazırladım.\n\nZorlandığın her soruda, sıkıldığın her anda ben hep yanı başındayım. Küçük adımlarla ama hiç vazgeçmeden, bu yıl o yüksek puanı da yüksek lisans kapısını da birlikte açacağız. Sana çok inanıyorum.`,
    sign: 'Seni çok seven Eren’in ♡'
  };

  let state = loadState();
  let activeMode = 'student'; // 'student' | 'topics' | 'coach'
  let studyMode = 'study'; // 'study' | 'exam'
  let currentExamId = window.YDS_EXAMS[0]?.id || '';
  let currentCatFilter = 'all';
  let currentQIndex = 0;
  let scanPageIdx = 0;
  let scanZoom = 1.0;
  let timerInterval = null;
  let timerSeconds = 150 * 60;
  let timerRunning = false;
  let streakCount = 0;

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('yds_akademi_state_v2') || localStorage.getItem('yds_akademi_state_v1');
      if (raw) {
        const p = JSON.parse(raw);
        const isV3 = !!localStorage.getItem(STORAGE_KEY);
        return {
          answers: p.answers || {},
          reviewBox: p.reviewBox || [],
          favorites: p.favorites || [],
          notes: p.notes || {},
          topicStatus: p.topicStatus || {},
          habits: p.habits || {},
          planChecks: p.planChecks || {},
          customTasks: p.customTasks || [],
          customBooks: p.customBooks || [],
          bookProgress: p.bookProgress || {},
          pomoConfig: p.pomoConfig || { rounds: [50, 40, 30], breaks: [10, 10, 15], autoAdvance: true, soundEnabled: true },
          pomoLog: p.pomoLog || [],
          letter: (isV3 && p.letter) ? p.letter : DEFAULT_LETTER,
          letterSeen: isV3 ? !!p.letterSeen : false
        };
      }
    } catch (e) {}
    return {
      answers: {}, reviewBox: [], favorites: [], notes: {},
      topicStatus: {}, habits: {}, planChecks: {}, customTasks: [],
      customBooks: [], bookProgress: {},
      pomoConfig: { rounds: [50, 40, 30], breaks: [10, 10, 15], autoAdvance: true, soundEnabled: true },
      pomoLog: [], letter: DEFAULT_LETTER, letterSeen: false
    };
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function isArabicText(str) {
    const ar = (str || '').match(/[\u0600-\u06FF]/g) || [];
    return ar.length > (str || '').length * 0.25;
  }

  function getExam() {
    return window.YDS_EXAMS.find(e => e.id === currentExamId) || window.YDS_EXAMS[0];
  }

  function getFilteredQuestions(exam) {
    if (!exam || exam.type !== 'text') return [];
    let list = exam.questions || [];
    if (currentCatFilter === 'review') {
      const revSet = new Set(state.reviewBox.filter(r => r.examId === exam.id).map(r => r.qNum));
      list = list.filter(q => revSet.has(q.number));
    } else if (currentCatFilter === 'fav') {
      const favSet = new Set(state.favorites.filter(f => f.startsWith(exam.id + ':')).map(f => parseInt(f.split(':')[1], 10)));
      list = list.filter(q => favSet.has(q.number));
    } else if (currentCatFilter !== 'all') {
      const cat = window.YDS_CATEGORIES.find(c => c.id === currentCatFilter);
      if (cat) list = list.filter(q => q.number >= cat.range[0] && q.number <= cat.range[1]);
    }
    return list;
  }

  // --- Mektup ---
  function renderLetter() {
    document.getElementById('letterToDisplay').textContent = state.letter.to;
    document.getElementById('letterBodyDisplay').innerHTML = state.letter.body
      .split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
    document.getElementById('letterSignDisplay').textContent = state.letter.sign;
    document.getElementById('editLetterTo').value = state.letter.to;
    document.getElementById('editLetterBody').value = state.letter.body;
    document.getElementById('editLetterSign').value = state.letter.sign;
  }

  window.openLetter = function () {
    renderLetter();
    document.getElementById('letterOverlay').classList.remove('hidden');
  };
  window.closeLetter = function () {
    state.letterSeen = true;
    saveState();
    document.getElementById('letterOverlay').classList.add('hidden');
    const activeSec = document.getElementById(activeMode + 'View');
    if (activeSec) {
      activeSec.classList.remove('page-turn-in');
      void activeSec.offsetWidth;
      activeSec.classList.add('page-turn-in');
    }
  };
  window.toggleLetterEdit = function () {
    document.getElementById('letterReadView').classList.toggle('hidden');
    document.getElementById('letterEditView').classList.toggle('hidden');
  };
  window.saveLetterEdit = function () {
    state.letter = {
      to: document.getElementById('editLetterTo').value.trim() || DEFAULT_LETTER.to,
      body: document.getElementById('editLetterBody').value.trim() || DEFAULT_LETTER.body,
      sign: document.getElementById('editLetterSign').value.trim() || DEFAULT_LETTER.sign
    };
    saveState();
    renderLetter();
    window.toggleLetterEdit();
  };

  // --- Günlük Tatlı Mikro Hedefler ---
  const DAILY_HABITS = [
    { id: 'para', label: '🌸 2 Modern Paragraf' },
    { id: 'vocab', label: '🎀 10 Harf-i Cer / Bağlaç' },
    { id: 'solve', label: '✨ 15 Çıkmış Soru' }
  ];

  function renderDailyHabits() {
    const t = todayKey();
    const doneMap = state.habits[t] || {};
    const el = document.getElementById('dailyHabitPills');
    if (!el) return;
    el.innerHTML = DAILY_HABITS.map(h => {
      const done = !!doneMap[h.id];
      return `<button class="habit-pill ${done ? 'done' : ''}" onclick="toggleDailyHabit('${h.id}')">
        ${done ? '✓ ' : ''}${h.label}
      </button>`;
    }).join('');
  }

  window.toggleDailyHabit = function (id) {
    const t = todayKey();
    if (!state.habits[t]) state.habits[t] = {};
    state.habits[t][id] = !state.habits[t][id];
    saveState();
    renderDailyHabits();
  };

  // --- İstatistikler ---
  function computeStats() {
    let totalAnswered = 0, totalCorrect = 0;
    const byCat = {};
    for (const c of window.YDS_CATEGORIES) {
      byCat[c.id] = { cat: c, total: 0, correct: 0, wrong: 0 };
    }
    for (const qMap of Object.values(state.answers)) {
      for (const [qNumStr, rec] of Object.entries(qMap)) {
        const qNum = parseInt(qNumStr, 10);
        const cat = window.getCategoryForQuestion(qNum);
        if (rec.choice) {
          totalAnswered++;
          byCat[cat.id].total++;
          if (rec.isCorrect === true) { totalCorrect++; byCat[cat.id].correct++; }
          else if (rec.isCorrect === false) { byCat[cat.id].wrong++; }
        }
      }
    }
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    return { totalAnswered, totalCorrect, accuracy, estScore: accuracy.toFixed(1), byCat };
  }

  function updateHeaderScore() {
    const stats = computeStats();
    document.getElementById('headerScorePill').textContent =
      `Tahmini Puan: ${stats.estScore} · Doğru: %${stats.accuracy} (${stats.totalAnswered})`;
  }

  // --- Mod Geçişleri ---
  window.switchMainMode = function (mode) {
    activeMode = mode;
    ['student', 'pomo', 'planner', 'topics', 'coach'].forEach(m => {
      document.getElementById('tab' + m.charAt(0).toUpperCase() + m.slice(1))?.classList.toggle('active', mode === m);
      document.getElementById('mobTab' + m.charAt(0).toUpperCase() + m.slice(1))?.classList.toggle('active', mode === m);
      const sec = document.getElementById(m + 'View');
      if (sec) {
        sec.classList.toggle('hidden', mode !== m);
        if (mode === m) {
          sec.classList.remove('page-turn-in');
          void sec.offsetWidth;
          sec.classList.add('page-turn-in');
        }
      }
    });
    if (mode === 'pomo') renderPomoStudio();
    if (mode === 'planner') renderPlannerView();
    if (mode === 'topics') renderTopicsView();
    if (mode === 'coach') renderCoachDashboard();
  };

  window.onExamChange = function (examId) {
    currentExamId = examId;
    currentQIndex = 0;
    scanPageIdx = 0;
    scanZoom = 1.0;
    renderWorkspace();
  };
  window.onCategoryChange = function (catId) { currentCatFilter = catId; currentQIndex = 0; renderWorkspace(); };
  window.onStudyModeChange = function (m) { studyMode = m; renderWorkspace(); };

  // --- Kronometre (150 Dk Sınav veya 25 Dk Pomodoro) ---
  window.setTimerPreset = function (mins) {
    clearInterval(timerInterval);
    timerRunning = false;
    timerSeconds = mins * 60;
    document.getElementById('timerToggleBtn').textContent = 'Başlat';
    updateTimerDisplay();
  };
  window.toggleTimer = function () {
    const btn = document.getElementById('timerToggleBtn');
    if (timerRunning) {
      clearInterval(timerInterval);
      timerRunning = false;
      btn.textContent = 'Başlat';
    } else {
      timerRunning = true;
      btn.textContent = 'Duraklat';
      timerInterval = setInterval(() => {
        if (timerSeconds > 0) { timerSeconds--; updateTimerDisplay(); }
        else { clearInterval(timerInterval); timerRunning = false; }
      }, 1000);
    }
  };
  function updateTimerDisplay() {
    const hrs = Math.floor(timerSeconds / 3600);
    const mins = Math.floor((timerSeconds % 3600) / 60);
    const secs = timerSeconds % 60;
    document.getElementById('timerDisplay').textContent =
      `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // --- Çalışma Alanı ---
  function renderWorkspace() {
    updateHeaderScore();
    renderDailyHabits();
    const exam = getExam();
    if (!exam) return;

    const textSolver = document.getElementById('textSolverArea');
    const scanSolver = document.getElementById('scanSolverArea');
    const catSelect = document.getElementById('catFilterSelect');

    if (exam.type === 'text') {
      textSolver.classList.remove('hidden');
      scanSolver.classList.add('hidden');
      catSelect.disabled = false;
      renderTextQuestion(exam);
    } else {
      textSolver.classList.add('hidden');
      scanSolver.classList.remove('hidden');
      catSelect.disabled = true;
      renderScanExam(exam);
    }
  }

  function renderTextQuestion(exam) {
    const list = getFilteredQuestions(exam);
    const qArea = document.getElementById('questionContentArea');
    const analysisArea = document.getElementById('analysisContentArea');

    if (list.length === 0) {
      qArea.innerHTML = `<div style="padding:32px;text-align:center;color:var(--muted);">
        Bu filtrede henüz soru yok. "Tüm Sorular"ı seçerek devam edebilirsin 🌸
      </div>`;
      analysisArea.innerHTML = '';
      renderQuestionGrid(exam, []);
      return;
    }

    if (currentQIndex >= list.length) currentQIndex = 0;
    if (currentQIndex < 0) currentQIndex = list.length - 1;
    const q = list[currentQIndex];
    const analysis = window.analyzeQuestionStructure(q, 'text');
    const saved = state.answers[exam.id]?.[q.number];
    const revealAnswer = studyMode === 'study' && !!saved;
    const qKey = `${exam.id}:${q.number}`;
    const isFav = state.favorites.includes(qKey);
    const inReview = state.reviewBox.some(r => r.examId === exam.id && r.qNum === q.number);
    const savedNote = state.notes[qKey] || '';

    let streakHtml = '';
    if (streakCount >= 3) {
      streakHtml = `<div class="streak-toast">✨ Harika gidiyorsun! Üst üste ${streakCount} doğru cevap 🌸</div>`;
    }

    let passageHtml = q.passage ? `
      <div class="passage-box">
        <div class="passage-label">Okuma Parçası / Bağlam (Sorular ${q.passageRange || ''})</div>
        <div class="arabic">${window.highlightArabicText(q.passage)}</div>
      </div>` : '';

    const stemHtml = isArabicText(q.text)
      ? `<div class="q-stem arabic">${window.highlightArabicText(q.text)}</div>`
      : `<div class="q-stem">${q.text.replace(/\n/g, '<br>')}</div>`;

    const letters = ['A', 'B', 'C', 'D', 'E'];
    let optsHtml = '<div class="options-list">';
    for (const L of letters) {
      const optText = q.options?.[L] || '';
      if (!optText) continue;
      let cls = 'option-btn';
      if (saved?.choice === L) cls += ' selected';
      if (revealAnswer) {
        if (L === q.answer) cls += ' correct';
        else if (saved?.choice === L && L !== q.answer) cls += ' wrong';
      }
      optsHtml += `
        <button class="${cls}" onclick="selectTextOption(${q.number}, '${L}')">
          <span class="opt-letter">${L}</span>
          <span class="opt-text ${isArabicText(optText) ? 'arabic' : ''}">${optText}</span>
        </button>`;
    }
    optsHtml += '</div>';

    qArea.innerHTML = `
      ${streakHtml}
      <div class="q-header">
        <div class="q-badge-group">
          <span class="q-num-badge">Soru ${q.number} / 80</span>
          <span class="q-cat-badge">${analysis.translationDirection || analysis.category.name}</span>
          <span class="q-time-badge">⏱ ${analysis.category.targetTime}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-outline" onclick="toggleFavorite('${qKey}')">${isFav ? '★ Favoride' : '☆ Favori'}</button>
          <button class="btn btn-sm btn-outline" onclick="toggleReviewBox('${exam.id}', ${q.number})">${inReview ? '✓ Tekrar' : '+ Tekrar'}</button>
        </div>
      </div>
      ${passageHtml}
      ${stemHtml}
      ${optsHtml}
      <div class="note-box">
        <div style="font-size:0.76rem;font-weight:700;color:var(--plum);margin-bottom:5px;">📝 Kişisel Notum (Çeviri / Kelime Notu)</div>
        <textarea id="qNoteInput" rows="2" style="width:100%;" placeholder="Bu soruda öğrendiğin kelimeyi veya notunu yaz..." onchange="saveQuestionNote('${qKey}', this.value)">${savedNote}</textarea>
      </div>
      <div class="q-nav-footer">
        <button class="btn btn-outline btn-sm" onclick="navQuestion(-1)" ${currentQIndex === 0 ? 'disabled' : ''}>← Önceki</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" onclick="revealCurrentAnswer(${q.number})">Cevabı &amp; Yapıyı Göster</button>
          <button class="btn btn-primary btn-sm" onclick="navQuestion(1)" ${currentQIndex >= list.length - 1 ? 'disabled' : ''}>Sonraki →</button>
        </div>
      </div>
    `;

    renderAnalysisPanel(q, analysis, revealAnswer || saved?.forceReveal);
    renderQuestionGrid(exam, list);
  }

  function renderAnalysisPanel(q, analysis, showAnswer) {
    const area = document.getElementById('analysisContentArea');
    const ansBox = showAnswer
      ? `<div class="answer-reveal-box"><strong>Resmi ÖSYM Cevabı:</strong> ${q.answer || 'Belirtilmemiş'}</div>`
      : `<div style="background:var(--bg-soft);border-radius:12px;padding:10px 12px;font-size:0.82rem;color:var(--muted);margin-bottom:12px;">
           Cevabı ve yapı analizini görmek için şık seç veya <strong>"Cevabı &amp; Yapıyı Göster"</strong>e dokun 🌸
         </div>`;

    const allMarkers = [...analysis.markers.connectors, ...analysis.markers.prepositional, ...analysis.markers.pronouns];
    const markersHtml = allMarkers.length > 0
      ? allMarkers.map(m => `
          <div class="marker-chip">
            <div><div style="font-weight:700;font-size:0.73rem;color:var(--plum-light);">${m.type}</div><div style="color:#444;">${m.tr}</div></div>
            <span class="marker-ar">${m.ar}</span>
          </div>`).join('')
      : `<p style="font-size:0.82rem;color:var(--muted);margin:0;">Bu soruda doğrudan kalıp bağlaç yerine kök anlam, fiil-fail uyumu veya bağlam bütünlüğü sorgulanmaktadır.</p>`;

    area.innerHTML = `
      ${ansBox}
      <div class="analysis-section">
        <h4 class="analysis-title">Soru Yapısı &amp; Tespit Edilen Öğeler</h4>
        ${markersHtml}
      </div>
      <div class="analysis-section">
        <h4 class="analysis-title">ÖSYM Stratejisi (${analysis.category.name})</h4>
        <p style="font-size:0.84rem;margin:0 0 8px;color:var(--plum);font-weight:600;">${analysis.category.osymRule}</p>
        <ol class="strategy-steps">${analysis.category.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
      <div class="analysis-section">
        <h4 class="analysis-title">Çeldirici Tuzağı</h4>
        <div class="trap-box">${analysis.category.trap}</div>
      </div>
    `;
  }

  function renderQuestionGrid(exam, list) {
    const grid = document.getElementById('questionGrid');
    if (!grid) return;
    const nums = list.length ? list.map(q => q.number) : Array.from({ length: 80 }, (_, i) => i + 1);
    grid.innerHTML = nums.map((num, idx) => {
      const rec = state.answers[exam.id]?.[num];
      let cls = 'q-dot';
      if (exam.type === 'text' && list[currentQIndex]?.number === num) cls += ' active';
      if (rec?.choice) cls += (studyMode === 'study' && rec.isCorrect !== null) ? (rec.isCorrect ? ' ok' : ' err') : ' answered';
      return `<button class="${cls}" onclick="jumpToQuestion(${idx}, ${num})">${num}</button>`;
    }).join('');
  }

  window.selectTextOption = function (qNum, letter) {
    const exam = getExam();
    const q = exam.questions.find(x => x.number === qNum);
    if (!q) return;
    if (!state.answers[exam.id]) state.answers[exam.id] = {};
    const isCorrect = q.answer && q.answer !== 'İPTAL' ? (letter === q.answer) : null;
    if (isCorrect === true) streakCount++;
    else if (isCorrect === false) streakCount = 0;

    state.answers[exam.id][qNum] = { choice: letter, isCorrect, ts: Date.now() };
    if (isCorrect === false && !state.reviewBox.some(r => r.examId === exam.id && r.qNum === qNum)) {
      state.reviewBox.push({ examId: exam.id, qNum, addedAt: Date.now(), nextDay: 3 });
    }
    saveState();
    renderWorkspace();
  };

  window.revealCurrentAnswer = function (qNum) {
    const exam = getExam();
    if (!state.answers[exam.id]) state.answers[exam.id] = {};
    if (!state.answers[exam.id][qNum]) state.answers[exam.id][qNum] = { choice: null, isCorrect: null, forceReveal: true, ts: Date.now() };
    else state.answers[exam.id][qNum].forceReveal = true;
    saveState();
    renderWorkspace();
  };

  window.toggleFavorite = function (qKey) {
    const idx = state.favorites.indexOf(qKey);
    if (idx >= 0) state.favorites.splice(idx, 1);
    else state.favorites.push(qKey);
    saveState();
    renderWorkspace();
  };

  window.saveQuestionNote = function (qKey, val) {
    state.notes[qKey] = val;
    saveState();
  };

  window.navQuestion = function (delta) { currentQIndex += delta; renderWorkspace(); };
  window.jumpToQuestion = function (idx, num) {
    currentQIndex = getExam().type === 'text' ? idx : num - 1;
    renderWorkspace();
  };

  window.toggleReviewBox = function (examId, qNum) {
    const idx = state.reviewBox.findIndex(r => r.examId === examId && r.qNum === qNum);
    if (idx >= 0) state.reviewBox.splice(idx, 1);
    else state.reviewBox.push({ examId, qNum, addedAt: Date.now(), nextDay: 3 });
    saveState();
    renderWorkspace();
  };

  // --- Kitapçık Görünümü (2019–2025) ---
  function renderScanExam(exam) {
    const total = exam.pageImages?.length || 0;
    if (scanPageIdx >= total) scanPageIdx = 0;
    if (scanPageIdx < 0) scanPageIdx = total - 1;
    document.getElementById('scanPageLabel').textContent = `Sayfa ${scanPageIdx + 1} / ${total}`;
    const imgEl = document.getElementById('scanPageImg');
    imgEl.src = exam.pageImages[scanPageIdx] || '';
    imgEl.style.transform = `scale(${scanZoom})`;

    const qNum = currentQIndex + 1;
    const cat = window.getCategoryForQuestion(qNum);
    const saved = state.answers[exam.id]?.[qNum];
    const officialAns = exam.answerKey?.[String(qNum)] || '';

    document.getElementById('scanOpticArea').innerHTML = `
      <div class="q-header" style="margin-bottom:10px;">
        <div class="q-badge-group">
          <span class="q-num-badge">Soru ${qNum} / 80</span>
          <span class="q-cat-badge">${cat.name}</span>
        </div>
        <span class="q-time-badge">⏱ ${cat.targetTime}</span>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:12px;">
        ${['A', 'B', 'C', 'D', 'E'].map(L => {
          let cls = 'option-btn';
          if (saved?.choice === L) cls += ' selected';
          if (officialAns && saved?.choice) {
            if (L === officialAns) cls += ' correct';
            else if (saved.choice === L && L !== officialAns) cls += ' wrong';
          }
          return `<button class="${cls}" style="justify-content:center;padding:9px;" onclick="selectScanOption(${qNum}, '${L}')"><span class="opt-letter">${L}</span></button>`;
        }).join('')}
      </div>
      ${officialAns
        ? `<div class="answer-reveal-box"><strong>Cevap Anahtarı:</strong> ${saved?.choice ? officialAns : 'Şık seçince görünür'}</div>`
        : `<div style="background:var(--bg-soft);padding:10px;border-radius:12px;font-size:0.8rem;color:var(--muted);margin-bottom:12px;">
             Kitapçığın sonundaki anahtardan kontrol edip kendi işaretlemeni kaydedebilirsin:
             <div style="display:flex;gap:8px;margin-top:8px;">
               <button class="btn btn-sm btn-primary" onclick="markScanManual(${qNum}, true)">✓ Doğru</button>
               <button class="btn btn-sm btn-outline" onclick="markScanManual(${qNum}, false)">✕ Yanlış</button>
             </div>
           </div>`}
      <div class="analysis-section">
        <h4 class="analysis-title">ÖSYM Stratejisi (${cat.name})</h4>
        <p style="font-size:0.83rem;margin:0 0 6px;color:var(--plum);font-weight:600;">${cat.osymRule}</p>
        <ol class="strategy-steps">${cat.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:10px;">
        <button class="btn btn-sm btn-outline" onclick="navScanQ(-1)">← Önceki</button>
        <button class="btn btn-sm btn-primary" onclick="navScanQ(1)">Sonraki →</button>
      </div>
    `;

    const grid = document.getElementById('scanQuestionGrid');
    if (grid) {
      grid.innerHTML = Array.from({ length: 80 }, (_, i) => i + 1).map(num => {
        const rec = state.answers[exam.id]?.[num];
        let cls = 'q-dot';
        if (currentQIndex + 1 === num) cls += ' active';
        if (rec?.isCorrect === true) cls += ' ok';
        else if (rec?.isCorrect === false) cls += ' err';
        else if (rec?.choice) cls += ' answered';
        return `<button class="${cls}" onclick="jumpToQuestion(${num - 1}, ${num})">${num}</button>`;
      }).join('');
    }
  }

  window.selectScanOption = function (qNum, letter) {
    const exam = getExam();
    if (!state.answers[exam.id]) state.answers[exam.id] = {};
    const official = exam.answerKey?.[String(qNum)];
    const isCorrect = official && official !== 'İPTAL' ? (letter === official) : null;
    state.answers[exam.id][qNum] = { choice: letter, isCorrect, ts: Date.now() };
    if (isCorrect === false && !state.reviewBox.some(r => r.examId === exam.id && r.qNum === qNum)) {
      state.reviewBox.push({ examId: exam.id, qNum, addedAt: Date.now(), nextDay: 3 });
    }
    saveState();
    renderWorkspace();
  };
  window.markScanManual = function (qNum, ok) {
    const exam = getExam();
    if (!state.answers[exam.id]) state.answers[exam.id] = {};
    const prev = state.answers[exam.id][qNum] || { choice: '✓' };
    state.answers[exam.id][qNum] = { ...prev, isCorrect: ok, ts: Date.now() };
    saveState();
    renderWorkspace();
  };
  window.navScanQ = function (d) { currentQIndex = Math.max(0, Math.min(79, currentQIndex + d)); renderWorkspace(); };
  window.navScanPage = function (d) { scanPageIdx += d; renderWorkspace(); };
  window.zoomScan = function (d) {
    scanZoom = Math.max(0.7, Math.min(2.2, scanZoom + d));
    const imgEl = document.getElementById('scanPageImg');
    if (imgEl) imgEl.style.transform = `scale(${scanZoom})`;
  };

  // --- Konu Takip Çizelgesi ---
  function renderTopicsView() {
    const stats = computeStats();
    const listEl = document.getElementById('topicTrackerList');
    if (!listEl) return;

    listEl.innerHTML = window.YDS_CATEGORIES.map(cat => {
      const st = state.topicStatus[cat.id] || 'todo'; // 'todo' | 'progress' | 'done'
      const catStat = stats.byCat[cat.id];
      const pct = catStat.total > 0 ? Math.round((catStat.correct / catStat.total) * 100) : 0;
      const labels = { todo: 'Başlanmadı', progress: 'Çalışılıyor 🌸', done: 'Tamamlandı ✓' };
      return `
        <div class="topic-card">
          <div style="flex:1;">
            <div style="font-weight:700;color:var(--plum);font-size:0.98rem;">${cat.name} <span style="font-weight:500;font-size:0.78rem;color:var(--muted);">(Soru ${cat.range[0]}–${cat.range[1]})</span></div>
            <div style="font-size:0.82rem;color:#4B3A42;margin:4px 0;">${cat.osymRule}</div>
            <div style="font-size:0.76rem;color:var(--muted);">Çözülen: ${catStat.total} · Başarı: %${pct} (Hedef: %${cat.targetAccuracy})</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;">
            <button class="topic-status-btn ${st === 'done' ? 'mastered' : ''}" onclick="cycleTopicStatus('${cat.id}')">${labels[st]}</button>
            <button class="btn btn-sm btn-outline" onclick="focusCategoryFromCoach('${cat.id}')">Soru Çöz →</button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.cycleTopicStatus = function (catId) {
    const cur = state.topicStatus[catId] || 'todo';
    const next = cur === 'todo' ? 'progress' : (cur === 'progress' ? 'done' : 'todo');
    state.topicStatus[catId] = next;
    saveState();
    renderTopicsView();
  };

  // --- Koç Dashboard ---
  function renderCoachDashboard() {
    const stats = computeStats();
    document.getElementById('dashTotalSolved').textContent = stats.totalAnswered;
    document.getElementById('dashAccuracy').textContent = `%${stats.accuracy}`;
    document.getElementById('dashEstScore').textContent = stats.estScore;
    document.getElementById('dashReviewCount').textContent = state.reviewBox.length;

    document.getElementById('categoryBreakdown').innerHTML = Object.values(stats.byCat).map(item => {
      const pct = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
      const color = item.total === 0 ? 'var(--muted)' : (pct >= item.cat.targetAccuracy ? 'var(--ok)' : 'var(--err)');
      return `
        <div class="cat-row">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${item.cat.name}</div>
            <div style="font-size:0.74rem;color:var(--muted);">Soru ${item.cat.range[0]}–${item.cat.range[1]} · Hedef: %${item.cat.targetAccuracy}</div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
          <div style="text-align:right;font-weight:700;font-size:0.85rem;color:${color};">%${pct} <span style="font-weight:400;color:var(--muted);font-size:0.74rem;">(${item.correct}/${item.total})</span></div>
        </div>`;
    }).join('');

    const attempted = Object.values(stats.byCat).filter(i => i.total > 0).sort((a, b) => (a.correct / a.total) - (b.correct / b.total));
    const recEl = document.getElementById('coachRecommendations');
    if (attempted.length === 0) {
      recEl.innerHTML = `<p style="font-size:0.9rem;color:var(--muted);">Henüz çözülmüş soru verisi yok. Başlangıç için önerilen rota:</p>
        <ul style="font-size:0.86rem;padding-left:18px;">
          <li><strong>1. Kale Bölüm (Çeviri 37–42):</strong> En hızlı net artışı için önce 12 çeviri sorusu çözün.</li>
          <li><strong>2. Bağlaç &amp; Harf-i Cer (1–16):</strong> Klasik Arapçayı modern basın kalıplarına bağlayın.</li>
          <li><strong>3. Günlük 2 Paragraf:</strong> Günde 2 çıkmış YDS paragrafı ile hız kazanın.</li>
        </ul>`;
    } else {
      recEl.innerHTML = attempted.slice(0, 3).map((w, idx) => {
        const pct = Math.round((w.correct / w.total) * 100);
        return `
          <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin-bottom:10px;">
            <div style="font-weight:700;color:var(--plum);font-size:0.88rem;">${idx + 1}. Öncelik: ${w.cat.name} (%${pct} / Hedef %${w.cat.targetAccuracy})</div>
            <div style="font-size:0.82rem;margin:5px 0;">${w.cat.osymRule}</div>
            <button class="btn btn-sm btn-outline" onclick="focusCategoryFromCoach('${w.cat.id}')">Bu Kategoride Soru Çöz →</button>
          </div>`;
      }).join('');
    }
  }

  window.focusCategoryFromCoach = function (catId) {
    currentCatFilter = catId;
    document.getElementById('catFilterSelect').value = catId;
    const textExam = window.YDS_EXAMS.find(e => e.type === 'text');
    if (textExam) { currentExamId = textExam.id; document.getElementById('examSelect').value = textExam.id; }
    currentQIndex = 0;
    window.switchMainMode('student');
    renderWorkspace();
  };

  window.exportProgress = function () {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yds_arapca_ilerleme_${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  window.resetProgress = function () {
    if (confirm('Tüm çözülen soru ve tekrar kutusu verileri sıfırlansın mı?')) {
      state.answers = {}; state.reviewBox = []; state.favorites = []; state.notes = {};
      saveState(); renderWorkspace(); renderCoachDashboard();
    }
  };

  // --- Akıllı Planlayıcı & Kitaplık ---
  window.renderPlannerView = function () {
    const sem = document.getElementById('semesterModeSelect')?.value || 'normal';
    const mins = parseInt(document.getElementById('dailyMinsSelect')?.value || '90', 10);
    const plan = window.generateSmartWeeklyPlan(sem, mins);

    // Özel görevleri ilgili günlere ekle
    const customByDay = {};
    for (const ct of state.customTasks) {
      if (!customByDay[ct.day]) customByDay[ct.day] = [];
      customByDay[ct.day].push(ct);
    }

    let totalBlocks = 0, doneBlocks = 0;
    const planEl = document.getElementById('weeklyPlanList');
    if (planEl) {
      planEl.innerHTML = plan.map(d => {
        const allBlocks = [...(customByDay[d.day] || []), ...d.blocks];
        const blocksHtml = allBlocks.map(b => {
          totalBlocks++;
          const done = !!state.planChecks[b.id];
          if (done) doneBlocks++;
          const delBtn = b.isCustom
            ? `<button onclick="event.stopPropagation();deleteCustomTask('${b.id}')" style="margin-left:auto;border:none;background:none;color:var(--err);cursor:pointer;font-size:0.85rem;">✕</button>`
            : '';
          return `
            <div onclick="togglePlanBlock('${b.id}')" style="cursor:pointer;display:flex;align-items:flex-start;gap:10px;padding:9px 11px;border-radius:11px;border:1.5px solid ${done ? 'var(--ok)' : 'var(--border)'};background:${done ? 'var(--ok-bg)' : '#FFF'};margin-top:7px;">
              <span style="font-size:1rem;line-height:1.2;">${done ? '✅' : '⬜'}</span>
              <div style="flex:1;">
                <div style="font-weight:700;font-size:0.85rem;color:${done ? 'var(--ok)' : 'var(--ink)'};${done ? 'text-decoration:line-through;' : ''}">
                  ${b.isCustom ? '<span style="color:var(--plum-light);">[Özel]</span> ' : ''}${b.title}
                </div>
                <div style="font-size:0.76rem;color:var(--muted);">${b.detail || ''}</div>
              </div>
              ${delBtn}
            </div>`;
        }).join('');
        return `
          <div style="margin-bottom:14px;padding:12px 14px;border-radius:14px;background:var(--bg);border:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="color:var(--plum);font-size:0.95rem;">${d.day}</strong>
              <span style="font-size:0.74rem;font-weight:700;color:var(--plum-light);background:var(--bg-soft);padding:3px 9px;border-radius:999px;">${d.theme}</span>
            </div>
            ${blocksHtml}
          </div>`;
      }).join('');
    }

    const pct = totalBlocks > 0 ? Math.round((doneBlocks / totalBlocks) * 100) : 0;
    const pill = document.getElementById('weeklyPlanProgressPill');
    if (pill) pill.textContent = `Haftalık İlerleme: %${pct} (${doneBlocks}/${totalBlocks})`;

    const allBooks = [...state.customBooks, ...window.BOOK_LIBRARY];
    const libEl = document.getElementById('bookLibraryList');
    if (libEl) {
      libEl.innerHTML = allBooks.map(bk => {
        const maxU = bk.totalUnits || 12;
        const curU = state.bookProgress[bk.id] || 0;
        const bPct = Math.min(100, Math.round((curU / maxU) * 100));
        return `
        <div style="border:1.5px solid var(--border);border-radius:14px;padding:13px 15px;margin-bottom:11px;background:#FFFDFD;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
            <span style="font-size:0.74rem;font-weight:700;background:var(--bg-soft);color:var(--plum);padding:3px 10px;border-radius:999px;">${bk.badge}</span>
            <span style="font-size:0.74rem;font-weight:700;color:var(--ok);">${bk.ydsImpact}</span>
          </div>
          <div style="font-weight:700;color:var(--ink);font-size:0.93rem;">${bk.title}</div>
          <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">${bk.author || 'Kişisel Kaynak'}</div>
          ${bk.howToUse ? `<div style="font-size:0.81rem;color:#3E2F36;margin-bottom:4px;"><strong>Nasıl Kullanmalı:</strong> ${bk.howToUse}</div>` : ''}
          ${bk.skipRule ? `<div style="font-size:0.77rem;color:var(--err);margin-bottom:8px;"><strong>Zaman Kaybını Önle:</strong> ${bk.skipRule}</div>` : ''}
          <div style="display:flex;align-items:center;gap:10px;margin-top:6px;">
            <div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${bPct}%;"></div></div>
            <span style="font-size:0.76rem;font-weight:700;color:var(--plum);">${curU}/${maxU} ünite</span>
            <button class="btn btn-sm btn-outline" style="padding:3px 9px;" onclick="stepBook('${bk.id}', -1, ${maxU})">−</button>
            <button class="btn btn-sm btn-primary" style="padding:3px 9px;" onclick="stepBook('${bk.id}', 1, ${maxU})">+</button>
          </div>
        </div>`;
      }).join('');
    }
  };

  window.addCustomPlanTask = function () {
    const day = document.getElementById('newTaskDay').value;
    const title = document.getElementById('newTaskTitle').value.trim();
    const detail = document.getElementById('newTaskDetail').value.trim();
    if (!title) return;
    state.customTasks.push({ id: 'ct_' + Date.now(), day, title, detail, isCustom: true });
    document.getElementById('newTaskTitle').value = '';
    document.getElementById('newTaskDetail').value = '';
    saveState();
    renderPlannerView();
  };

  window.deleteCustomTask = function (id) {
    state.customTasks = state.customTasks.filter(t => t.id !== id);
    saveState();
    renderPlannerView();
  };

  window.addCustomBook = function () {
    const title = document.getElementById('newBookTitle').value.trim();
    const units = parseInt(document.getElementById('newBookUnits').value.trim() || '12', 10) || 12;
    if (!title) return;
    state.customBooks.unshift({
      id: 'cb_' + Date.now(),
      title,
      author: 'Özel Eklenen Kaynak',
      badge: '📌 Eklenen Kaynak',
      ydsImpact: 'Kişisel Hedef',
      totalUnits: units
    });
    document.getElementById('newBookTitle').value = '';
    document.getElementById('newBookUnits').value = '';
    saveState();
    renderPlannerView();
  };

  window.stepBook = function (id, delta, maxU) {
    const cur = state.bookProgress[id] || 0;
    state.bookProgress[id] = Math.max(0, Math.min(maxU, cur + delta));
    saveState();
    renderPlannerView();
  };

  window.exportCustomPlan = function () {
    const payload = JSON.stringify({ customTasks: state.customTasks, customBooks: state.customBooks });
    if (navigator.clipboard) navigator.clipboard.writeText(payload).catch(() => {});
    prompt('Bu plan kodunu kopyalayıp Merve’nin cihazındaki "Plan Yükle"ye yapıştırabilirsin:', payload);
  };

  window.importCustomPlanPrompt = function () {
    const raw = prompt('Eren’in paylaştığı plan kodunu buraya yapıştır:');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.customTasks)) state.customTasks = parsed.customTasks;
      if (Array.isArray(parsed.customBooks)) state.customBooks = parsed.customBooks;
      saveState();
      renderPlannerView();
      alert('Haftalık plan başarıyla yüklendi 🌸');
    } catch (e) {
      alert('Plan kodu okunamadı, lütfen eksiksiz yapıştırdığından emin ol.');
    }
  };

  window.togglePlanBlock = function (blockId) {
    state.planChecks[blockId] = !state.planChecks[blockId];
    saveState();
    renderPlannerView();
  };

  // --- 50-40-30 Akıllı Pomodoro Stüdyosu & Aktif Hatırlama ---
  let pomoRoundIdx = 0; // 0, 1, 2
  let pomoIsBreak = false;
  let pomoSecondsLeft = (state.pomoConfig?.rounds?.[0] || 50) * 60;
  let pomoTotalPhaseSecs = pomoSecondsLeft;
  let pomoRunning = false;
  let pomoInterval = null;
  let flashIdx = 0;
  let flashFlipped = false;

  function updatePomoUI() {
    const mins = Math.floor(pomoSecondsLeft / 60);
    const secs = pomoSecondsLeft % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const bigEl = document.getElementById('pomoBigTime');
    if (bigEl) bigEl.textContent = timeStr;

    const floatEl = document.getElementById('floatingPomoPill');
    const floatTime = document.getElementById('floatingPomoTime');
    if (floatEl && floatTime) {
      floatTime.textContent = `${pomoIsBreak ? 'Mola' : `${pomoRoundIdx + 1}. Tur`} · ${timeStr}`;
      floatEl.classList.toggle('hidden', !pomoRunning && activeMode === 'pomo');
      if (pomoRunning) floatEl.classList.remove('hidden');
    }

    const phaseEl = document.getElementById('pomoPhaseTag');
    if (phaseEl) {
      const rMin = state.pomoConfig.rounds[pomoRoundIdx];
      const bMin = state.pomoConfig.breaks[pomoRoundIdx];
      phaseEl.textContent = pomoIsBreak
        ? `${pomoRoundIdx + 1}. Mola (${bMin} dk) ☕`
        : `${pomoRoundIdx + 1}. Tur · Odaklanma (${rMin} dk) 🌸`;
    }

    const ring = document.getElementById('pomoRingFg');
    if (ring && pomoTotalPhaseSecs > 0) {
      const C = 603.19;
      const frac = pomoSecondsLeft / pomoTotalPhaseSecs;
      ring.style.strokeDashoffset = String(C * (1 - frac));
      ring.classList.toggle('break-mode', pomoIsBreak);
    }

    const roundsBar = document.getElementById('pomoRoundsBar');
    if (roundsBar) {
      roundsBar.innerHTML = state.pomoConfig.rounds.map((rm, idx) => {
        let cls = 'pomo-round-pill';
        if (idx === pomoRoundIdx) cls += ' active';
        else if (idx < pomoRoundIdx) cls += ' done';
        return `<button class="${cls}" onclick="selectPomoRound(${idx})">${idx + 1}. Tur (${rm} dk)</button>`;
      }).join('');
    }
  }

  window.selectPomoRound = function (idx) {
    clearInterval(pomoInterval);
    pomoRunning = false;
    pomoRoundIdx = idx;
    pomoIsBreak = false;
    pomoSecondsLeft = (state.pomoConfig.rounds[idx] || 40) * 60;
    pomoTotalPhaseSecs = pomoSecondsLeft;
    const btn = document.getElementById('pomoStartBtn');
    if (btn) btn.textContent = '▶ Başlat';
    updatePomoUI();
  };

  function completeCurrentPomoPhase() {
    if (state.pomoConfig.soundEnabled) window.playChime();
    if (!pomoIsBreak) {
      const minsDone = state.pomoConfig.rounds[pomoRoundIdx] || 50;
      const topic = document.getElementById('pomoTopicInput')?.value.trim() || 'YDS Arapça Odak';
      state.pomoLog.push({ date: todayKey(), minutes: minsDone, round: pomoRoundIdx + 1, topic, ts: Date.now() });
      saveState();
      pomoIsBreak = true;
      pomoSecondsLeft = (state.pomoConfig.breaks[pomoRoundIdx] || 10) * 60;
    } else {
      pomoIsBreak = false;
      pomoRoundIdx = (pomoRoundIdx + 1) % state.pomoConfig.rounds.length;
      pomoSecondsLeft = (state.pomoConfig.rounds[pomoRoundIdx] || 50) * 60;
    }
    pomoTotalPhaseSecs = pomoSecondsLeft;
    if (!state.pomoConfig.autoAdvance) {
      clearInterval(pomoInterval);
      pomoRunning = false;
      const btn = document.getElementById('pomoStartBtn');
      if (btn) btn.textContent = '▶ Başlat';
    }
    renderPomoStats();
    updatePomoUI();
  }

  window.togglePomoStudio = function () {
    const btn = document.getElementById('pomoStartBtn');
    if (pomoRunning) {
      clearInterval(pomoInterval);
      pomoRunning = false;
      if (btn) btn.textContent = '▶ Devam Et';
    } else {
      pomoRunning = true;
      if (btn) btn.textContent = '⏸ Duraklat';
      pomoInterval = setInterval(() => {
        if (pomoSecondsLeft > 0) {
          pomoSecondsLeft--;
          updatePomoUI();
        } else {
          completeCurrentPomoPhase();
        }
      }, 1000);
    }
    updatePomoUI();
  };

  window.skipPomoPhase = function () {
    completeCurrentPomoPhase();
  };

  window.resetPomoStudio = function () {
    window.selectPomoRound(0);
  };

  window.savePomoConfig = function () {
    const r1 = Math.max(1, parseInt(document.getElementById('cfgR1').value, 10) || 50);
    const r2 = Math.max(1, parseInt(document.getElementById('cfgR2').value, 10) || 40);
    const r3 = Math.max(1, parseInt(document.getElementById('cfgR3').value, 10) || 30);
    const b1 = Math.max(1, parseInt(document.getElementById('cfgB1').value, 10) || 10);
    const b2 = Math.max(1, parseInt(document.getElementById('cfgB2').value, 10) || 10);
    const b3 = Math.max(1, parseInt(document.getElementById('cfgB3').value, 10) || 15);
    state.pomoConfig = {
      rounds: [r1, r2, r3],
      breaks: [b1, b2, b3],
      autoAdvance: !!document.getElementById('cfgAutoAdv').checked,
      soundEnabled: !!document.getElementById('cfgSound').checked
    };
    saveState();
    window.selectPomoRound(0);
  };

  function renderPomoStats() {
    const t = todayKey();
    const todayLogs = state.pomoLog.filter(l => l.date === t);
    const todayMins = todayLogs.reduce((s, l) => s + l.minutes, 0);
    const sumEl = document.getElementById('pomoTodaySummary');
    if (sumEl) sumEl.textContent = `Bugün: ${todayMins} dk (${todayLogs.length} tur)`;

    const chartEl = document.getElementById('pomoWeekChart');
    if (chartEl) {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = d.toISOString().slice(0, 10);
        const m = state.pomoLog.filter(l => l.date === k).reduce((s, l) => s + l.minutes, 0);
        days.push({ lbl: k.slice(5), mins: m });
      }
      const maxM = Math.max(120, ...days.map(x => x.mins));
      chartEl.innerHTML = days.map(d => {
        const hPct = Math.max(5, Math.round((d.mins / maxM) * 100));
        return `<div class="week-bar-col">
          <span style="font-size:0.65rem;color:var(--plum);font-weight:700;">${d.mins || ''}</span>
          <div class="week-bar" style="height:${hPct}%;"></div>
          <span class="week-bar-lbl">${d.lbl}</span>
        </div>`;
      }).join('');
    }

    const logEl = document.getElementById('pomoRecentLog');
    if (logEl) {
      const recent = state.pomoLog.slice(-4).reverse();
      logEl.innerHTML = recent.length
        ? '<strong>Son Seanslar:</strong> ' + recent.map(r => `${r.topic} (${r.minutes} dk)`).join(' · ')
        : 'İlk 50 dakikalık turunu başlattığında verilerin burada korunur 🌸';
    }
  }

  function renderFlashcard() {
    const box = document.getElementById('flashcardBox');
    if (!box || !window.ACTIVE_RECALL_DECK) return;
    const card = window.ACTIVE_RECALL_DECK[flashIdx % window.ACTIVE_RECALL_DECK.length];
    if (!flashFlipped) {
      box.innerHTML = `
        <span style="font-size:0.74rem;font-weight:700;color:var(--plum-light);background:var(--bg-soft);padding:3px 10px;border-radius:999px;margin-bottom:10px;">${card.cat}</span>
        <div class="arabic" style="font-size:2rem;text-align:center;color:var(--plum);">${card.ar}</div>
        <div style="font-size:0.78rem;color:var(--muted);margin-top:10px;">Anlamını görmek için karta dokun ✿</div>
      `;
    } else {
      box.innerHTML = `
        <div style="font-weight:700;font-size:1.1rem;color:var(--plum);margin-bottom:8px;">${card.tr}</div>
        <div class="arabic" style="font-size:1.25rem;text-align:center;color:var(--ink);">${card.ex}</div>
      `;
    }
  }

  window.flipFlashcard = function () { flashFlipped = !flashFlipped; renderFlashcard(); };
  window.nextFlashcard = function () { flashIdx = (flashIdx + 1) % window.ACTIVE_RECALL_DECK.length; flashFlipped = false; renderFlashcard(); };

  window.renderPomoStudio = function () {
    document.getElementById('cfgR1').value = state.pomoConfig.rounds[0];
    document.getElementById('cfgR2').value = state.pomoConfig.rounds[1];
    document.getElementById('cfgR3').value = state.pomoConfig.rounds[2];
    document.getElementById('cfgB1').value = state.pomoConfig.breaks[0];
    document.getElementById('cfgB2').value = state.pomoConfig.breaks[1];
    document.getElementById('cfgB3').value = state.pomoConfig.breaks[2];
    document.getElementById('cfgAutoAdv').checked = state.pomoConfig.autoAdvance;
    document.getElementById('cfgSound').checked = state.pomoConfig.soundEnabled;
    updatePomoUI();
    renderPomoStats();
    renderFlashcard();
  };

  function renderExamCountdown() {
    const now = new Date();
    const examDate = new Date('2027-07-03T13:45:00+03:00');
    const appStart = new Date('2027-06-15T00:00:00+03:00');
    const msPerDay = 1000 * 60 * 60 * 24;
    const daysLeft = Math.max(0, Math.ceil((examDate - now) / msPerDay));
    const weeksLeft = Math.max(1, Math.round(daysLeft / 7));
    const appDaysLeft = Math.max(0, Math.ceil((appStart - now) / msPerDay));

    const badgeEl = document.getElementById('countdownDaysBadge');
    if (badgeEl) badgeEl.textContent = `${daysLeft} Gün Kaldı (${weeksLeft} Hafta)`;

    const appEl = document.getElementById('appCountdownText');
    if (appEl) {
      appEl.textContent = appDaysLeft > 0 ? `Başvuruya ${appDaysLeft} gün var` : 'Başvuru dönemi aktif!';
    }

    const paceEl = document.getElementById('countdownPaceBox');
    if (paceEl) {
      const qPerWeek = Math.ceil(1600 / weeksLeft);
      paceEl.innerHTML = `📅 Tempo Önerisi:<br>Haftada ~${qPerWeek} çıkmış soru ile 20 sınavın tamamı yetişir`;
    }
  }

  function init() {
    const examSelect = document.getElementById('examSelect');
    examSelect.innerHTML = window.YDS_EXAMS.map(e => {
      const badge = e.type === 'text' ? '✦ İnteraktif Metin + Analiz' : '📄 Kitapçık';
      return `<option value="${e.id}">${e.title} (${badge})</option>`;
    }).join('');
    examSelect.value = currentExamId;

    document.getElementById('catFilterSelect').innerHTML = `
      <option value="all">Tüm Sorular (1–80)</option>
      <option value="review">📌 Tekrar Kutusu (Yanlışlar)</option>
      <option value="fav">★ Favori Sorularım</option>
      ${window.YDS_CATEGORIES.map(c => `<option value="${c.id}">${c.name} (${c.range[0]}–${c.range[1]})</option>`).join('')}
    `;

    if (window.RETRO_STICKERS) {
      const sL = document.getElementById('stickerLetterLeft');
      const sR = document.getElementById('stickerLetterRight');
      const sK = document.getElementById('stickerCountdownKey');
      if (sL) sL.innerHTML = window.RETRO_STICKERS.quill;
      if (sR) sR.innerHTML = window.RETRO_STICKERS.flower;
      if (sK) sK.innerHTML = window.RETRO_STICKERS.key;
    }

    renderExamCountdown();
    renderLetter();
    if (state.letterSeen) document.getElementById('letterOverlay').classList.add('hidden');
    updateTimerDisplay();
    renderWorkspace();
  }

  window.addEventListener('DOMContentLoaded', init);
})();
