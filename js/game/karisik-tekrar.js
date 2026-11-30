'use strict';

/* Karışık tekrar bölümleri (53-56) ve tekrar önerisi.
 *
 * 53-56: 1-52. bölümlerdeki bütün kelime ve ifadeler karışık sorulur. Her soru hangi
 * bölümden geldiğini bilir; ilk denemede yanlış cevaplananlar o bölüme yazılır.
 * Dört bölümün hepsi bir kez bitince, üst üste hata yapılan bölümler sonuç ekranında
 * "bu bölümleri tekrar yapmalısın" diye önerilir. Öneri zorunlu değildir, seçim kullanıcının.
 *
 * Kayıtlar bu tarayıcıda tutulur (localStorage, kullanıcıya göre ayrı). Kişisel veri içermez:
 * sadece bölüm numarası ve doğru/yanlış.
 */

window.KARISIK_TEKRAR_BOLUMLERI = [53, 54, 55, 56];
window.KARISIK_TEKRAR_AYAR = {
  SORU_SAYISI: 28,          // bir bölümde puanlanan seçmeli soru
  KONUSMA_SAYISI: 4,        // ayrıca sesli söyleme (öneriye sayılmaz: mikrofon/telaffuz kelime bilgisi değil)
  EN_AZ_HATA: 2,            // bir bölüm önerilmek için en az bu kadar ilk-deneme hatası
  UST_USTE: 2,              // o bölümün sorularında arka arkaya bu kadar hata
  HATA_ORANI: 0.5,          // ya da soruların en az yarısı yanlış
  EN_FAZLA_ONERI: 5
};
const TAKIP_TURLERI = ['word-choice', 'image-choice', 'listen-choice'];

window.karisikTekrarMi = function(id) {
  return window.KARISIK_TEKRAR_BOLUMLERI.includes(Number(id));
};

function tur(d) {
  if (d.isCalendar) return 'gun';
  if (d.isMonth) return 'ay';
  return d.word.trim().split(/\s+/).length <= 2 ? 'kisa' : 'uzun';
}

// Yanlış şıklar: aynı türden (kelimeye kelime, cümleye cümle), aynı yazı/görsel olmayan 3 öğe
function yanlisSiklar(key, items, tumu) {
  const d = items[key], metin = d.word.toLowerCase();
  const uygun = k => k !== key && items[k].word.toLowerCase() !== metin && (!d.image || items[k].image !== d.image);
  let aday = window.shuffle(tumu.filter(k => uygun(k) && tur(items[k]) === tur(d)));
  if (aday.length < 3) aday = aday.concat(window.shuffle(tumu.filter(k => uygun(k) && !aday.includes(k))));
  // aynı yazılı iki yanlış şık olmasın
  const secilen = [], yazilar = new Set();
  for (const k of aday) {
    const y = items[k].word.toLowerCase();
    if (yazilar.has(y)) continue;
    yazilar.add(y); secilen.push(k);
    if (secilen.length === 3) break;
  }
  return secilen;
}

// ---------- Kayıt (bu tarayıcıda, kullanıcıya göre) ----------
function depoAnahtari() {
  const u = window.getCurrentUser && window.getCurrentUser();
  // Her dilin kaydı ayrı (İngilizce eski anahtarla kalır)
  const dil = window.hedefDil ? window.hedefDil() : 'en';
  return 'lv_karisik_tekrar_' + (dil === 'en' ? '' : dil + '_') + ((u && u.id) || 'misafir');
}
window.karisikTekrarKayitlari = function() {
  try { return JSON.parse(localStorage.getItem(depoAnahtari()) || '{}') || {}; } catch (e) { return {}; }
};
function kaydet(veri) {
  try { localStorage.setItem(depoAnahtari(), JSON.stringify(veri)); } catch (e) {}
}

// Her kaynak bölüm daha önce kaç kez soruldu (diğer karışık bölümlerde): az sorulan öne geçer,
// böylece 4 bölüm boyunca 1-52'nin hepsi birkaç kez gelir.
function sorulmaSayilari(haric) {
  const say = {}, kay = window.karisikTekrarKayitlari();
  Object.entries(kay).forEach(([id, liste]) => {
    if (Number(id) === Number(haric) || !Array.isArray(liste)) return;
    liste.forEach(s => { say[s.ch] = (say[s.ch] || 0) + 1; });
  });
  return say;
}

// ---------- Soru üretimi ----------
window.karisikTekrarSorulari = function(chapterId) {
  const A = window.KARISIK_TEKRAR_AYAR;
  // Seçili dilin havuzu (İtalyancada js/content_it.js aynı öğeleri İtalyanca metinle verir)
  const items = window.CHAPTER_DATA[chapterId].allReviewItems;
  const tumu = Object.keys(items);
  const ch = window.CHAPTER_DATA[chapterId];
  const kaynaklar = {};
  tumu.forEach(k => { (kaynaklar[items[k].sourceChapter] = kaynaklar[items[k].sourceChapter] || []).push(k); });
  const say = sorulmaSayilari(chapterId);
  const sirali = window.shuffle(Object.keys(kaynaklar).map(Number))
    .sort((a, b) => (say[a] || 0) - (say[b] || 0));

  // Her kaynak bölümden bir öğe; soru sayısı bölüm sayısını geçerse tur tekrar başlar
  const secilen = [], kullanilan = new Set();
  for (let i = 0; secilen.length < A.SORU_SAYISI && i < A.SORU_SAYISI * 4; i++) {
    const n = sirali[i % sirali.length];
    const k = window.shuffle(kaynaklar[n]).find(x => !kullanilan.has(x));
    if (k) { kullanilan.add(k); secilen.push(k); }
  }

  const qs = secilen.map(k => {
    const type = window.rand(TAKIP_TURLERI);
    const options = window.shuffle([k, ...yanlisSiklar(k, items, tumu)]);
    let prompt;
    if (type === 'word-choice') prompt = window.rand(ch.wordPrompts);
    else if (type === 'image-choice') prompt = (({ it: 'Trova: ', de: 'Finde: ' })[window.hedefDil ? window.hedefDil() : 'en'] || 'Which image matches: ') + `"${items[k].word}"`;
    else prompt = 'Listen closely 🔊';
    return { key: k, type, options, prompt, kaynakBolum: items[k].sourceChapter };
  });

  // Sesli söyleme: kısa olanlardan, puanlanan sorulardan farklı öğeler
  const kisalar = window.shuffle(tumu.filter(k => !kullanilan.has(k) && tur(items[k]) !== 'uzun' && !items[k].isCalendar && !items[k].isMonth));
  kisalar.slice(0, A.KONUSMA_SAYISI).forEach(k => {
    qs.push({ key: k, type: 'speak', prompt: window.rand(ch.speakPrompts), kaynakBolum: items[k].sourceChapter });
  });

  // Seslerini önceden yükle: 400 öğenin hepsini değil, sadece bu sorulardakileri
  const secilenOgeler = {};
  qs.forEach(q => (q.options || [q.key]).forEach(k => { secilenOgeler[k] = items[k]; }));
  window.CHAPTER_DATA.__karisikOnYukleme = { wordPrompts: ch.wordPrompts, items: secilenOgeler };
  if (window.sesOnYukle) window.sesOnYukle('__karisikOnYukleme');

  return window.shuffle(qs);
};

(function () {
  const uret = window.generateQuestions;
  window.generateQuestions = function (keys) {
    if (!window.karisikTekrarMi(window.gameState.chapterId)) return uret(keys);
    return window.karisikTekrarSorulari(window.gameState.chapterId)
      .map(q => Object.assign(q, { prompt: window.talimat(q.prompt) }));
  };

  // Bölüm açılınca 400 öğenin seslerini indirme (soru üretilince seçilenler indirilir)
  const onYukle = window.sesOnYukle;
  if (onYukle) {
    window.sesOnYukle = function (id) {
      if (window.karisikTekrarMi(id)) return 0;
      return onYukle.apply(this, arguments);
    };
  }

  // ---------- Takip: hangi bölümün sorusu ilk denemede yanlış ----------
  function kayitYaz(q, i, yanlis) {
    const gs = window.gameState;
    if (!window.karisikTekrarMi(gs.chapterId) || !q || !q.kaynakBolum || !TAKIP_TURLERI.includes(q.type)) return;
    gs.karisikKayit = gs.karisikKayit || {};
    const eski = gs.karisikKayit[i];
    if (eski) { if (yanlis) eski.yanlis = true; return; }
    gs.karisikKayit[i] = { ch: q.kaynakBolum, yanlis: !!yanlis };
  }

  const yanlis = window.wrongAns;
  window.wrongAns = function (btn, q) {
    const gs = window.gameState;
    if (gs.answering) kayitYaz(gs.questions[gs.qIndex], gs.qIndex, true);
    return yanlis.apply(this, arguments);
  };

  const dogru = window.correctAns;
  window.correctAns = function () {
    const gs = window.gameState;
    kayitYaz(gs.questions[gs.qIndex], gs.qIndex, !gs.firstTry);
    return dogru.apply(this, arguments);
  };

  const bitti = window.onQuizDone;
  window.onQuizDone = function () {
    const gs = window.gameState;
    if (window.karisikTekrarMi(gs.chapterId)) {
      const kayit = gs.karisikKayit || {};
      const liste = Object.keys(kayit).map(Number).sort((a, b) => a - b)
        .map(i => ({ ch: kayit[i].ch, y: kayit[i].yanlis ? 1 : 0 }));
      if (liste.length) {
        const veri = window.karisikTekrarKayitlari();
        veri[gs.chapterId] = liste;                      // bölüm tekrar oynanırsa son deneme geçerli
        kaydet(veri);
      }
      gs.karisikKayit = {};
    }
    return bitti.apply(this, arguments);
  };

  const sonuclar = window.showFinalResults;
  window.showFinalResults = function (state) {
    const r = sonuclar.apply(this, arguments);
    try { window.tekrarOnerisiGoster(state && state.chapterId); } catch (e) { console.error(e); }
    return r;
  };
})();

// ---------- Analiz: hangi bölümlerde kelime bilgisi oturmamış ----------
window.tekrarOnerileri = function() {
  const A = window.KARISIK_TEKRAR_AYAR;
  const kay = window.karisikTekrarKayitlari();
  if (!window.KARISIK_TEKRAR_BOLUMLERI.every(id => Array.isArray(kay[id]) && kay[id].length)) return null; // 4'ü bitmedi
  const istat = {};
  window.KARISIK_TEKRAR_BOLUMLERI.forEach(id => kay[id].forEach(s => {
    const x = istat[s.ch] = istat[s.ch] || { ch: s.ch, soru: 0, yanlis: 0, seri: 0, enUzunSeri: 0 };
    x.soru++;
    if (s.y) { x.yanlis++; x.seri++; x.enUzunSeri = Math.max(x.enUzunSeri, x.seri); } else x.seri = 0;
  }));
  return Object.values(istat)
    .filter(x => x.yanlis >= A.EN_AZ_HATA && (x.enUzunSeri >= A.UST_USTE || x.yanlis / x.soru >= A.HATA_ORANI))
    .sort((a, b) => (b.yanlis / b.soru) - (a.yanlis / a.soru) || b.yanlis - a.yanlis || a.ch - b.ch)
    .slice(0, A.EN_FAZLA_ONERI);
};

function stilEkle() {
  if (document.getElementById('tekrar-onerisi-stil')) return;
  const s = document.createElement('style');
  s.id = 'tekrar-onerisi-stil';
  s.textContent = `
  .tekrar-onerisi{margin:14px 0 6px;padding:14px 14px 10px;border-radius:var(--r-md,14px);background:var(--primary-lt,#eef2ff);text-align:left}
  .tekrar-onerisi h3{margin:0 0 6px;font-size:1.05rem;color:var(--primary,#4f46e5)}
  .tekrar-onerisi p{margin:0 0 10px;font-size:.92rem;line-height:1.4}
  .tekrar-onerisi ul{list-style:none;margin:0 0 8px;padding:0}
  .tekrar-onerisi li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid rgba(0,0,0,.08)}
  .tekrar-onerisi li span{font-size:.9rem;line-height:1.3}
  .tekrar-onerisi li small{display:block;opacity:.75}
  .tekrar-onerisi li button{flex:none;padding:6px 12px;font-size:.85rem}
  .tekrar-onerisi .tekrar-not{font-size:.8rem;opacity:.75;margin:4px 0 0}`;
  document.head.appendChild(s);
}

window.tekrarOnerisiGoster = function(chapterId) {
  const eski = document.getElementById('tekrar-onerisi');
  if (eski) eski.remove();
  if (!window.karisikTekrarMi(chapterId)) return;
  const oneriler = window.tekrarOnerileri();
  if (!oneriler) return;                                   // 4 karışık bölüm henüz bitmedi
  const kart = document.querySelector('#screen-results .results-card');
  if (!kart) return;
  stilEkle();
  const kutu = document.createElement('div');
  kutu.id = 'tekrar-onerisi';
  kutu.className = 'tekrar-onerisi';
  if (!oneriler.length) {
    kutu.innerHTML = '<h3>🎉 Kelime bilgin oturmuş</h3>' +
      '<p>4 karışık tekrarda hiçbir konuda üst üste hata yapmadın. 1-52. bölümlerdeki kelimeleri sağlam biliyorsun!</p>';
  } else {
    kutu.innerHTML = '<h3>📌 Bu bölümleri tekrar yapmalısın</h3>' +
      '<p>Karışık tekrarlarda bu konuların kelimelerinde üst üste hata yaptın. ' +
      'Oradaki kelime bilgin hâlâ oturmamış; bu bölümleri bir kez daha yaparsan kalıcı olur.</p>';
    const ul = document.createElement('ul');
    oneriler.forEach(o => {
      const meta = (window.CHAPTERS || []).find(c => c.id === o.ch) || {};
      const li = document.createElement('li');
      const yazi = document.createElement('span');
      yazi.innerHTML = `<strong>${meta.emoji || '📘'} ${o.ch}. Bölüm: ${meta.name || ''}</strong>` +
        `<small>${o.soru} sorudan ${o.yanlis} tanesini yanlış yaptın</small>`;
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = 'Tekrar yap';
      btn.setAttribute('data-bolum', String(o.ch));
      btn.onclick = () => window.startChapter(o.ch);
      li.appendChild(yazi); li.appendChild(btn);
      ul.appendChild(li);
    });
    kutu.appendChild(ul);
    const not = document.createElement('p');
    not.className = 'tekrar-not';
    not.textContent = 'Bu sadece bir öneri. Hangi bölümü ne zaman tekrar edeceğin tamamen senin seçimin.';
    kutu.appendChild(not);
  }
  const eylemler = kart.querySelector('.results-actions');
  kart.insertBefore(kutu, eylemler || null);
};
