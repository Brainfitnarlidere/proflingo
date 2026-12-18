import { test, expect, Page } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// 2026-12-14: IT 7. bölüm "Completa la scena": bütün parçalar yerleşmiş görünüyor ama soru
// geçmiyordu. Neden: yerleşen parçalar yan çubukta görünmez halde yer kaplıyor, son parça
// kaydırılabilir çubuğun görünmeyen altında kalıyordu. Bu testler bunun ve benzerlerinin
// EN/IT/DE bütün bölümlerde bir daha olmamasını denetler.

const DILLER = ['en', 'it', 'de'];

async function dilSec(page: Page, dil: string) {
  await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
  await page.reload(); await page.waitForTimeout(1500);
}

async function sahte(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__dogru = []; w.correctAns = (_: any, tur: string) => w.__dogru.push(tur);
    w.__can = 0; w.loseHeart = () => { w.__can++; };
    w.playTTS = () => {}; w.playNativeTTS = () => {}; w.startWinnerMode = () => {}; w.onQuizDone = () => {};
    // Fareyle sürükle-bırak (masaüstü Safari/Chrome): bırakma noktası verilir
    w.__birak = (key: string, hedef: Element, x: number, y: number) => {
      const dt = new DataTransfer(); dt.setData('text/plain', key);
      hedef.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x, clientY: y }));
    };
    w.__merkez = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  });
}

for (const [ad, boyut] of [['masaüstü', { width: 1000, height: 650 }], ['telefon', { width: 390, height: 760 }]] as const) {
  test(`sahne (${ad}): EN/IT/DE her sahnede son parça görünür kalır ve soru biter`, async ({ page }) => {
    test.setTimeout(240000);
    await page.setViewportSize(boyut);
    await setupApp(page, { confirm: false }); await register(page);
    const hatalar: string[] = [];
    for (const dil of DILLER) {
      await dilSec(page, dil); await sahte(page);
      const r = await page.evaluate(async () => {
        const w = window as any; const out: string[] = []; let sahneSay = 0;
        for (let id = 1; id <= 91; id++) {
          const ch = w.CHAPTER_DATA[id];
          if (!ch || !ch.isReview) continue;
          w.startChapter(id); await new Promise(r => setTimeout(r, 30));
          const qs = w.gameState.questions;
          const i = qs.findIndex((q: any) => q.type === 'drag-drop-scene');
          if (i < 0) continue;
          sahneSay++;
          w.__dogru = []; w.__can = 0;
          w.gameState.qIndex = i; w.renderQuestion(); w.stopTimer && w.stopTimer();
          await new Promise(r => setTimeout(r, 50));
          const sb = document.getElementById('scene-parts')!;
          for (let n = 0; n < qs[i].zones.length; n++) {
            const kalan = Array.from(sb.querySelectorAll('.scene-draggable')).filter((e: any) => e.style.display !== 'none') as HTMLElement[];
            if (!kalan.length) { out.push(id + ': parça bitti ama halka kaldı'); break; }
            // Kalan parçaların hepsi çubuğun GÖRÜNEN alanında olmalı ya da ilki görünmeli
            const sr = sb.getBoundingClientRect(); const ir = kalan[0].getBoundingClientRect();
            if (ir.top < sr.top - 1 || ir.bottom > sr.bottom + 1) out.push(`${id}: kalan parça görünmüyor (${kalan.length} kaldı)`);
            const el = kalan[kalan.length - 1];          // en alttaki parçayı yerleştir (en kötü durum)
            const zone = document.querySelector(`.scene-drop-zone[data-key="${el.dataset.key}"]`)!;
            const m = w.__merkez(zone);
            w.__birak(el.dataset.key, document.elementFromPoint(m.x, m.y) || zone, m.x, m.y);
          }
          await new Promise(r => setTimeout(r, 1100));
          if (w.__dogru.length !== 1) out.push(`${id}: soru bitmedi/çift bitti (${JSON.stringify(w.__dogru)})`);
          if (w.__can) out.push(`${id}: doğru yerleştirmede can gitti (${w.__can})`);
        }
        return { out, sahneSay };
      });
      expect(r.sahneSay, dil).toBeGreaterThanOrEqual(4);
      hatalar.push(...r.out.map(x => dil + ' ' + x));
    }
    expect(hatalar).toEqual([]);
  });
}

test('sahne: bitişik halkalar (el/parmak), dokun-yerleştir, ipucu, boş alana bırakma', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await setupApp(page, { confirm: false }); await register(page);
  await dilSec(page, 'it'); await sahte(page);
  const r = await page.evaluate(async () => {
    const w = window as any;
    w.startChapter(7); await new Promise(r => setTimeout(r, 30));
    const qs = w.gameState.questions; const i = qs.findIndex((q: any) => q.type === 'drag-drop-scene');
    w.gameState.qIndex = i; w.renderQuestion(); await new Promise(r => setTimeout(r, 50));
    const z = (k: string) => document.querySelector(`.scene-drop-zone[data-key="${k}"]`)!;
    const p = (k: string) => document.querySelector(`.scene-draggable[data-key="${k}"]`) as HTMLElement;
    const bg = document.getElementById('scene-background')!;
    const sonuc: any = {};
    // 1) El parçası, el halkasıyla parmak halkasının arasına (ele daha yakın) bırakılır: kabul
    const el = w.__merkez(z('ch6_hand')), parmak = w.__merkez(z('ch6_finger'));
    const x = el.x + (parmak.x - el.x) * 0.4, y = el.y + (parmak.y - el.y) * 0.4;
    w.__birak('ch6_hand', document.elementFromPoint(x, y) || bg, x, y);
    sonuc.elDoldu = z('ch6_hand').getAttribute('data-dolu');
    // 2) Boş alana bırakma: ceza yok
    const r0 = bg.getBoundingClientRect();
    w.__birak('ch6_foot', bg, r0.left + 5, r0.top + 5);
    sonuc.bosAlanCan = w.__can;
    // 3) Yanlış halkaya 2 kez: 2 can, doğru halka parlar
    const ag = w.__merkez(z('ch6_mouth'));
    w.__birak('ch6_head', z('ch6_mouth'), ag.x, ag.y);
    w.__birak('ch6_head', z('ch6_mouth'), ag.x, ag.y);
    sonuc.yanlisCan = w.__can;
    sonuc.ipucu = z('ch6_head').classList.contains('sahne-ipucu');
    // 4) Dokun-seç-dokun-yerleştir
    for (const k of qs[i].zones.map((q: any) => q.key)) {
      if (z(k).getAttribute('data-dolu') === '1') continue;
      p(k).click(); (z(k) as HTMLElement).click();
    }
    await new Promise(r => setTimeout(r, 1100));
    sonuc.dogru = w.__dogru;
    return sonuc;
  });
  expect(r.elDoldu).toBe('1');
  expect(r.bosAlanCan).toBe(0);
  expect(r.yanlisCan).toBe(2);
  expect(r.ipucu).toBe(true);
  expect(r.dogru).toEqual(['scene']);
});

test('bekçi: parça kalmadığı halde soru bitmezse 9 sn sonra geçer', async ({ page }) => {
  await setupApp(page, { confirm: false }); await register(page);
  await sahte(page);
  const r = await page.evaluate(async () => {
    const w = window as any;
    w.startChapter(7); await new Promise(r => setTimeout(r, 30));
    const qs = w.gameState.questions; const i = qs.findIndex((q: any) => q.type === 'drag-drop-scene');
    w.gameState.qIndex = i; w.renderQuestion(); await new Promise(r => setTimeout(r, 50));
    // Bozuk durum taklidi: parçalar gitmiş ama halkalar dolmamış
    document.querySelectorAll('.scene-draggable').forEach((e: any) => { e.style.display = 'none'; });
    const gercek = Date.now; let ek = 0; Date.now = () => gercek() + ek;
    w.__takilmaBekcisiKontrol(); const once = w.__dogru.length;
    ek = 5000; w.__takilmaBekcisiKontrol(); const bes = w.__dogru.length;
    ek = 9500; w.__takilmaBekcisiKontrol(); const dokuz = w.__dogru.length;
    ek = 20000; w.__takilmaBekcisiKontrol();
    Date.now = gercek;
    return { once, bes, dokuz, son: w.__dogru };
  });
  expect(r.once).toBe(0);
  expect(r.bes).toBe(0);
  expect(r.dokuz).toBe(1);
  expect(r.son).toEqual(['bekci']);
});

test('bütün bölümler EN/IT/DE: eşleştirme ve 10\'lu liste soruları gerçek bırakmayla biter', async ({ page }) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 390, height: 760 });
  await setupApp(page, { confirm: false }); await register(page);
  const hatalar: string[] = [];
  for (const dil of DILLER) {
    await dilSec(page, dil); await sahte(page);
    const r = await page.evaluate(async () => {
      const w = window as any; const out: string[] = []; let say = 0;
      for (let id = 1; id <= 91; id++) {
        const ch = w.CHAPTER_DATA[id];
        if (!ch || ch.paragrafMode || (w.bolumAcikMi && !w.bolumAcikMi(id))) continue;
        w.startChapter(id); await new Promise(r => setTimeout(r, 20));
        if (!ch.isReview) { w.gameState.learnedKeys = (ch.batches ? ch.batches[0] : Object.keys(ch.items)); w.startQuizPhase(); }
        const qs = w.gameState.questions;
        for (let i = 0; i < qs.length; i++) {
          const q = qs[i];
          if (q.type !== 'match-pairs' && q.type !== 'matching-list-10') continue;
          say++; w.__dogru = []; w.__can = 0;
          w.gameState.qIndex = i; w.renderQuestion(); w.stopTimer && w.stopTimer();
          await new Promise(r => setTimeout(r, 20));
          const kok = document.getElementById(q.type === 'match-pairs' ? 'quiz-match-pairs' : 'quiz-matching-list')!;
          const parcalar = Array.from(kok.querySelectorAll('[draggable="true"]')) as HTMLElement[];
          for (const p of parcalar) {
            const d = ch.items[p.dataset.key!];
            const yazi = ch.isQAMode ? d.sentence : d.word;
            const hedef = kok.querySelector(`.list-dropzone[data-key="${p.dataset.key}"]`)
              || Array.from(kok.querySelectorAll('.match-dropzone')).find((z: any) => !z.classList.contains('is-matched') && z.textContent.trim() === yazi);
            if (!hedef) continue;
            const m = w.__merkez(hedef); w.__birak(p.dataset.key, hedef, m.x, m.y);
          }
          await new Promise(r => setTimeout(r, 900));
          if (w.__dogru.length !== 1) out.push(`${id} ${q.type}: bitmedi (${parcalar.length} parça)`);
          if (w.__can) out.push(`${id} ${q.type}: doğru bırakmada can gitti`);
          break; // bölüm başına bir tane yeter
        }
      }
      return { out, say };
    });
    expect(r.say, dil).toBeGreaterThan(30);
    hatalar.push(...r.out.map(x => dil + ' ' + x));
  }
  expect(hatalar).toEqual([]);
});
