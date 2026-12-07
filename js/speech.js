'use strict';

window.SOUNDS = {
  correct: new Audio('audio/correct.wav'),
  wrong: new Audio('audio/wrong.wav'),
  complete: new Audio('audio/complete.wav'),
  pop: new Audio('audio/pop.wav'),
  feverBg: new Audio('audio/fever_bgm.wav'),
  bgm: new Audio('audio/arka_fon.mp3') // kısık sesli arka fon müziği (mozart.ogg bozuktu)
};

window.isBgmPlaying = true;
window.audioUnlocked = false;

// Efekt ses düzeyleri. Doğru cevap sesi okumaların yanında çok baskın kalıyordu (Berker,
// 2026-12-02): kısıldı. iPhone'da volume çalışmaz, orada aynı düzeyler Web Audio kazancıyla verilir.
window.EFEKT_DUZEYI = { complete: 0.3, correct: 0.05, wrong: 0.12, pop: 0.15, feverBg: 0.2 }; // 2026-12-02: doğru sesi daha da kısıldı
window.SOUNDS.complete.volume = window.EFEKT_DUZEYI.complete;
window.SOUNDS.correct.volume = window.EFEKT_DUZEYI.correct;
window.SOUNDS.wrong.volume = window.EFEKT_DUZEYI.wrong;
window.SOUNDS.pop.volume = window.EFEKT_DUZEYI.pop;
window.SOUNDS.feverBg.loop = false;
window.SOUNDS.feverBg.volume = 0.20;
window.SOUNDS.bgm.loop = true;
window.SOUNDS.bgm.volume = 0.05;

// Arka fon müziğinin ses düzeyi: menülerde kısık, alıştırmalarda (ders, soru, oyun) bunun 3'te 1'i.
// Kullanıcı isteği 2026-11-29. Ekran değişince ui.js showScreen çağırır.
window.MUZIK_DUZEYI = { menu: 0.05, alistirma: 0.05 / 3 };
window._muzikModu = 'menu';
window.muzikDuzeyiAyarla = function(mod) {
  if (mod) window._muzikModu = mod;
  const v = window.MUZIK_DUZEYI[window._muzikModu] || window.MUZIK_DUZEYI.menu;
  if (window._bgmKazanc) {            // iPhone/iPad: düzey Web Audio kazancıyla
    window._bgmKazanc.gain.value = v;
    window.SOUNDS.bgm.volume = 1;
  } else {
    window.SOUNDS.bgm.volume = v;
  }
};

window.toggleBGM = function(btnId) {
  const btn = document.getElementById(btnId);
  if (window.isBgmPlaying) {
    window.SOUNDS.bgm.pause();
    window.isBgmPlaying = false;
    if (btn) btn.style.opacity = '0.5';
  } else {
    window.SOUNDS.bgm.play().catch(() => { });
    window.isBgmPlaying = true;
    if (btn) btn.style.opacity = '1';
  }
};

window.unlockAudio = function(e) {
  if (window.audioUnlocked) return;
  // Android Chrome'da touchstart ses izni vermez: kilit orada açılamaz ama "açıldı" sayılıp
  // dinleyiciler kalkıyordu, okumalar hiç çalmıyordu. Dokunuşun ardından gelen click'i bekle.
  if (e && e.type === 'touchstart') return;
  Object.values(window.SOUNDS).forEach(snd => {
    // Müzik aşağıda zaten başlatılıyor; kilit açma onu çalar çalmaz durduruyordu (müzik hiç başlamıyordu)
    if (snd === window.SOUNDS.bgm && window.isBgmPlaying) return;
    // iPhone/iPad'de ses düzeyi (volume) değiştirilemez, hep tamdır: volume = 0 ile açılan kilit
    // ilk dokunuşta bütün efektleri yüksek sesle çaldırıyordu. Sessiz açmak için muted kullanılır.
    snd.muted = true;
    snd.play().then(() => {
      snd.pause();
      snd.currentTime = 0;
      snd.muted = false;
      // (Burada efektler eskiden 0,8-0,9'a yükseltiliyordu; doğru sesi bu yüzden çok yüksekti.)
      window.muzikDuzeyiAyarla();
    }).catch(() => { snd.muted = false; });
  });
  // Safari ve telefonlarda konuşma motoru ilk dokunuşta açılmazsa sonraki otomatik
  // okumalar sessizce engellenebilir: sessiz bir cümleyle kilidi aç.
  try {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch (e) {}
  // Hızlı oynatıcının (Web Audio) kilidini ilk dokunuşta aç
  try { const c = sesBaglami(); if (c && c.state !== 'running') c.resume().catch(() => {}); } catch (e) {}
  // Kayıt oynatıcısının kilidini de ilk dokunuşta aç (iPhone'da sonraki otomatik okumalar için)
  try {
    const a = window._kayitCalar;
    if (a && !a.dataset.yol) {
      a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      const p = a.play(); if (p && p.catch) p.catch(() => {});
    }
  } catch (e) {}
  // iPhone/iPad müziğin ses düzeyini (volume) yok sayar, müzik tam sesle çalar. Orada müzik
  // Web Audio'dan kısık bir kazançla geçirilir.
  try {
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const c = sesBaglami();
    if (ios && c && !window._bgmKazanc) {
      const kaynak = c.createMediaElementSource(window.SOUNDS.bgm);
      window._bgmKazanc = c.createGain();
      window._bgmKazanc.gain.value = 0.05;
      kaynak.connect(window._bgmKazanc);
      window._bgmKazanc.connect(c.destination);
      window.muzikDuzeyiAyarla();
    }
    // iPhone/iPad efektleri volume'u yok sayıp tam sesle çalıyordu, <audio> ile baştan başlatılan
    // kısa ses de kesik kesik ("dı.. dı..") geliyordu. Orada efektler bir kez indirilip Web Audio
    // ile, kendi kısık kazançlarıyla çalınır (çağıran kod aynı: SOUNDS.correct.play()).
    if (c && !window._efektKazanclari) { // bütün cihazlarda (Android'de de volume'a rağmen yüksekti)
      window._efektKazanclari = {};
      for (const [ad, duzey] of Object.entries(window.EFEKT_DUZEYI)) {
        const snd = window.SOUNDS[ad]; if (!snd || ad === 'feverBg') continue; // uzun müzik <audio>'da kalır
        const g = c.createGain(); g.gain.value = duzey; g.connect(c.destination);
        window._efektKazanclari[ad] = g;
        let tampon = null, kaynak = null;
        fetch(snd.src).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
          .then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); }))
          .then(t => { tampon = t; }).catch(() => {});
        const eskiPlay = snd.play.bind(snd), eskiPause = snd.pause.bind(snd);
        snd.play = function() {
          if (!tampon || c.state !== 'running') return eskiPlay(); // hazır değilse eski yol
          try { if (kaynak) kaynak.stop(); } catch (e) {}
          kaynak = c.createBufferSource(); kaynak.buffer = tampon; kaynak.connect(g); kaynak.start(0);
          return Promise.resolve();
        };
        snd.pause = function() { try { if (kaynak) kaynak.stop(); } catch (e) {} kaynak = null; return eskiPause(); };
      }
    }
    // iPhone/iPad okumaları kısık çıkıyordu (mikrofon kullanılınca daha da kısılıyor): kayıt
    // oynatıcısını da güçlendirilmiş okuma kazancından geçir
    if (c && kazanc && !window._kayitKaynagi) { // bütün cihazlarda okumalar güçlendirilir
      window._kayitKaynagi = c.createMediaElementSource(window._kayitCalar);
      window._kayitKaynagi.connect(kazanc);
    }
  } catch (e) {}
  window.audioUnlocked = true;
  document.removeEventListener('click', window.unlockAudio);
  document.removeEventListener('touchstart', window.unlockAudio);
  if (window.isBgmPlaying) window.SOUNDS.bgm.play().catch(() => { });
};

// Okumalar: metnin ElevenLabs kaydı varsa (js/ses-kayitlari.js, audio/tts/) o çalınır;
// yoksa tarayıcının konuşma motoru, her seferinde AYNI ses ve AYNI ses düzeyiyle okur.
// Kayıtlar tools/elevenlabs_uret.js ile üretilir (erkek: kelime/talimat, kadın: cümle).
const SES_DUZEYI = 1.0;
const KAYIT_DUZEYI = 1.0;
const KAYIT_KLASORU = 'audio/tts/';
// Tek oynatıcı: aynı anda iki kayıt çalamaz (yeni okuma eskisini keser).
window._kayitCalar = new Audio();
window._kayitCalar.preload = 'auto';
// Kaydı olmayan metinler (eksikleri bulmak için; tools/elevenlabs_uret.js'e eklenir)
window.__eksikSesler = new Set();

function aktifDil() { return window.hedefDil ? window.hedefDil() : 'en'; }

function kayitDosyasi(text, rol, hiz) {
  const liste = window.SES_KAYITLARI;
  if (!liste || !window.sesKaydiAnahtari) return null;
  const anahtar = window.sesKaydiAnahtari(text, rol, hiz, aktifDil());
  const dosya = liste[anahtar];
  if (!dosya && Object.keys(liste).length) window.__eksikSesler.add(anahtar);
  return dosya ? KAYIT_KLASORU + dosya : null;
}

// HIZLI OYNATMA: bölüm açılınca o bölümün kayıtları indirilip çözülür (sesOnYukle) ve
// Web Audio ile gecikmesiz çalınır. Hazır değilse eski yol: <audio> ile indirip çal.
window._sesTamponlari = new Map();   // yol -> AudioBuffer (en son kullanılan sonda)
const yukleniyor = new Map();        // yol -> Promise
// Bellek sınırı (2026-12-04): çözülmüş kayıtlar ham ses olarak bellekte durur (1,6 sn'lik kayıt
// ~300 KB). Eskiden bölüm açılınca bütün kayıtları indirip hiç silmiyorduk: büyük tekrar
// bölümlerinde (ör. 52. bölüm 1258 kayıt) yüzlerce MB tutuyordu, birkaç bölüm sonra telefonda oyun
// takılıyor, dokunuşlar geç algılanıyordu; sayfadan çıkıp girince düzelip sonra yine oluyordu.
// Artık bölüm başına en fazla DOSYA_SINIRI kayıt önceden indirilir, bellekte en fazla MB_SINIRI
// tutulur; sınır aşılınca en uzun süredir çalınmayan kayıt silinir (gerekirse yeniden indirilir).
window.SES_ONBELLEK = { DOSYA_SINIRI: 80, MB_SINIRI: 40 };
let tamponBayti = 0;
function tamponBoyutu(t) { return t && t.length ? t.length * (t.numberOfChannels || 1) * 4 : 0; }
function tamponAl(yol) {
  const m = window._sesTamponlari, t = m.get(yol);
  if (t) { m.delete(yol); m.set(yol, t); } // en son kullanılan sona
  return t;
}
function tamponKoy(yol, t) {
  const m = window._sesTamponlari;
  if (m.has(yol)) { tamponBayti -= tamponBoyutu(m.get(yol)); m.delete(yol); }
  m.set(yol, t); tamponBayti += tamponBoyutu(t);
  const sinir = window.SES_ONBELLEK.MB_SINIRI * 1e6;
  for (const [eski, et] of m) {
    if (tamponBayti <= sinir) break;
    if (eski === yol) continue;
    m.delete(eski); tamponBayti -= tamponBoyutu(et);
  }
}
window.__sesBellegi = () => ({ adet: window._sesTamponlari.size, mb: Math.round(tamponBayti / 1e5) / 10 });
let baglam = null, calanKaynak = null, kazanc = null;
window.OKUMA_KATI = 2; // 2026-12-02: 3 fazla yüksekti. Okumalar (kayıtlar) bu kat yüksek çalar; sınırlayıcı bozulmayı önler
function sesBaglami() {
  if (baglam) return baglam;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    baglam = new AC(); kazanc = baglam.createGain();
    // Okumalar telefonlarda kısık kalıyordu: kazanç OKUMA_KATI kat; bozulmasın diye arkasında sınırlayıcı var
    kazanc.gain.value = KAYIT_DUZEYI * window.OKUMA_KATI;
    const sinir = baglam.createDynamicsCompressor && baglam.createDynamicsCompressor();
    if (sinir) {
      sinir.threshold.value = -6; sinir.knee.value = 0; sinir.ratio.value = 20;
      sinir.attack.value = 0.003; sinir.release.value = 0.2;
      kazanc.connect(sinir); sinir.connect(baglam.destination);
    } else kazanc.connect(baglam.destination);
  }
  catch (e) { baglam = null; }
  return baglam;
}
window._sesBaglami = () => sesBaglami();
window.__sesBaglamiSifirla = () => { baglam = null; calanKaynak = null; window._sesTamponlari.clear(); tamponBayti = 0; yukleniyor.clear(); }; // testler için
// iPad/iPhone uygulamadan çıkıp dönünce sesi askıya alabilir: her dokunuşta yeniden aç
// iPhone'da durum "interrupted" da olabilir (bildirim, arama, mikrofon kullanımı sonrası).
window._sesUyandir = function() {
  if (baglam && baglam.state !== 'running') { try { baglam.resume().catch(() => {}); } catch (e) {} }
};
['touchstart', 'touchend', 'click'].forEach(t => document.addEventListener(t, window._sesUyandir, { passive: true }));
// Uygulamaya geri dönünce (iPhone Safari sayfayı önbellekten geri yükleyebilir: pageshow)
// sesi uyandır; yarım kalan dinleme "açık" sayılıp sonraki mikrofon basışını bekletmesin.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') window._sesUyandir(); });
window.addEventListener('pageshow', (e) => {
  window._sesUyandir(); window._taniyiciAcik = false;
  // Safari sayfayı geri-ileri önbelleğinden açtıysa yarım kalan okuma/dinleme temizlenir
  if (e && e.persisted) {
    try { window.stopSpeech(); } catch (er) {}
    try { if (window._taniyici) window._taniyici.abort(); } catch (er) {}
    document.querySelectorAll('.listening').forEach(el => el.classList.remove('listening'));
  }
});
window.addEventListener('focus', () => window._sesUyandir());

function tamponYukle(yol) {
  if (window._sesTamponlari.has(yol)) return Promise.resolve(tamponAl(yol));
  if (yukleniyor.has(yol)) return yukleniyor.get(yol);
  const c = sesBaglami();
  if (!c || !window.fetch) return Promise.resolve(null);
  const p = fetch(yol).then(r => r.ok ? r.arrayBuffer() : null)
    .then(b => b ? new Promise((ok, hata) => c.decodeAudioData(b, ok, hata)) : null)
    .then(t => { if (t) tamponKoy(yol, t); yukleniyor.delete(yol); return t; })
    .catch(() => { yukleniyor.delete(yol); return null; });
  yukleniyor.set(yol, p);
  return p;
}

// Bir bölümde okunabilecek metinlerin kayıtlarını önceden indirir (bölüm açılınca çağrılır).
let onYuklemeNo = 0;
window.sesOnYukle = function(chapterId) {
  const liste = window.SES_KAYITLARI, ch = window.CHAPTER_DATA && window.CHAPTER_DATA[chapterId];
  if (!liste || !ch || !window.sesKaydiAnahtari) return 0;
  const dil = aktifDil(), T = window.talimat || (m => m);
  const metinler = new Set(['What do you see?', 'Find the image', 'Match the pairs!', 'Match the 9 pairs!',
    'Complete the scene!', 'Reaction Game: Click the correctly named visuals!'].map(T));
  (ch.wordPrompts || []).forEach(m => metinler.add(m));
  for (const d of Object.values(ch.items || {})) {
    [d.word, d.sentence].forEach(m => { if (m) { metinler.add(m); metinler.add(T('Find ') + m); } });
    if (d.word && d.sentence) metinler.add(d.word + ' ... ' + d.sentence);
  }
  return metinleriOnYukle(metinler);
};

// Metinlerin kayıtlarını sırayla indirir: önce normal hız, sonra yavaş; en fazla DOSYA_SINIRI.
function metinleriOnYukle(metinler) {
  const liste = window.SES_KAYITLARI, dil = aktifDil();
  const yollar = new Set();
  ['n', 's'].forEach(hiz => metinler.forEach(m => ['m', 'f'].forEach(rol => {
    const f = liste[window.sesKaydiAnahtari(m, rol, hiz, dil)];
    if (f) yollar.add(KAYIT_KLASORU + f);
  })));
  // Aynı anda en fazla 2 indirme: oyun akıcı kalsın (ilk kartların sesleri listenin başında).
  // Bölüm değişirse eski bölümün kalan indirmeleri bırakılır.
  const kuyruk = Array.from(yollar).slice(0, window.SES_ONBELLEK.DOSYA_SINIRI), bolumNo = ++onYuklemeNo;
  const isci = async () => { while (kuyruk.length && bolumNo === onYuklemeNo) await tamponYukle(kuyruk.shift()); };
  for (let i = 0; i < 2; i++) isci();
  return kuyruk.length;
}

// Alıştırma başlarken: soruların kayıtlarını soru sırasıyla indir (büyük tekrar bölümlerinde
// bölümün bütün kayıtları yerine sadece sorulacak olanlar). Hazır olanlar yeniden indirilmez.
window.sesOnYukleSorular = function(sorular, chapterId) {
  const liste = window.SES_KAYITLARI, ch = window.CHAPTER_DATA && window.CHAPTER_DATA[chapterId];
  if (!liste || !ch || !window.sesKaydiAnahtari || !Array.isArray(sorular)) return 0;
  const T = window.talimat || (m => m);
  const ogeler = Object.assign({}, ch.allReviewItems || {}, ch.items || {});
  const metinler = new Set([T('What do you see?')]);
  const ekle = k => {
    const d = ogeler[k]; if (!d) return;
    [d.word, d.sentence].forEach(m => { if (m) { metinler.add(m); metinler.add(T('Find ') + m); } });
  };
  sorular.forEach(q => { if (q && q.prompt) metinler.add(q.prompt); if (q) ekle(q.key); });
  sorular.forEach(q => ((q && q.options) || []).forEach(ekle));
  return metinleriOnYukle(metinler);
};

function tamponCal(tampon) {
  const c = sesBaglami();
  if (c && c.state !== 'running') window._sesUyandir(); // sonraki okumaya hazır olsun
  if (!c || c.state !== 'running') return false;
  try {
    const k = c.createBufferSource();
    k.buffer = tampon;
    k.connect(kazanc);
    k.onended = () => { if (calanKaynak === k) calanKaynak = null; }; // okuma bitti
    k.start(0);
    calanKaynak = k;
    return true;
  } catch (e) { return false; }
}

// Kayıt süresi (saniye), hazırsa. Soru-cevapta cevabı soru bitince okumak için.
window.kayitSuresi = function(text, gender) {
  const yol = kayitDosyasi(text, gender === 'female' ? 'f' : 'm', 'n');
  const t = yol && window._sesTamponlari.get(yol);
  return t ? t.duration : null;
};

// Soru-cevapta cevap ne zaman okunsun (ms): soru kaydı bitince kısa bir ara; bilinmiyorsa 2 sn.
window.cevapBeklemesi = function(soru) {
  const sure = window.kayitSuresi(soru, 'male');
  return sure ? Math.round(sure * 1000) + 400 : 2000;
};

// Kaydı çalar; çalamazsa (dosya yok, tarayıcı engelledi) yedek olarak tarayıcı sesine döner.
function kayitCal(yol, yedek) {
  const hazir = tamponAl(yol);
  if (hazir && tamponCal(hazir)) return;
  // İnmekte olan kayıt: ikinci kez indirmek yerine bitmesini kısa süre bekle
  const c = sesBaglami();
  if (yukleniyor.has(yol) && c && c.state === 'running') {
    const no = okumaNo;
    let bitti = false;
    kayitBekleniyor = true; // inerken de "okuma sürüyor" sayılsın
    const sure = setTimeout(() => { kayitBekleniyor = false; if (!bitti && no === okumaNo) { bitti = true; elemanlaCal(yol, yedek); } }, 1200);
    yukleniyor.get(yol).then(t => {
      kayitBekleniyor = false;
      if (bitti || no !== okumaNo) return;
      bitti = true; clearTimeout(sure);
      if (!(t && tamponCal(t))) elemanlaCal(yol, yedek);
    });
    return;
  }
  tamponYukle(yol); // sonraki sefere hazır olsun
  elemanlaCal(yol, yedek);
}

let okumaNo = 0; // her yeni okuma/susturma artırır; geç gelen eski okuma çalmasın
let kayitBekleniyor = false;

// Şu an bir okuma (kayıt ya da tarayıcı sesi) çalıyor mu?
window.okumaSuruyor = function() {
  const a = window._kayitCalar;
  if (calanKaynak || kayitBekleniyor) return true;
  if (a && a.dataset.yol && !a.paused && !a.ended) return true;
  // Tarayıcı sesi: kendi okumamızın bitişine bakılır. Safari'de speechSynthesis.speaking/pending
  // okuma bitse (ya da sessiz kilit açma cümlesinden sonra) "true" takılı kalabiliyor (2026-12-04).
  return Date.now() < tarayiciOkumaBitis;
};
let tarayiciOkumaBitis = 0; // tarayıcı sesiyle okunan metnin en geç biteceği an (ms)

// Çalan okuma bitince araMs bekleyip cb'yi çağırır (hiçbir şey çalmıyorsa hemen).
// Cevap okunurken sonraki soru hemen arkasından okunmasın diye kullanılır. En fazla enFazlaMs beklenir.
// 2026-12-04: 5 sn'den 3 sn'ye: bazı Android telefonlarda tarayıcı sesi bittiği hâlde "konuşuyor"
// görünüyor, her doğru cevaptan sonra 5 sn takılı kalıyordu.
window.okumaBitince = function(cb, araMs = 700, enFazlaMs = 3000) {
  if (!window.okumaSuruyor()) { cb(); return; }
  const t0 = Date.now(), a = window._kayitCalar;
  // Oynatıcı "çalıyor" görünüp ilerlemiyorsa (iPhone'da ses kapalıyken/kesintide olur) bekleme
  let sonZaman = a ? a.currentTime : 0, sonDegisim = Date.now();
  const takildi = () => {
    if (!a || !a.dataset.yol || a.paused) return false;
    if (a.currentTime !== sonZaman) { sonZaman = a.currentTime; sonDegisim = Date.now(); return false; }
    return Date.now() - sonDegisim > 1200;
  };
  const kontrol = setInterval(() => {
    if (window.okumaSuruyor() && !takildi() && Date.now() - t0 < enFazlaMs) return;
    clearInterval(kontrol);
    setTimeout(cb, araMs);
  }, 100);
};
function elemanlaCal(yol, yedek) {
  const a = window._kayitCalar;
  let dondu = false;
  const yedegeDon = () => {
    if (dondu || a.dataset.yol !== yol) return; // bu arada başka okuma başladıysa karışma
    dondu = true;
    yedek();
  };
  a.onerror = yedegeDon;
  a.dataset.yol = yol;
  a.src = yol;
  a.volume = KAYIT_DUZEYI;
  try {
    const p = a.play();
    if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') yedegeDon(); });
  } catch (e) { yedegeDon(); }
}
const SES_HIZI = 0.75;
const ERKEK_SESLER = ['Alex', 'Google US English Male', 'Fred', 'Aaron', 'Arthur', 'James', 'Daniel'];
const KADIN_SESLER = ['Samantha', 'Google US English Female', 'Ava', 'Allison', 'Karen', 'Victoria', 'Moira'];
// İtalyanca yedek sesler (kaydı olmayan metinler için)
const IT_ERKEK_SESLER = ['Luca', 'Google italiano', 'Diego', 'Cosimo'];
const IT_KADIN_SESLER = ['Alice', 'Federica', 'Paola', 'Google italiano', 'Elsa'];
// Almanca yedek sesler (kaydı olmayan metinler için)
const DE_ERKEK_SESLER = ['Markus', 'Yannick', 'Google Deutsch', 'Martin', 'Viktor'];
const DE_KADIN_SESLER = ['Anna', 'Petra', 'Helena', 'Google Deutsch', 'Sandy'];

// Aynı anda tek ses: yeni okuma başlarken (ve yeni soru açılırken) öncekini sustur.
window.stopSpeech = function() {
  okumaNo++;
  tarayiciOkumaBitis = 0;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const a = window._kayitCalar;
  if (a) { a.dataset.yol = ''; try { a.pause(); } catch (e) {} }
  if (calanKaynak) { try { calanKaynak.stop(); } catch (e) {} calanKaynak = null; }
  kayitBekleniyor = false;
};

// Her cinsiyet için bir kez seçilir ve hep o ses kullanılır (rastgele değil).
window._sabitSesler = {};
function sabitSes(gender) {
  const dil = aktifDil(), anahtar = dil + '|' + gender;
  if (anahtar in window._sabitSesler) return window._sabitSesler[anahtar];
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null; // henüz yüklenmedi; yüklenince seçilecek
  const onek = ({ it: 'it', de: 'de' })[dil] || 'en-US';
  const us = voices.filter(v => (v.lang || '').replace('_', '-').startsWith(onek));
  const isimler = dil === 'it' ? (gender === 'female' ? IT_KADIN_SESLER : IT_ERKEK_SESLER)
    : dil === 'de' ? (gender === 'female' ? DE_KADIN_SESLER : DE_ERKEK_SESLER)
    : (gender === 'female' ? KADIN_SESLER : ERKEK_SESLER);
  let secilen = null;
  for (const ad of isimler) { secilen = us.find(v => v.name.includes(ad)); if (secilen) break; }
  if (!secilen) secilen = us[0] || (dil !== 'en' ? null : voices.find(v => (v.lang || '').startsWith('en'))) || null;
  window._sabitSesler[anahtar] = secilen;
  return secilen;
}
if ('speechSynthesis' in window) {
  window.speechSynthesis.addEventListener('voiceschanged', () => { window._sabitSesler = {}; });
}

window.playTTS = function(text) {
  if (text) window.playNativeTTS(text);
};

window.playNativeTTS = function(text, opts = {}) {
  if (!text) return;
  const { rate = SES_HIZI, pitch = 1.0 } = opts;
  // Ses belirtilmemişse: cümleler kadın, kelime/soru/talimat erkek sesle (js/ses-anahtar.js)
  const gender = opts.gender || (window.cumleSesiMi && window.cumleSesiMi(text) ? 'female' : 'male');
  const yol = kayitDosyasi(text, gender === 'female' ? 'f' : 'm', rate < SES_HIZI ? 's' : 'n');
  if (yol) {
    window.stopSpeech();
    kayitCal(yol, () => tarayiciSesi(text, rate, pitch, gender));
    return;
  }
  tarayiciSesi(text, rate, pitch, gender);
};

function tarayiciSesi(text, rate, pitch, gender) {
  if (!('speechSynthesis' in window)) return;
  // Emojileri okumasın
  const cleanText = String(text).replace(/(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g, '');
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = window.dilKodu ? window.dilKodu(aktifDil()) : 'en-US';
  utterance.rate = rate;
  utterance.pitch = pitch;
  utterance.volume = SES_DUZEYI;
  const voice = sabitSes(gender);
  if (voice) utterance.voice = voice;
  window.stopSpeech();
  // Tahmini süre (yavaş okumada daha uzun) + pay; bitiş olayı gelince hemen bitmiş sayılır
  tarayiciOkumaBitis = Date.now() + 800 + cleanText.length * 90 / Math.max(rate, 0.3);
  const bitti = () => { tarayiciOkumaBitis = 0; };
  utterance.onend = bitti; utterance.onerror = bitti;
  window.speechSynthesis.speak(utterance);
}

window.playSlow = function(text) {
  window.playNativeTTS(text, { rate: 0.50 });
};

// Safari mi (iPhone/iPad/Mac)? iPhone'daki Chrome/Firefox/Edge "CriOS/FxiOS/EdgiOS" yazar.
window.safariMi = function() {
  const ua = navigator.userAgent || '';
  return /Safari/.test(ua) && /AppleWebKit/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Android/.test(ua);
};

// Yakın ses kapısı: dinleme sırasında mikrofon seviyesini ölçer. İlk 0,4 sn ortam gürültüsü
// (taban), sonrası konuşma (tepe). Yakından konuşan kişinin sesi tabandan belirgin yüksektir;
// uzaktaki konuşma/TV/gürültü bu eşiği geçemez. Tarayıcının tanıyıcısını değiştiremediğimiz
// için sonuç bu ölçüme göre değerlendirilir (uzak ses = can kaybı yok, tekrar dene).
// Telefon/tablet mi? (iPadOS kendini Mac olarak tanıtır: dokunmatik noktasıyla ayırt edilir)
window.mobilCihazMi = function() {
  const ua = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
};

window.YAKIN_SES = { MUTLAK_ESIK: 0.02, TABAN_KATI: 3, OLCUM_MS: 50, TABAN_MS: 400 };

window.mikrofonOlcerBaslat = async function() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !navigator.mediaDevices) return null;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }
    });
    const ctx = new AC();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const t0 = Date.now();
    let tabanTop = 0, tabanN = 0, tepe = 0;
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      let s = 0;
      for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
      const rms = Math.sqrt(s / buf.length);
      if (Date.now() - t0 < window.YAKIN_SES.TABAN_MS) { tabanTop += rms; tabanN++; }
      else if (rms > tepe) tepe = rms;
    }, window.YAKIN_SES.OLCUM_MS);
    let durdu = false;
    return {
      yakinMi() {
        const taban = tabanN ? tabanTop / tabanN : 0;
        return tepe >= Math.max(window.YAKIN_SES.MUTLAK_ESIK, taban * window.YAKIN_SES.TABAN_KATI);
      },
      seviye() { return { taban: tabanN ? tabanTop / tabanN : 0, tepe }; },
      durdur() {
        if (durdu) return; durdu = true;
        clearInterval(timer);
        stream.getTracks().forEach(t => t.stop());   // mikrofon açık kalmasın
        try { ctx.close(); } catch (e) {}
      }
    };
  } catch (e) {
    return null; // ölçüm yapılamazsa kapı devre dışı (eski davranış)
  }
};

window.normalizePhrase = function(str) {
  // Aksanlar düşer (İtalyanca: è → e, città → citta; Almanca: ü → u, ß → ss); iki taraf da aynı işlenir.
  return str.replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
};

// Tanıyıcının kısa kelimeleri sık karıştırdığı yazılışlar (içerikteki HOMOPHONES'a eklenir).
const EK_ES_SESLILER = {
  eye: ['i', 'aye', 'ai', 'ay', 'hi', 'high', 'eyes', 'hai'], i: ['eye', 'aye', 'ai', 'ay', 'hi', 'high'],
  hi: ['high', 'hey', 'hai', 'i', 'eye', 'hay', 'hiya'], ear: ['here', 'hear', 'year', 'ears', 'era', 'eer'],
  nose: ['knows', 'noes', 'nos', 'noise', 'nosy'], hand: ['and', 'hands', 'end', 'han'], head: ['had', 'heard', 'hid', 'hed'],
  leg: ['lag', 'legs', 'lead', 'leck', 'lake'], arm: ['am', 'harm', 'arms', 'um', 'arn'], foot: ['put', 'food', 'feet', 'fut'],
  hat: ['hot', 'had', 'hut', 'at'], cat: ['kat', 'cut', 'cad', 'cap', 'kit'], dog: ['dug', 'doug', 'dock', 'dogs'],
  pig: ['big', 'peg', 'pick', 'pigs'], cow: ['how', 'ciao', 'cows', 'kow', 'cal'], bird: ['bed', 'bert', 'burt', 'word', 'birds'],
  fish: ['fist', 'phish', 'fis', 'fishes'], egg: ['eggs', 'ag', 'eg', 'ack', 'ec'], milk: ['mil', 'melk', 'milks'],
  meat: ['meet', 'mead', 'neat', 'mit'], soup: ['soap', 'sup', 'super', 'sue'], rice: ['rise', 'lice', 'ryes', 'rights', 'raise'],
  baby: ['bobby', 'maybe', 'babe'], bed: ['bad', 'bet', 'bid', 'bread'], door: ['dore', 'dour', 'tour', 'daw', 'doors'],
  lamp: ['lump', 'lamb', 'lab', 'lamps'], sofa: ['soda', 'so far', 'sopha', 'sofas'], car: ['ca', 'far', 'cart', 'kar', 'cars'],
  bus: ['buzz', 'boss', 'bass', 'bust', 'buses'], boat: ['both', 'bought', 'vote', 'boats'], park: ['bark', 'pork', 'parc', 'parks'],
  bank: ['bang', 'punk', 'banks'], cook: ['look', 'cork', 'kook', 'cooks'], he: ['hee', 'hi', 'e'], she: ['shea', 'chi', 'see'],
  it: ['eat', 'at', 'ate'], they: ['day', 'the', 'dey'], we: ['wee', 'oui', 'v'], you: ['u', 'ewe', 'yo', 'yew', 'ju'],
  his: ['is', 'hiss', "he's", 'hits'], her: ['hur', 'here', 'uh'], its: ["it's", 'eats', 'hits'], my: ['mai', 'mi', 'me', 'mine'],
  your: ["you're", 'yore', 'ur', 'you'], big: ['pig', 'bag', 'bic'], good: ['could', 'would', 'god', 'hood'], bad: ['bed', 'bat', 'bud', 'pad'],
  sad: ['said', 'set', 'sat', 'shed'], fast: ['first', 'past', 'fest'], slow: ['low', 'snow', 'flow', 'slo'], hot: ['hat', 'hut', 'what', 'hop'],
  cold: ['called', 'gold', 'code', 'coal'], old: ['all', 'ode', 'owed', 'hold'], ugly: ['ugli', 'uglee'], may: ['mae', 'me', 'my', 'mey'],
  june: ['joon', 'dune'], july: ['julie', 'jewelry'], run: ['ran', 'rum', 'ron', 'fun'], jump: ['jumped', 'chump', 'dump'],
  eat: ['it', 'eight', 'eats', 'heat'], walk: ['wok', 'work', 'woke', 'talk'], read: ['red', 'reed', 'ride', 'lead'],
  in: ['and', 'an', 'inn', 'n'], on: ['an', 'own', 'un', 'ahn'], lake: ['like', 'leak', 'lick', 'late'], sea: ['see', 'c', 'si', 'she'],
  red: ['read', 'rad', 'led', 'bread'], blue: ['blew', 'bloo'], pink: ['pinky', 'pin', 'ping', 'bink'], one: ['won', '1', 'on', 'wan'],
  two: ['to', 'too', '2', 'tu'], four: ['for', 'fore', '4', 'far'], five: ['5', 'hive', 'fife', 'fight'], six: ['6', 'sex', 'sicks', 'sics'],
  nine: ['9', 'nein', 'line', 'mine'], ten: ['10', 'tin', 'then', 'tan']
};
window.HOMOPHONES = window.HOMOPHONES || {};
for (const [k, list] of Object.entries(EK_ES_SESLILER)) {
  window.HOMOPHONES[k] = Array.from(new Set([...(window.HOMOPHONES[k] || []), ...list]));
}

// Okunuş anahtarı: yazılışı farklı ama aynı okunan kelimeleri eşler
// (eye / i / hi / high → "ai", ear / here / hear → "iir", nose / knows → "nous"/"naus").
window.sesAnahtari = function(kelime) {
  const w = String(kelime || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return '';
  const ozel = { i: 'ai', eye: 'ai', aye: 'ai', ai: 'ai', ay: 'ai', a: 'ei', u: 'yu', you: 'yu', ewe: 'yu', yew: 'yu',
    c: 'si', see: 'si', sea: 'si', b: 'bi', be: 'bi', bee: 'bi', r: 'ar', are: 'ar', o: 'ou', oh: 'ou', owe: 'ou' };
  if (ozel[w]) return ozel[w];
  // BÜYÜK harfler = belirlenmiş ses (sonraki kurallar dokunmaz); küçük harfler = işlenmemiş yazım
  let k = w
    .replace(/^wr/, 'r').replace(/^kn/, 'n').replace(/^gn/, 'n').replace(/^wh/, 'w')
    .replace(/^h(?=[aeiouy])/, '')
    .replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kw').replace(/q/g, 'k')
    .replace(/eigh/g, 'EI').replace(/igh/g, 'AI').replace(/eye/g, 'AI').replace(/ye$/, 'AI')
    .replace(/([aeiou])([b-df-hj-np-tv-z])e$/, (m, v, c) => ({ a: 'EI', e: 'II', i: 'AI', o: 'OU', u: 'UU' })[v] + c)
    .replace(/ee|ea|ie/g, 'II').replace(/oo/g, 'UU').replace(/ou|ow/g, 'AU').replace(/oa/g, 'OU').replace(/ai|ay/g, 'EI')
    .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's')
    .replace(/([b-df-hj-np-tv-z])y$/, (m, c) => c + (w.length <= 3 ? 'AI' : 'II'))
    .replace(/e$/, '')
    .replace(/([a-z])\1+/g, '$1');
  if (k === 'i') k = 'AI'; // "hi" → "i" → "ai"
  return k.toLowerCase();
};

// İki kelime arasındaki harf farkı (Levenshtein)
window.harfFarki = function(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, k) => k);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let k = 1; k <= n; k++) {
      cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
};

// Söylenen kelime hedefe "yakın" mı? Kısa kelimede 1 harf (ilk harf aynı), orta uzunlukta
// 2, uzun kelimede 3 harf farka izin verilir. Eş sesliler (HOMOPHONES) de kabul.
window.yakinKelime = function(hedef, soylenen) {
  if (hedef === soylenen) return true;
  const H = window.HOMOPHONES || {};
  if ((H[hedef] && H[hedef].includes(soylenen)) || (H[soylenen] && H[soylenen].includes(hedef))) return true;
  // Okunuşları aynı ya da çok yakınsa kabul (kısa anahtarlarda birebir aynı olmalı)
  const k1 = window.sesAnahtari(hedef), k2 = window.sesAnahtari(soylenen);
  if (k1 && k1 === k2) return true;
  if (Math.min(k1.length, k2.length) >= 3 && window.harfFarki(k1, k2) <= 1) return true;
  // Uzunca kelimelerde okunuş 2 sesten fazla farklı değilse de kabul (benzer söyleyiş)
  if (Math.min(k1.length, k2.length) >= 5 && k1[0] === k2[0] && window.harfFarki(k1, k2) <= 2) return true;
  const fark = window.harfFarki(hedef, soylenen);
  if (hedef.length <= 3) return fark <= 1 && hedef[0] === soylenen[0];
  if (hedef.length <= 5) return fark <= 2;
  if (hedef.length <= 8) return fark <= 3;
  return fark <= Math.ceil(hedef.length * 0.4);
};

// Konuşma kontrolü: hedefteki kelimelerin en az %60'ı yakın eşleşirse doğru (tek kelimede o kelime).
// Cümlelerde bütün söyleyiş hedefe çok benziyorsa da kabul.
window.isLenientMatch = function(target, spoken) {
  const targetWords = window.normalizePhrase(target);
  const spokenWords = window.normalizePhrase(spoken);
  if (!targetWords.length || !spokenWords.length) return false;
  const eslesen = targetWords.filter(t => spokenWords.some(s => window.yakinKelime(t, s))).length;
  if (eslesen / targetWords.length >= 0.6) return true;
  if (targetWords.length >= 2 && window.diceSimilarity(targetWords.join(' '), spokenWords.join(' ')) >= 0.65) return true;
  // Kelimeler bitişik/ayrık anlaşıldıysa (ör. "icecream" / "ice cream") bütün olarak karşılaştır
  const birlesikHedef = targetWords.join(''), birlesikSoylenen = spokenWords.join('');
  return birlesikHedef.length > 3 && window.harfFarki(birlesikHedef, birlesikSoylenen) <= Math.max(1, Math.floor(birlesikHedef.length / 5));
};

window.diceSimilarity = function(a, b) {
  const makeTri = str => {
    const c = str.replace(/\s+/g, ' ').toLowerCase();
    if (c.length < 3) return [c];
    const out = [];
    for (let i = 0; i < c.length - 2; i++) out.push(c.slice(i, i + 3));
    return out;
  };
  const ta = makeTri(a), tb = makeTri(b);
  const counts = new Map();
  for (const x of ta) counts.set(x, (counts.get(x) || 0) + 1);
  let intersect = 0;
  for (const x of tb) {
    if (counts.has(x) && counts.get(x) > 0) {
      intersect++;
      counts.set(x, counts.get(x) - 1);
    }
  }
  return (2 * intersect) / (ta.length + tb.length);
};

window.buildMismatchHint = function(target, spoken, suffix = '') {
  const targetWords = window.normalizePhrase(target);
  const spokenWords = window.normalizePhrase(spoken);
  const spokenSet = new Set(spokenWords);
  const missing = targetWords.filter(w => {
    let matched = spokenSet.has(w);
    if (!matched && window.HOMOPHONES[w]) {
      matched = window.HOMOPHONES[w].some(h => spokenSet.has(h));
    }
    return !matched;
  });
  if (missing.length === 0) return `Heard: "${spoken}". ${suffix}`;
  return `Heard: "${spoken}". Please say: ${missing.join(', ')}. ${suffix}`;
};
