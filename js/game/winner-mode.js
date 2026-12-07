'use strict';

/* Winner Mode (hızlı eşleştirme) */

// Winner Mode süresi (saniye). Kullanıcı isteği 2026-11-24: 8 → 10 sn.
window.WINNER_SURESI = 10;

window.startWinnerMode = function() {
  const ch = window.CHAPTER_DATA[window.gameState.chapterId];
  if (!ch) return window.renderQuestion();
  
  // Prepare items
  const allKeys = Object.keys(ch.items);
  const selectedKeys = window.shuffle(allKeys).slice(0, 6); // 6 pairs for high-speed match
  
  const screen = window.$('screen-winner-mode');
  const container = window.$('winner-match-container');
  const timerBar = window.$('winner-timer-bar');
  const timerText = window.$('winner-timer-text');
  
  window.showScreen('winner-mode');
  // Telefonda 6 çift ekrana sığsın: üst başlık, ilerleme çubuğu ve alt yazı sadece Winner Mode'da gizlenir
  document.body.classList.add('winner-aktif');
  container.innerHTML = '<div class="match-list-grid"><div class="match-list-left"></div><div class="match-list-right"></div></div>';
  
  const leftCol = container.querySelector('.match-list-left');
  const rightCol = container.querySelector('.match-list-right');
  
  const draggables = window.shuffle([...selectedKeys]);
  const targets = window.shuffle([...selectedKeys]);
  let matchesMade = 0;
  let timeLeft = window.WINNER_SURESI;
  
  // Reset Timer UI
  timerText.textContent = String(window.WINNER_SURESI);
  timerBar.parentElement.classList.remove('winner-son-saniyeler');
  timerBar.style.setProperty('--winner-sure', window.WINNER_SURESI + 's'); // çubuk süreyle aynı hızda azalsın
  
  // Önce 1,5 sn'lik "nasıl oynanır" gösterimi (el, ilk resmi doğru kelimeye taşır); süre ondan sonra başlar.
  const GOSTERIM_MS = 1500;
  let feverInterval = null;
  timerBar.parentElement.classList.remove('winner-timer-active');
  const baslatSayac = () => {
    if (bitti) return;
    void timerBar.offsetWidth;
    timerBar.parentElement.classList.add('winner-timer-active');
    feverInterval = setInterval(() => {
      if (window.oyunDuraklatildi) return; // geri tuşu sorusu açıkken süre durur
      timeLeft--;
      timerText.textContent = String(timeLeft);
      // son 3 saniye: sayaç büyür ve titrer
      timerBar.parentElement.classList.toggle('winner-son-saniyeler', timeLeft <= 3);
      timerText.classList.remove('winner-tik'); void timerText.offsetWidth; timerText.classList.add('winner-tik');
      if (timeLeft <= 0) {
        clearInterval(feverInterval);
        endWinnerMode(false);
      }
    }, 1000);
  };
  let bitti = false;
  const sayacGecikme = setTimeout(baslatSayac, GOSTERIM_MS);

  const endWinnerMode = async (won) => {
    if (bitti) return;
    bitti = true;
    clearTimeout(sayacGecikme);
    clearInterval(feverInterval);
    ipucuDurdur();
    
    // Rule: Winner Mode ends with 0 hearts (High Risk)
    window.gameState.hearts = 0;
    window.renderHearts(0);
    
    if (won) {
      const bonus = 100;
      window.gameState.earnedXP += bonus;
      window.showXPFloat(bonus);
      window.showToast('toast-heart', `🏆 MÜKEMMEL! +${bonus} XP Bonus!`);
      // Bonus earnedXP'ye eklendi; bölüm sonunda sunucuya bir kez gönderilir
      // (eskiden burada ayrıca kaydedildiği için iki kez sayılıyordu).
      if (window.SOUNDS.perfect) window.SOUNDS.perfect.play().catch(() => {});
    } else {
      window.showToast('toast-heart', '⏰ Süre bitti!');
    }
    
    const delay = won ? 1500 : 500; // Faster transition if lost/direct pass
    setTimeout(() => {
      document.body.classList.remove('winner-aktif');
      window.showScreen('quiz');
      window.renderQuestion();
    }, delay);
  };

  // Eşleştirme: resmi sürükleyip kelimeye bırak YA DA resme dokun, sonra kelimeye dokun.
  let secili = null; // dokunarak seçilen resmin anahtarı
  const secimiKaldir = () => {
    secili = null;
    leftCol.querySelectorAll('.winner-secili').forEach(e => e.classList.remove('winner-secili'));
    container.classList.remove('winner-secim-var');
  };
  const eslestir = (dragKey, zone) => {
    if (bitti || zone.classList.contains('is-matched')) return;
    const k = zone.dataset.key;
    const d = ch.items[k];
    secimiKaldir();
    if (dragKey === k) {
      zone.classList.add('is-matched');
      zone.textContent = '✅ ' + d.word;
      const dragEl = leftCol.querySelector(`[data-key="${k}"]`);
      if (dragEl) { dragEl.style.visibility = 'hidden'; dragEl.classList.add('winner-eslesti'); }

      // XP Reward: 20 XP per match in Winner Mode
      const xp = 20;
      window.gameState.earnedXP += xp;
      window.showXPFloat(xp);

      matchesMade++;
      window.SOUNDS.pop.play().catch(() => {});
      if (matchesMade === selectedKeys.length) {
        endWinnerMode(true);
      }
    } else {
      window.SOUNDS.wrong.play().catch(() => {});
      zone.classList.remove('winner-yanlis');
      void zone.offsetWidth;
      zone.classList.add('winner-yanlis');
      setTimeout(() => zone.classList.remove('winner-yanlis'), 500);
    }
  };

  draggables.forEach(k => {
    const d = ch.items[k];
    const el = document.createElement('div');
    el.className = 'scene-draggable match-list-item';
    el.draggable = true;
    el.dataset.key = k;
    window.applyVisual(el, d, true, true);

    el.addEventListener('dragstart', e => {
      ipucuDurdur();
      secimiKaldir();
      e.dataTransfer.setData('text/plain', k);
      if (window.playTTS) window.playTTS(d.word);
    });
    el.addEventListener('click', () => {
      if (bitti || el.classList.contains('winner-eslesti')) return;
      ipucuDurdur();
      const ayni = secili === k;
      secimiKaldir();
      if (ayni) return;
      secili = k;
      el.classList.add('winner-secili');
      container.classList.add('winner-secim-var');
    });
    leftCol.appendChild(el);
  });

  targets.forEach(k => {
    const d = ch.items[k];
    const zone = document.createElement('div');
    zone.className = 'match-dropzone list-dropzone';
    zone.textContent = d.word;
    zone.dataset.key = k;

    zone.addEventListener('dragover', e => e.preventDefault());
    zone.addEventListener('dragenter', e => { e.preventDefault(); if (!zone.classList.contains('is-matched')) zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      eslestir(e.dataTransfer.getData('text/plain'), zone);
    });
    zone.addEventListener('click', () => { if (secili) eslestir(secili, zone); });
    rightCol.appendChild(zone);
  });

  // "Nasıl oynanır" gösterimi: bir el, ilk resmin kopyasını doğru kelimenin üstüne taşır.
  let ipucuEl = null, ipucuAnim = null;
  function ipucuDurdur() {
    if (ipucuAnim) { try { ipucuAnim.cancel(); } catch (_) {} ipucuAnim = null; }
    if (ipucuEl) { ipucuEl.remove(); ipucuEl = null; }
  }
  requestAnimationFrame(() => {
    if (bitti) return;
    const kaynak = leftCol.firstElementChild;
    const hedef = kaynak && rightCol.querySelector(`[data-key="${kaynak.dataset.key}"]`);
    if (!kaynak || !hedef || typeof container.animate !== 'function') return;
    const kutu = container.getBoundingClientRect();
    const a = kaynak.getBoundingClientRect(), b = hedef.getBoundingClientRect();
    if (!a.width || !b.width) return;
    ipucuEl = document.createElement('div');
    ipucuEl.className = 'winner-ipucu';
    ipucuEl.setAttribute('aria-hidden', 'true');
    ipucuEl.innerHTML = '<div class="winner-ipucu-resim"></div><span class="winner-ipucu-el">👆</span>';
    const resim = ipucuEl.firstElementChild;
    resim.innerHTML = kaynak.innerHTML;
    resim.style.cssText = kaynak.style.cssText;
    resim.style.width = a.width + 'px';
    resim.style.height = a.height + 'px';
    ipucuEl.style.left = (a.left - kutu.left + container.scrollLeft) + 'px';
    ipucuEl.style.top = (a.top - kutu.top + container.scrollTop) + 'px';
    container.appendChild(ipucuEl);
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    ipucuAnim = ipucuEl.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 0 },
      { transform: 'translate(0,0) scale(1.05)', opacity: 0.9, offset: 0.15 },
      { transform: `translate(${dx}px,${dy}px) scale(0.8)`, opacity: 0.9, offset: 0.75 },
      { transform: `translate(${dx}px,${dy}px) scale(0.8)`, opacity: 0 }
    ], { duration: 1400, iterations: 2, easing: 'ease-in-out' });
    hedef.classList.add('winner-ipucu-hedef');
    ipucuAnim.onfinish = () => { hedef.classList.remove('winner-ipucu-hedef'); ipucuDurdur(); };
    ipucuAnim.oncancel = () => hedef.classList.remove('winner-ipucu-hedef');
  });
};
