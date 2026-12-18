'use strict';
// Takılma bekçisi (2026-12-14). Sürükle-bırak / eşleştirme sorularında (sahneye yerleştir,
// 10'lu liste, eşleştirme, hafıza oyunu) "yerleştirilecek parça kalmadı ama soru bitmedi"
// durumu bir daha kullanıcıyı kilitlemesin diye her saniye bakar. Böyle bir durum 9 saniye
// sürerse (correctAns'ın kendi 6 sn emniyetinden sonra) soruyu doğru sayıp geçer ve olayı
// sorun kaydına yazar. Parçalar kaydırma alanının görünmeyen yerinde kaldıysa en üste kaydırır.
(function () {
  const COKLU = ['drag-drop-scene', 'matching-list-10', 'match-pairs', 'memory-match'];
  const BEKLE_MS = 9000;
  let izlenen = null; // { q, sifirAn }

  function gorunur(el) {
    if (!el || el.style.display === 'none' || el.style.visibility === 'hidden') return false;
    if (el.dataset && el.dataset.yerlesti === '1') return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && el.offsetParent !== null;
  }

  // Aktif sorudaki, kullanıcının daha yerleştirebileceği parça sayısı (bilinmiyorsa null)
  window.kalanParcaSayisi = function (q) {
    if (!q) return null;
    let secici = null, kok = null;
    if (q.type === 'drag-drop-scene') { kok = document.getElementById('scene-parts'); secici = '.scene-draggable'; }
    else if (q.type === 'matching-list-10') { kok = document.getElementById('quiz-matching-list'); secici = '[draggable="true"]'; }
    else if (q.type === 'match-pairs') { kok = document.getElementById('quiz-match-pairs'); secici = '[draggable="true"]'; }
    else if (q.type === 'memory-match') { kok = document.getElementById('quiz-memory-match'); secici = '.memory-word-option'; }
    if (!kok || kok.closest('.hidden')) return null;
    return Array.from(kok.querySelectorAll(secici)).filter(gorunur).length;
  };

  function quizAcik() {
    const el = document.getElementById('screen-quiz');
    return el && !el.classList.contains('hidden');
  }

  function kontrol() {
    const gs = window.gameState;
    if (!gs || !quizAcik() || window.oyunDuraklatildi) { izlenen = null; return; }
    const q = gs.questions && gs.questions[gs.qIndex];
    if (!q || !COKLU.includes(q.type)) { izlenen = null; return; }

    // Sahne: kalan parçalar kaydırma alanında görünmüyorsa başa kaydır
    if (q.type === 'drag-drop-scene') {
      const sb = document.getElementById('scene-parts');
      const ilk = sb && Array.from(sb.querySelectorAll('.scene-draggable')).find(gorunur);
      if (ilk && (ilk.offsetTop - sb.offsetTop + ilk.offsetHeight > sb.scrollTop + sb.clientHeight || ilk.offsetTop - sb.offsetTop < sb.scrollTop)) sb.scrollTop = 0;
    }

    const kalan = window.kalanParcaSayisi(q);
    if (kalan !== 0) { izlenen = null; return; }
    if (!izlenen || izlenen.q !== q) { izlenen = { q, sifirAn: Date.now() }; return; }
    if (Date.now() - izlenen.sifirAn < BEKLE_MS || q._bekciGecti) return;
    q._bekciGecti = true;
    console.warn('[Bekçi] parça kalmadı ama soru bitmedi, geçiliyor:', q.type);
    if (window.sorunKaydi) window.sorunKaydi('bekci-gecti', q.type + ' #' + gs.qIndex);
    if (window.sorunOtomatikGonder) window.sorunOtomatikGonder('bekci: ' + q.type);
    if (gs.questions[gs.qIndex] === q) window.correctAns(null, 'bekci');
  }

  window.__takilmaBekcisiKontrol = kontrol; // testler için
  setInterval(kontrol, 1000);
})();
