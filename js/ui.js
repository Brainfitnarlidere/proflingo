'use strict';
// Security Hardening Version: 1.0.2 - Sync Active Test

window.$ = function(id) { return document.getElementById(id); };
window.show = function(el) { if (el) el.classList.remove('hidden'); };
window.hide = function(el) { if (el) el.classList.add('hidden'); };
window.sanitizeHTML = function(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

window.showScreen = function(name) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(s => {
    s.classList.add('hidden');
    // Force direct style if needed, but class based is cleaner with the new CSS
  });
  
  if (name !== 'winner-mode') document.body.classList.remove('winner-aktif'); // gizlenen başlık geri gelsin
  // Alıştırmalarda arka fon müziği 3'te 1'ine kısılır, menülerde normal düzeyine döner
  const alistirmaEkranlari = ['learn', 'quiz', 'transition', 'winner-mode', 'memory', 'fever', 'mystery', 'falling', 'roadtrip', 'dressup'];
  if (window.muzikDuzeyiAyarla) window.muzikDuzeyiAyarla(alistirmaEkranlari.includes(name) ? 'alistirma' : 'menu');
  const target = window.$(`screen-${name}`);
  if (target) {
    target.classList.remove('hidden');
    // Ensure scroll is at top when switching screens
    target.scrollTop = 0;
  } else {
    console.warn(`Screen not found: screen-${name}`);
  }
};

window.hideAllQuizSections = function() {
  const ids = [
    'quiz-choose-word', 
    'quiz-choose-image', 
    'quiz-listen-choice', 
    'quiz-match-pairs', 
    'quiz-speak-word', 
    'quiz-word-ordering',
    'quiz-memory-match',
    'quiz-falling-visuals',
    'quiz-drag-drop-scene',
    'quiz-matching-list',
    'quiz-paragraf'
  ];
  ids.forEach(id => {
    const el = window.$(id);
    if (el) el.classList.add('hidden');
  });
};

window.slideIdx = 0;

window.showOnboarding = function() {
  window.slideIdx = 0;
  window.updateSlide();
  window.show(window.$('app'));
  window.showScreen('onboarding');
};

window.updateSlide = function() {
  const wrapper = window.$('slides-wrapper');
  if (!wrapper) return;
  const slides = wrapper.querySelectorAll('.slide');
  const offset = -window.slideIdx * 100;
  slides.forEach((s) => {
    s.style.transform = `translateX(${offset}%)`;
  });
  document.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i === window.slideIdx);
  });
  const btnNext = window.$('btn-slide-next');
  if (btnNext) btnNext.textContent = window.slideIdx === 2 ? 'Başlayalım! →' : 'İleri →';
};

window.nextSlide = function(onFinish) {
  if (window.slideIdx < 2) { 
    window.slideIdx++; 
    window.updateSlide(); 
  } else { 
    if (onFinish) onFinish();
  }
};

const AUTH_FORMS = ['form-login', 'form-register', 'form-verify', 'form-forgot', 'form-reset'];

function showAuthForm(id) {
  AUTH_FORMS.forEach(f => (f === id ? window.show : window.hide)(window.$(f)));
  window.clearErrors();
  if (window.updateAuthLang) window.updateAuthLang();
}

window.showLoginForm = function() { window._sonAuthFormu = 'login'; showAuthForm('form-login'); };
window.showRegisterForm = function() { window._sonAuthFormu = 'register'; showAuthForm('form-register'); };
window.showVerifyForm = function() { showAuthForm('form-verify'); };
window.showForgotForm = function() { showAuthForm('form-forgot'); };

// kodla: e-postadaki kod + yeni şifre; kodsuz: e-postadaki linkle gelindi, sadece yeni şifre
// sureDoldu: giriş yapmış kullanıcının şifresi 6 aydan eski, yenilemesi isteniyor ("Daha sonra" seçilebilir)
// zorunlu: şifresi yeni kurallara (8+ karakter, büyük/küçük harf, rakam, işaret) uymuyor, değiştirmeden devam edemez
window.showResetForm = function(kodla, sureDoldu, zorunlu) {
  sureDoldu = !!sureDoldu && !kodla;
  zorunlu = !!zorunlu && sureDoldu;
  if (window.authSifreSuresiModu) window.authSifreSuresiModu(sureDoldu);
  showAuthForm('form-reset');
  const alan = window.$('reset-code-field');
  if (alan) alan.classList.toggle('hidden', !kodla);
  const bilgi = window.$('reset-info');
  if (bilgi) bilgi.textContent = zorunlu
    ? 'Şifre kurallarımız güncellendi. Devam etmek için en az 8 karakterli; en az bir büyük harf, bir küçük harf, bir rakam ve bir noktalama işareti içeren yeni bir şifre belirleyin.'
    : sureDoldu
    ? 'Hesabınızın güvenliği için 6 ayda bir şifrenizi yenilemenizi istiyoruz. Son 3 şifrenizden farklı yeni bir şifre belirleyin.'
    : kodla
      ? 'E-postanıza gelen kodu ve yeni şifrenizi girin.'
      : 'Yeni şifrenizi belirleyin.';
  const baslik = document.querySelector('#form-reset .form-heading');
  if (baslik) baslik.textContent = zorunlu ? 'Şifrenizi Güncelleyin' : sureDoldu ? 'Şifre Yenileme Zamanı' : 'Yeni Şifre Belirle';
  const btn = window.$('btn-reset-confirm');
  if (btn) btn.textContent = sureDoldu ? 'Şifremi Değiştir' : 'Şifreyi Kaydet ve Giriş Yap';
  [['reset-resend-wrap', kodla], ['reset-back-wrap', !sureDoldu], ['reset-later-wrap', sureDoldu && !zorunlu]].forEach(([id, goster]) => {
    const el = window.$(id);
    if (el) el.classList.toggle('hidden', !goster);
  });
};

window.clearErrors = function() {
  ['login-error', 'reg-error', 'verify-error', 'forgot-error', 'reset-error'].forEach(id => {
    const el = window.$(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  });
  document.querySelectorAll('.field input').forEach(i => i.classList.remove('invalid'));
};

window.showError = function(elId, msg) {
  const el = window.$(elId);
  if (el) {
    el.textContent = msg; 
    el.classList.remove('hidden');
  }
};

window.updateUserUI = function(user) {
  if (!user) return;
  const initial = (user.name || '?')[0].toUpperCase();
  if (window.$('user-initial')) window.$('user-initial').textContent = initial;
  if (window.$('drawer-initial')) window.$('drawer-initial').textContent = initial;
  if (window.$('drawer-name')) window.$('drawer-name').textContent = user.name;
  if (window.$('drawer-email')) window.$('drawer-email').textContent = user.email;
  if (window.$('greeting-name')) window.$('greeting-name').textContent = user.name.split(' ')[0];
  if (window.$('home-xp')) window.$('home-xp').textContent = user.xp || 0;
  if (window.$('home-streak')) window.$('home-streak').textContent = user.streak || 0;
  if (window.$('h-streak')) window.$('h-streak').textContent = user.streak || 0;
  if (window.$('d-xp')) window.$('d-xp').textContent = user.xp || 0;
  if (window.$('d-streak')) window.$('d-streak').textContent = user.streak || 0;
  if (window.$('d-hearts')) window.$('d-hearts').textContent = user.hearts || 5;
};

window.showHeader = function() { window.show(window.$('app-header')); };

// Admin hesapları: bütün bölümler kilitsiz görünür. İlerleme verisi değişmez.
window.ADMIN_EPOSTALARI = ['berkeryildizsahan@gmail.com'];
window.adminMi = function(user) {
  const eposta = ((user && user.email) || '').trim().toLowerCase();
  return !!eposta && window.ADMIN_EPOSTALARI.includes(eposta);
};

window.renderHome = function(user, state, onStartChapter) {
  if (window.UsageManager) window.UsageManager.endSession();
  if (user) window.updateUserUI(user);
  window.showHeader();
  window.hide(window.$('btn-back'));
  window.hideProgressUI();
  window.showScreen('home');

  const completed = window.dilinBitenBolumleri ? window.dilinBitenBolumleri(user) : (user ? (user.completedChapters || []) : []);
  const adminMi = window.adminMi(user); // admin hesabında bütün bölümler açık
  // Seviye sınavında geçilen bölümler (js/seviye-testi.js): o bölüme kadar hepsi ve bir sonraki açık
  const gecilen = (user && window.seviyeGecilenBolum) ? (window.seviyeGecilenBolum(user) || 0) : 0;
  let maxUnlocked = 1;
  window.CHAPTERS.forEach((ch, idx) => {
    if (idx === 0 || completed.includes(window.CHAPTERS[idx - 1].id) || window.CHAPTERS[idx - 1].id <= gecilen) {
      maxUnlocked = ch.id;
    }
  });

  let page = state.homePage;
  if (page === undefined || page === null) {
    page = Math.ceil(maxUnlocked / 7);
    state.homePage = page;
  }

  const journey = window.$('journey');
  if (!journey) return;

  Array.from(journey.children).forEach(child => {
    if (!child.classList.contains('journey-path-svg')) {
      child.remove();
    }
  });

  const startIndex = (page - 1) * 7;
  const endIndex = page * 7;
  const currentChapters = window.CHAPTERS.slice(startIndex, endIndex);

  currentChapters.forEach((ch, i) => {
    const globalIdx = startIndex + i;
    const isUnlocked = adminMi || (globalIdx === 0) || completed.includes(window.CHAPTERS[globalIdx - 1].id) || window.CHAPTERS[globalIdx - 1].id <= gecilen;
    const isCompleted = completed.includes(ch.id);
    const isActive = isUnlocked && !isCompleted && !(ch.id <= gecilen); // geçilenler açık ama sıradaki değil
    const isLocked = !isUnlocked;

    const pos = window.MAP_POSITIONS[i] || { top: '50%', left: '50%' };
    const pin = document.createElement('div');
    pin.className = 'map-pin';
    if (isActive) pin.classList.add('is-active');
    else if (isUnlocked) pin.classList.add('is-unlocked');

    pin.style.top = pos.top;
    pin.style.left = pos.left;
    pin.textContent = isLocked ? '🔒' : (isCompleted ? '⭐' : ch.id);

    const label = document.createElement('div');
    label.className = `pin-label ${isLocked ? 'pin-label-locked' : ''}`;
    label.style.top = `calc(${pos.top} + 30px)`;
    label.style.left = pos.left;
    label.textContent = ch.name;

    if (!isLocked) {
      pin.addEventListener('click', () => {
        if (onStartChapter) onStartChapter(ch.id);
      });
    } else {
      pin.addEventListener('click', () => {
        window.showToast('toast-heart', '🔒 Bu bölüm henüz kilitli!');
        window.SOUNDS.wrong.currentTime = 0;
        window.SOUNDS.wrong.play().catch(() => { });
      });
    }

    journey.appendChild(pin);
    journey.appendChild(label);
  });

  window.renderPagination(page, state, (newPage) => {
    state.homePage = newPage;
    window.renderHome(user, state, onStartChapter);
  });
};

window.renderPagination = function(page, state, onPageChange) {
  let paginationContainer = window.$('home-pagination');
  if (!paginationContainer) {
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'home-pagination';
    paginationContainer.className = 'home-pagination';
    paginationContainer.style.display = 'flex';
    paginationContainer.style.justifyContent = 'center';
    paginationContainer.style.gap = '20px';
    paginationContainer.style.marginTop = '20px';
    paginationContainer.style.zIndex = '10';
    paginationContainer.style.position = 'relative';
    const homeScreen = window.$('screen-home');
    if (homeScreen) homeScreen.appendChild(paginationContainer);
  }
  paginationContainer.innerHTML = '';
  const totalPages = Math.ceil(window.CHAPTERS.length / 7);
  const btnPrev = document.createElement('button');
  btnPrev.textContent = page > 1 ? `◀ ${(page - 2) * 7 + 1}-${(page - 1) * 7} Bölümler` : '◀ Önceki';
  btnPrev.className = 'btn-primary';
  btnPrev.style.padding = '10px 15px';
  btnPrev.style.fontSize = '0.9rem';
  btnPrev.style.borderRadius = 'var(--r-md)';
  if (page <= 1) {
    btnPrev.style.opacity = '0.5';
    btnPrev.style.pointerEvents = 'none';
  } else {
    btnPrev.onclick = () => onPageChange(page - 1);
  }
  paginationContainer.appendChild(btnPrev);
  const btnNext = document.createElement('button');
  const nextStart = page * 7 + 1;
  const nextEnd = Math.min((page + 1) * 7, window.CHAPTERS.length);
  btnNext.textContent = page < totalPages ? `${nextStart}-${nextEnd} Bölümler ▶` : 'Sonraki ▶';
  btnNext.className = 'btn-primary';
  btnNext.style.padding = '10px 15px';
  btnNext.style.fontSize = '0.9rem';
  btnNext.style.borderRadius = 'var(--r-md)';
  if (page >= totalPages) {
    btnNext.style.opacity = '0.5';
    btnNext.style.pointerEvents = 'none';
  } else {
    btnNext.onclick = () => onPageChange(page + 1);
  }
  paginationContainer.appendChild(btnNext);
};

window.renderHearts = function(hearts) {
  const el = window.$('hearts-display');
  if (!el) return;
  el.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const sp = document.createElement('span');
    sp.className = 'heart-icon' + (i >= hearts ? ' empty' : '');
    sp.textContent = '❤️';
    el.appendChild(sp);
  }
  if (window.$('d-hearts')) window.$('d-hearts').textContent = hearts;
};

window.showToast = function(id, msg) {
  const t = window.$(id);
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
};

window.setProgress = function(cur, total) {
  const fill = window.$('progress-bar-fill');
  const text = window.$('progress-text');
  if (fill) fill.style.width = `${(cur / total) * 100}%`;
  if (text) text.textContent = `${cur}/${total}`;
};

window.setPhase = function(phase, state) {
  const el = window.$('phase-indicator');
  if (!el) return;
  const ch = window.CHAPTER_DATA[state.chapterId];
  if (ch && ch.batches) {
    const n = state.currentBatch + 1, t = ch.batches.length;
    el.textContent = phase === 'learn' ? `Set ${n}/${t} — Öğrenme` : `Set ${n}/${t} — Quiz!`;
  } else {
    el.textContent = phase === 'learn' ? `Öğrenme` : `Quiz!`;
  }
  window.show(el);
};

window.showProgressUI = function() { window.show(window.$('progress-bar-container')); };
window.hideProgressUI = function() { window.hide(window.$('progress-bar-container')); window.hide(window.$('phase-indicator')); };

window.showXPFloat = function(amount) {
  const el = document.createElement('div');
  el.className = `xp-float ${amount >= 0 ? 'xp-gain' : 'xp-loss'}`;
  el.textContent = amount >= 0 ? `+${amount} XP` : `${amount} XP`;
  el.style.top = '100px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
};

window.renderLearnCard = function(state) {
  const ch = window.CHAPTER_DATA[state.chapterId];
  const batch = ch.batches[state.currentBatch];
  const key = batch[state.cardIndex];
  const data = ch.items[key];
  const vis = window.$('flashcard-visual-static');
  if (!vis) return;
  if (data.isCalendar) {
    vis.style.backgroundImage = 'none';
    vis.style.backgroundColor = 'transparent';
    vis.style.border = 'none';
    vis.style.boxShadow = 'none';
    vis.style.fontSize = 'inherit';
    const noText = (state.chapterId === 38 || state.chapterId === 39 || state.chapterId === 41);
    vis.innerHTML = window.renderCalendarLeaf(data.dayIndex, data.word, noText);
    vis.style.display = 'flex';
    vis.style.alignItems = 'center';
    vis.style.justifyContent = 'center';
  } else if (data.isMonth) {
    vis.style.backgroundImage = 'none';
    vis.style.backgroundColor = 'transparent';
    vis.style.border = 'none';
    vis.style.boxShadow = 'none';
    vis.style.fontSize = 'inherit';
    const noText = (state.chapterId === 38 || state.chapterId === 39 || state.chapterId === 41);
    vis.innerHTML = window.renderMonthLeaf(data.word, data.monthIndex, noText);
    vis.style.display = 'flex';
    vis.style.alignItems = 'center';
    vis.style.justifyContent = 'center';
  } else if (data.image) {
    vis.style.backgroundImage = `url(${data.image})`;
    vis.style.backgroundSize = 'contain';
    vis.style.backgroundPosition = 'center';
    vis.style.backgroundRepeat = 'no-repeat';
    vis.style.backgroundColor = 'transparent';
    vis.style.border = data.border ? '4px solid #BDBDBD' : '4px solid rgba(0,0,0,.04)';
    vis.textContent = '';
    vis.innerHTML = '';
  } else {
    vis.innerHTML = '';
    vis.style.backgroundImage = 'none';
    vis.style.backgroundColor = data.color || '#F5F5F5';
    vis.style.border = '4px solid rgba(0,0,0,.04)';
    vis.textContent = data.emoji || '';
    vis.style.display = 'flex';
    vis.style.alignItems = 'center';
    vis.style.justifyContent = 'center';
    vis.style.fontSize = '80px';
  }
  const wordEl = window.$('flashcard-word-static');
  const counterEl = window.$('card-counter');
  if (wordEl) {
    if (ch.isQAMode) {
      wordEl.innerHTML = `<div style="font-size:0.9em;color:var(--text-light);margin-bottom:5px;">${data.word}</div><div style="font-weight:bold;color:var(--primary);">${data.sentence}</div>`;
    } else {
      wordEl.textContent = data.word;
    }
  }
  if (counterEl) counterEl.textContent = `${state.cardIndex + 1} / ${batch.length}`;
  window.setProgress(state.cardIndex + 1, batch.length);
  const btnPrev = window.$('btn-prev-card');
  const btnNext = window.$('btn-next-card');
  if (btnPrev) btnPrev.style.display = state.cardIndex === 0 ? 'none' : 'flex';
  if (btnNext) btnNext.textContent = state.cardIndex === batch.length - 1 ? 'Quiz Başlat' : 'İleri →';
  
  if (ch.isQAMode) {
    window.playSlow(data.word + " ... " + data.sentence);
  } else if (ch.isRepeatMode || ch.isSentenceMode) {
    window.playSlow(data.word);
  } else {
    if (window.playTTS) setTimeout(() => window.playTTS(data.word || data.sentence), 100);
  }

  const btnRepeatWord = window.$('btn-speak-word');
  if (btnRepeatWord) {
    btnRepeatWord.onclick = () => {
      if (ch.isQAMode) {
        if ([33, 34, 38, 39, 40, 41, 42].includes(state.chapterId)) {
          window.playNativeTTS(data.word, { gender: 'male' });
          setTimeout(() => {
            window.playNativeTTS(data.sentence, { gender: 'female' });
          }, window.cevapBeklemesi ? window.cevapBeklemesi(data.word) : 2000);
        } else {
          window.playSlow(data.word + " ... " + data.sentence);
        }
      } else {
        window.playTTS(data.word || data.sentence);
      }
    };
  }
};

window.showTransitionScreen = function(state) {
  const ch = window.CHAPTER_DATA[state.chapterId];
  // Geçiş metni eksikse (yeni bölümlerde unutulabilir) varsayılanla devam et, oyun takılmasın
  const t = (ch.transitions && ch.transitions[state.currentBatch]) ||
    { icon: '⭐', title: 'Harika!', subtitle: 'Bu bölümü bitirdin, devam edelim!', next: 'Set ' + (state.currentBatch + 2) };
  const tot = state.quizCorrect + state.quizWrong;
  const pct = tot > 0 ? Math.round((state.quizCorrect / tot) * 100) : 0;
  if (window.$('transition-icon')) window.$('transition-icon').textContent = t.icon;
  if (window.$('transition-title')) window.$('transition-title').textContent = t.title;
  if (window.$('transition-subtitle')) window.$('transition-subtitle').textContent = t.subtitle;
  const scoreEl = window.$('transition-score');
  if (scoreEl) {
    scoreEl.innerHTML = `
      <p>Bu quiz: <strong>${pct}%</strong> doğru (${state.quizCorrect}/${tot})</p>
      <small>Sıradaki: <strong>${t.next}</strong></small>
    `;
  }
  window.hideProgressUI();
  window.showScreen('transition');
};

window.showFinalResults = function(state) {
  const correct = state.allCorrect, wrong = state.allWrong, total = correct + wrong;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const ch = window.CHAPTER_DATA[state.chapterId] || {};
  const chMeta = window.CHAPTERS.find(c => c.id === state.chapterId);
  if (window.$('stat-percentage')) window.$('stat-percentage').textContent = `${pct}%`;
  if (window.$('stat-correct')) window.$('stat-correct').textContent = correct;
  if (window.$('stat-wrong')) window.$('stat-wrong').textContent = wrong;
  if (window.$('stat-total')) window.$('stat-total').textContent = total;
  if (window.$('results-icon')) window.$('results-icon').textContent = pct >= 80 ? '🏆' : pct >= 60 ? '🎉' : '💪';
  if (window.$('results-title')) window.$('results-title').textContent = pct >= 80 ? 'Mükemmel!' : pct >= 60 ? 'Harika iş!' : 'Devam et!';
  const chapterLabel = chMeta?.name ? `"${chMeta.name}"` : 'bu bölüm';
  let subtitle = `${pct}% doğruluk — ${chapterLabel} bölümünü tamamladın!`;
  
  // Custom Phase Completion messages
  if (pct >= 80) {
    if (state.chapterId === 7) subtitle = "Tebrikler! Phase 1 (Temel Kavramlar) Tamamlandı! 🏆";
    else if (state.chapterId === 14) subtitle = "Tebrikler! Phase 2 (Gelişmiş Kelimeler) Tamamlandı! 🏆";
    else if (state.chapterId === 21) subtitle = "Harika! Phase 3 Tamamlandı! 🏆";
    else if (state.chapterId === 28) subtitle = "Mükemmel! Phase 4 (Cümle Yapıları) Tamamlandı! 🏆";
    else if (state.chapterId === 35) subtitle = "Efsane! Phase 5 (Diyaloglar) Tamamlandı! 🏆";
    else if (state.chapterId === 41) subtitle = "BÜYÜK BAŞARI! Tüm İngilizce Yolculuğunu Tamamladın! 👑🎉";
  }
  
  if (pct < 80 && pct >= 60) subtitle = `${pct}% doğruluk — ${chapterLabel} bölümünde iyi gidiyorsun!`;
  else if (pct < 60) subtitle = `${pct}% doğruluk — ${chapterLabel} bölümünde tekrar dene!`;
  if (window.$('results-subtitle')) window.$('results-subtitle').textContent = subtitle;
  const circ = 327;
  const ring = window.$('stat-ring-fill');
  if (ring) {
    ring.style.strokeDashoffset = circ;
    setTimeout(() => { ring.style.strokeDashoffset = circ - (pct / 100) * circ; }, 300);
  }
  const unlockEl = window.$('results-unlock');
  if (unlockEl) { if (pct >= 80) window.show(unlockEl); else window.hide(unlockEl); }
  window.hideProgressUI();
  window.showScreen('results');
};

window.openDrawer = function() {
  const d = window.$('profile-drawer');
  if (d) {
    d.classList.add('open');
    d.classList.remove('hidden');
    window.drawerPaneliAc('ana');
  }
};

// Profil çekmecesi menüsü: ana görünüm + Kişisel Bilgilerim / Şifre Değiştir / Onaylarım
const DRAWER_PANELLER = { ana: 'Profil', bilgiler: 'Kişisel Bilgilerim', sifre: 'Şifre Değiştir', onaylar: 'Onaylarım' };
window.drawerPaneliAc = function(ad) {
  if (!DRAWER_PANELLER[ad]) ad = 'ana';
  Object.keys(DRAWER_PANELLER).forEach(k => {
    const el = window.$('drawer-' + k);
    if (el) (k === ad ? window.show : window.hide)(el);
  });
  const baslik = window.$('drawer-baslik');
  if (baslik) baslik.textContent = DRAWER_PANELLER[ad];
  const geri = window.$('btn-drawer-geri');
  if (geri) (ad === 'ana' ? window.hide : window.show)(geri);
  document.querySelectorAll('#profile-drawer .form-error, #drawer-kampanya-not, #drawer-whatsapp-not, #drawer-reklam-not').forEach(el => {
    window.hide(el); el.classList.remove('basarili');
  });
  const govde = document.querySelector('#profile-drawer .drawer-body');
  if (govde) govde.scrollTop = 0;
  if (ad === 'bilgiler') {
    const u = (window.getCurrentUser && window.getCurrentUser()) || {};
    if (window.$('profil-ad')) window.$('profil-ad').value = u.name && u.name !== 'Kullanıcı' ? u.name : '';
    if (window.$('profil-eposta')) window.$('profil-eposta').value = u.email || '';
    if (window.$('profil-telefon')) window.$('profil-telefon').value = window.telefonBicimle(u.phone || '');
  } else if (ad === 'sifre') {
    ['profil-sifre-mevcut', 'profil-sifre-yeni', 'profil-sifre-tekrar'].forEach(id => {
      const el = window.$(id); if (el) { el.value = ''; el.type = 'password'; }
    });
  } else if (ad === 'onaylar') {
    window.onaylariGoster();
  }
};
window.drawerPanelinde = function() {
  const ana = window.$('drawer-ana');
  return !!(ana && ana.classList.contains('hidden'));
};

// 05XXXXXXXXX → 05XX XXX XX XX
window.telefonBicimle = function(deger) {
  const r = String(deger || '').replace(/\D/g, '').substring(0, 11);
  let f = '';
  for (let i = 0; i < r.length; i++) { if (i === 4 || i === 7 || i === 9) f += ' '; f += r[i]; }
  return f;
};

function onayTarihi(iso) {
  if (!iso) return '';
  const t = new Date(iso);
  if (isNaN(t)) return '';
  return t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Zorunlu onaylar işaretli ve kilitli; kampanya e-postası açılıp kapatılabilir
window.onaylariGoster = async function() {
  const liste = window.$('onay-listesi');
  const o = window.onaylariGetir ? await window.onaylariGetir() : {};
  const tarih = onayTarihi(o.kayitTarihi);
  const alt = tarih ? `Kayıt olurken kabul edildi · ${tarih}` : 'Kayıt olurken kabul edildi';
  const satirlar = [
    { ad: 'Kullanım Koşulları', link: 'kullanim-kosullari.html', alt },
    { ad: 'KVKK Aydınlatma Metni', link: 'kvkk.html', alt: tarih ? `Kayıt olurken okundu ve anlaşıldı · ${tarih}` : 'Kayıt olurken okundu ve anlaşıldı' },
    { ad: 'Gizlilik Politikası', link: 'gizlilik.html', alt: 'Kayıt olurken bilgilendirildi' },
    { ad: 'Çerez Politikası', link: 'cerez.html', alt: 'Zorunlu çerezler; Meta Pixel yalnızca onayınızla' }
  ];
  if (liste) {
    liste.innerHTML = satirlar.map((s, i) => `
      <li class="onay-satir">
        <input type="checkbox" id="onay-zorunlu-${i}" checked disabled aria-label="${s.ad}: onaylandı, kaldırılamaz">
        <span class="onay-metin">
          <a href="${s.link}" target="_blank" rel="noopener" class="onay-link">${s.ad}</a>
          <small class="onay-tarih">${s.alt}</small>
        </span>
        <span class="onay-kilit" title="Zorunlu onay, kaldırılamaz" aria-hidden="true">🔒</span>
      </li>`).join('');
  }
  const kutu = window.$('drawer-kampanya');
  if (kutu) kutu.checked = !!o.kampanya;
  window.kampanyaTarihiYaz(o.kampanya, o.kampanya ? o.kampanyaOnayTarihi : o.kampanyaRetTarihi);
  const wa = window.$('drawer-whatsapp');
  if (wa) wa.checked = !!o.whatsapp;
  window.whatsappTarihiYaz(o.whatsapp, o.whatsapp ? o.whatsappOnayTarihi : o.whatsappRetTarihi);
};
window.whatsappTarihiYaz = function(acik, iso) {
  const el = window.$('whatsapp-onay-tarih');
  if (!el) return;
  const t = onayTarihi(iso);
  el.textContent = acik ? (t ? `İzin verildi · ${t}` : 'İzin verildi') : (t ? `Kapatıldı · ${t}` : 'İzin verilmedi');
};
window.kampanyaTarihiYaz = function(acik, iso) {
  const el = window.$('kampanya-onay-tarih');
  if (!el) return;
  const t = onayTarihi(iso);
  el.textContent = acik ? (t ? `İzin verildi · ${t}` : 'İzin verildi') : (t ? `Kapatıldı · ${t}` : 'İzin verilmedi');
};
window.closeDrawer = function() {
  const d = window.$('profile-drawer');
  if (d) {
    d.classList.remove('open');
    d.classList.add('hidden');
  }
};

window.renderCalendarLeaf = function(dayIndex, dayName, noText = false) {
  const dil = window.hedefDil ? window.hedefDil() : 'en';
  const labels = ({ it: ['L','M','M','G','V','S','D'], de: ['M','D','M','D','F','S','S'] })[dil] || ['M','T','W','T','F','S','S'];
  const mart = ({ it: 'MARZO', de: 'MÄRZ' })[dil] || 'MARCH';
  let gridHtml = '';
  labels.forEach(l => gridHtml += `<div class="cal-day-label">${l}</div>`);
  for(let i=1; i<=31; i++) {
    const isHighlight = (i === (dayIndex + 1)); 
    gridHtml += `<div class="cal-date ${isHighlight ? 'highlight' : ''}">${i}</div>`;
  }
  return `
    <div class="calendar-leaf">
      ${noText ? '' : `<div class="calendar-top">${dayName}</div>`}
      <div class="calendar-grid">${gridHtml}</div>
      ${noText ? '' : `<div class="calendar-bottom">${mart}</div>`}
    </div>
  `;
};

window.renderMonthLeaf = function(english, monthIndex, noText = false) {
  const months = ({
    it: ['GEN','FEB','MAR','APR','MAG','GIU','LUG','AGO','SET','OTT','NOV','DIC'],
    de: ['JAN','FEB','MÄR','APR','MAI','JUN','JUL','AUG','SEP','OKT','NOV','DEZ']
  })[window.hedefDil ? window.hedefDil() : 'en'] || ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  let gridHtml = '';
  months.forEach((m, idx) => {
    const isHighlight = (idx === monthIndex);
    gridHtml += `<div class="month-grid-item ${isHighlight ? 'highlight' : ''}">${m}</div>`;
  });
  return `
    <div class="month-leaf-full">
      ${noText ? '' : `<div class="month-top-full">${english}</div>`}
      <div class="month-grid-full">${gridHtml}</div>
    </div>
  `;
};

window.showLimitScreen = function() {
  window.showScreen('limit');
};

window.renderMarket = function() {
  const user = window.getCurrentUser();
  if (!user) return;
  
  if (window.$('m-xp')) window.$('m-xp').textContent = user.xp || 0;
  
  const container = window.$('market-items');
  if (!container) return;
  
  container.innerHTML = '';
  
  const ownedIds = (user.rewards || []).map(r => r.id);
  
  window.REWARDS.forEach(item => {
    const isOwned = ownedIds.includes(item.id);
    const canAfford = (user.xp || 0) >= item.price;
    
    const card = document.createElement('div');
    card.className = 'market-item';
    card.innerHTML = `
      <div class="mi-icon">${item.icon}</div>
      <div class="mi-info">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
      </div>
      <div class="mi-action">
        <button class="btn-buy ${isOwned ? 'owned' : ''}" 
                data-id="${item.id}" 
                ${(!canAfford && !isOwned) ? 'disabled' : ''}>
          ${isOwned ? 'Alındı ✓' : `${item.price.toLocaleString()} XP`}
        </button>
      </div>
    `;
    container.appendChild(card);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  const btnLimitClose = window.$('btn-limit-close');
  if (btnLimitClose) {
    btnLimitClose.onclick = () => {
      window.showScreen('home');
    };
  }

  // Market entry
  const btnOpenMarket = window.$('btn-open-market');
  if (btnOpenMarket) {
    btnOpenMarket.onclick = () => {
      window.closeDrawer();
      setTimeout(() => {
        window.renderMarket();
        window.showScreen('market');
      }, 300); // Wait for drawer close animation
    };
  }

  const btnMarketBack = window.$('btn-market-back');
  if (btnMarketBack) {
    btnMarketBack.onclick = () => {
      window.showScreen('home');
    };
  }

  // Market purchases (delegation)
  const marketItems = window.$('market-items');
  if (marketItems) {
    marketItems.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-buy');
      if (!btn || btn.disabled || btn.classList.contains('owned')) return;
      
      const rewardId = btn.dataset.id;
      const reward = window.REWARDS.find(r => r.id === rewardId);
      
      btn.disabled = true;
      const res = reward ? await window.redeemReward(reward) : { error: 'Ödül bulunamadı.' };
      btn.disabled = false;
      if (!res.error) {
        window.showToast('toast-heart', `🎉 ${reward.name} başarıyla alındı!`);
        window.renderMarket();
        const user = window.getCurrentUser();
        if (user) window.updateUserUI(user);
        
        // Play success sound
        if (window.SOUNDS && window.SOUNDS.correct) {
          window.SOUNDS.correct.currentTime = 0;
          window.SOUNDS.correct.play().catch(() => {});
        }
      } else {
        window.showToast('toast-heart', '❌ ' + res.error);
      }
    });
  }
});

