import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// 53-56: 1-52'den karışık tekrar; 4'ü bitince üst üste hata yapılan bölümler önerilir.
test.describe('Karışık tekrar ve tekrar önerisi', () => {
  test('53-56 bölümleri 1-52\'nin her yerinden, birbirinden farklı sorular üretir', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(() => {
      const w = window as any, out: any[] = [];
      for (const id of [53, 54, 55, 56]) {
        w.startChapter(id);
        const qs = w.gameState.questions, items = w.CHAPTER_DATA[id].items;
        const takip = qs.filter((q: any) => q.type !== 'speak');
        const hatalar: string[] = [];
        for (let i = 0; i < qs.length; i++) { try { w.gameState.qIndex = i; w.renderQuestion(); } catch (e: any) { hatalar.push(e.message); } }
        // şıklar: 4 tane, yazıları farklı, doğru cevap içinde
        const sikHatasi = takip.filter((q: any) => q.options.length !== 4 || !q.options.includes(q.key) ||
          new Set(q.options.map((k: string) => items[k].word.toLowerCase())).size !== 4).length;
        out.push({ id, n: qs.length, takip: takip.length, konusma: qs.length - takip.length,
          farkliOge: new Set(qs.map((q: any) => q.key)).size,
          kaynak: new Set(takip.map((q: any) => q.kaynakBolum)).size,
          enBuyukKaynak: Math.max(...takip.map((q: any) => q.kaynakBolum)),
          sikHatasi, hatalar, tekrarMi: w.CHAPTER_DATA[id].isReview });
      }
      w.stopTimer && w.stopTimer();
      return { out, havuz: Object.keys(w.karisikTekrarOgeleri()).length, son: w.CHAPTERS[w.CHAPTERS.length - 1].id };
    });
    expect(r.son).toBeGreaterThanOrEqual(60);   // 57 ve sonrası yeni bölümler
    expect(r.havuz).toBeGreaterThan(300);
    for (const b of r.out) {
      expect(b.hatalar).toEqual([]);
      expect(b.takip).toBe(28);
      expect(b.konusma).toBe(4);
      expect(b.farkliOge).toBe(b.n);          // aynı öğe iki kez sorulmaz
      expect(b.kaynak).toBe(28);             // her soru başka bir bölümden
      expect(b.enBuyukKaynak).toBeLessThanOrEqual(52);
      expect(b.sikHatasi).toBe(0);
    }
    expect(app.errors).toEqual([]);
  });

  test('4 karışık tekrar bitince üst üste hata yapılan bölümler önerilir, seçim kullanıcıda', async ({ page }) => {
    test.setTimeout(240_000);
    const app = await setupApp(page, { confirm: false });
    await register(page);
    const ZOR = [4, 9];   // bu bölümlerin kelimelerinde hep yanlış yapılır
    for (const id of [53, 54, 55, 56]) {
      await page.evaluate(async ({ id, ZOR }) => {
        const w = window as any;
        w.startWinnerMode = () => w.renderQuestion();     // Winner Mode araya girmesin
        w.okumaSuruyor = () => false;                     // testte okuma bitmesini bekleme
        w.startChapter(id);
        const g = w.gameState;                            // startChapter yeni durum nesnesi kurar
        const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
        while (g.qIndex < g.questions.length) {
          for (let t = 0; t < 60 && !g.answering; t++) await bekle(50);   // soru ekrana gelsin
          const i = g.qIndex, q = g.questions[i];
          if (q.type !== 'speak' && ZOR.includes(q.kaynakBolum)) {
            w.wrongAns(null, q, 'word');
            await bekle(1300);                            // yanlış sonrası tekrar cevap verilebilir
          }
          w.correctAns(null, 'word');
          for (let t = 0; t < 60 && g.qIndex === i; t++) await bekle(50);
        }
        const sonuc = document.getElementById('screen-results');
        for (let t = 0; t < 80 && sonuc!.classList.contains('hidden'); t++) await bekle(50);
      }, { id, ZOR });
      const kutu = page.locator('#tekrar-onerisi');
      if (id < 56) await expect(kutu).toHaveCount(0);    // 4'ü bitmeden öneri yok
    }
    const kutu = page.locator('#tekrar-onerisi');
    await expect(kutu).toBeVisible();
    await expect(kutu).toContainText('Bu bölümleri tekrar yapmalısın');
    await expect(kutu).toContainText('kelime bilgin hâlâ oturmamış');
    await expect(kutu).toContainText('senin seçimin');
    const onerilen = await kutu.locator('button[data-bolum]').evaluateAll(b => b.map(x => Number(x.getAttribute('data-bolum'))));
    expect(onerilen.sort((a, b) => a - b)).toEqual(ZOR);
    await expect(kutu).toContainText('4. Bölüm: Animals');

    await kutu.locator('button[data-bolum="4"]').click();
    expect(await page.evaluate(() => (window as any).gameState.chapterId)).toBe(4);
    await expect(page.locator('#tekrar-onerisi')).toBeHidden();   // bölüm 4 açıldı, öneri ekranı kapandı
    expect(app.errors).toEqual([]);
  });

  test('hiç hata yoksa övgü gösterilir; normal bölüm sonunda öneri çıkmaz', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    await page.evaluate(() => {
      const w = window as any;
      const temiz = Array.from({ length: 28 }, (_, i) => ({ ch: (i % 40) + 1, y: 0 }));
      const u = w.getCurrentUser();
      localStorage.setItem('lv_karisik_tekrar_' + u.id, JSON.stringify({ 53: temiz, 54: temiz, 55: temiz, 56: temiz }));
      w.gameState.chapterId = 56; w.showFinalResults(w.gameState);
    });
    await expect(page.locator('#tekrar-onerisi')).toContainText('Kelime bilgin oturmuş');
    await page.evaluate(() => { const w = window as any; w.gameState.chapterId = 12; w.showFinalResults(w.gameState); });
    await expect(page.locator('#tekrar-onerisi')).toHaveCount(0);
  });
});
