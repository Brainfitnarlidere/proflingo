// Prof Lingo — e-posta metinleri (hatırlatma + satış serileri). Metni değiştirmek için sadece bu dosyayı düzenle.
// Satış serisi kitleye göre ayrılır (bkz. kitle()):
//   soğuk = hiç bölüm bitirmemiş, ılık = 1-2 bölüm bitirmiş, sıcak = 3 ücretsiz bölümü bitirmiş (ödeme duvarında).
// Yazım yöntemi: retorik (ethos = güven, pathos = duygu, logos = mantık, kairos = doğru an) + "kaygan yokuş":
// her cümle bir sonrakini okutur, sonunda tek bir düğmeye götürür. Uydurma rakam, yorum ya da sahte aciliyet yok.

export const FIYAT = {
  p45: { normal: '2.200', kampanya: '950', gunluk: '2,60' },
  p90: { normal: '4.400', kampanya: '1.250', gunluk: '3,42' },
};
export const ILETISIM = {
  telefon: '0531 820 1470',
  telefonLink: 'tel:+905318201470',
  eposta: 'proflingo.com@gmail.com',
};

export type Kisi = { ad: string; tamamlanan: number };
export type Kitle = 'soguk' | 'ilik' | 'sicak';
export type Eposta = { konu: string; onizleme: string; baslik: string; govde: string; buton: string };

export function kitle(tamamlanan: number): Kitle {
  return tamamlanan >= 3 ? 'sicak' : tamamlanan >= 1 ? 'ilik' : 'soguk';
}

function kacis(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
function ilkAd(ad: string): string {
  const a = String(ad || '').trim().split(/\s+/)[0] || '';
  return a ? a.charAt(0).toLocaleUpperCase('tr-TR') + a.slice(1).toLocaleLowerCase('tr-TR') : '';
}
function selam(k: Kisi): string {
  const a = ilkAd(k.ad);
  return a ? `Merhaba ${kacis(a)},` : 'Merhaba,';
}
// Paragraflar: her satır ayrı <p> (kısa paragraf = kolay okuma)
const P = (...satirlar: string[]) => satirlar.map((s) => `<p>${s}</p>`).join('\n');
const B = (s: string) => `<b>${s}</b>`;

const FIYAT_KUTUSU = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-collapse:separate;border-spacing:0 10px">
  <tr><td style="background:#EDE9FF;border-radius:14px;padding:14px 16px">
    <div style="font-weight:700;color:#1A1A2E">45 bölüm · 1 yıl</div>
    <div style="margin-top:4px"><s style="color:#8a8aa0">${FIYAT.p45.normal} TL</s> &nbsp;<b style="color:#5A52D5;font-size:20px">${FIYAT.p45.kampanya} TL</b></div>
  </td></tr>
  <tr><td style="background:#6C63FF;border-radius:14px;padding:14px 16px;color:#fff">
    <div style="font-weight:700">90 bölümün tamamı · 1 yıl &nbsp;<span style="background:#FFD54F;color:#1A1A2E;border-radius:8px;padding:2px 8px;font-size:12px">EN AVANTAJLI</span></div>
    <div style="margin-top:4px"><s style="opacity:.75">${FIYAT.p90.normal} TL</s> &nbsp;<b style="font-size:20px">${FIYAT.p90.kampanya} TL</b></div>
  </td></tr>
</table>
<p style="margin:0 0 6px">Satın almak ve bilgi almak için <a href="${ILETISIM.telefonLink}" style="color:#5A52D5;font-weight:700">${ILETISIM.telefon}</a> numaralı telefondan bizlere ulaşabilirsiniz.</p>`;

// Ortak bloklar
const YONTEM = P(
  `Prof Lingo'da her bölüm aynı üç adımla ilerler:`,
  `${B('1. Görürsün.')} Kelime ya da cümle bir resimle gelir. Beynin onu bir çeviri olarak değil, bir görüntü olarak kaydeder.`,
  `${B('2. Duyarsın.')} Doğal bir ses onu söyler. Kulağın, kelimenin gerçekte nasıl duyulduğuna alışır.`,
  `${B('3. Söylersin.')} Mikrofona sen söylersin, Prof Lingo dinler ve doğru olup olmadığını hemen gösterir.`,
);
const VIZYON = P(
  `Prof Lingo'yu kurarken kendimize tek bir hedef koyduk: ${B("Türkiye'de isteyen herkes İngilizce konuşabilsin.")}`,
  `"İsteyen herkes" derken gerçekten herkesi kastediyoruz. Okulda dersten kaçan da, yıllar önce bırakan da, "benim kafam basmaz" diyen de.`,
  `Bu yüzden Prof Lingo'yu telefonda, hiçbir şey indirmeden çalışacak şekilde yaptık. Bölümleri kısa tuttuk. Fiyatı da bir kursun çok altında tuttuk; çünkü dil öğrenmek bir ayrıcalık olmamalı.`,
);

// ── 3 gün gelmeyenlere hatırlatma ──
export function hatirlatmaEpostasi(k: Kisi): Eposta {
  const ilerleme = k.tamamlanan > 0
    ? `Şimdiye kadar ${B(`${k.tamamlanan} bölüm`)} bitirdin. O emek hâlâ orada, seni bekliyor.`
    : `İlk bölüm sadece birkaç dakika sürüyor. Bir kez başlayınca gerisi kendiliğinden geliyor.`;
  return {
    konu: `${ilkAd(k.ad) ? ilkAd(k.ad) + ', seni' : 'Seni'} özledik! Kaldığın yer seni bekliyor 🦉`,
    onizleme: 'Bugün sadece 10 dakika ayırman yeterli.',
    baslik: 'Prof Lingo seni bekliyor',
    govde: P(
      selam(k),
      `3 gündür Prof Lingo'ya uğramadın. Bunu bir sitem olarak değil, bir hatırlatma olarak yazıyoruz.`,
      `Dil öğrenmenin sırrı uzun saatler değil, ${B('her gün biraz')} tekrar etmek. Ara uzadıkça geri dönmek zorlaşır; kısa tutarsan hiç zorlaşmaz.`,
      ilerleme,
      `Bugün sadece 10 dakika ayır, kaldığın yerden devam et. Sonra kendine teşekkür edeceksin. 💜`,
    ),
    buton: 'Derse devam et',
  };
}

// ── SOĞUK KİTLE: kayıt olmuş, henüz bölüm bitirmemiş. Önce güven ve merak, sonra teklif. ──
const SOGUK: ((k: Kisi) => Eposta)[] = [
  (k) => ({
    konu: 'Dil öğrenmeye hazır mısın?',
    onizleme: "Cevabın 'evet' ise sadece 10 dakikan yeter.",
    baslik: 'Sana tek bir soru soracağız',
    govde: P(
      selam(k),
      `Sana tek bir soru soracağız. Ama önce küçük bir itiraf.`,
      `Çoğumuz yabancı dile defalarca başladık. Kitaplar aldık, uygulamalar indirdik, "bu sefer olacak" dedik. Sonra hayat araya girdi ve bıraktık.`,
      `Sorun sende değildi. ${B('Sorun, başlangıcın fazla ağır olmasıydı.')}`,
      `Prof Lingo'yu bu yüzden hafif tuttuk. Bir bölüm birkaç dakika sürüyor: resme bakıyorsun, doğal bir sesten duyuyorsun, sonra sen söylüyorsun. Ezber yok, kalın kitap yok.`,
      `Hesabın hazır ve ${B('ilk 3 bölüm tamamen ücretsiz.')} Kredi kartı da istemiyoruz.`,
      `Şimdi o soruyu sorabiliriz: ${B('Dil öğrenmeye hazır mısın?')}`,
      `Cevabın "evet" ise aşağıdaki düğmeye bas ve ilk bölümü bitir. Gerisini birlikte konuşuruz.`,
    ),
    buton: 'İlk bölümü başlat',
  }),
  (k) => ({
    konu: 'Artık anlayıp konuşamamaktan sıkılmadın mı?',
    onizleme: 'Kelimeler aklında ama ağzından çıkmıyorsa, bunu oku.',
    baslik: 'Anlıyorsun ama konuşamıyorsun',
    govde: P(
      selam(k),
      `Bir dizide, bir şarkıda, yolda sana bir şey soran bir turistte...`,
      `Kelimeleri tanıyorsun. Ne dendiğini aşağı yukarı anlıyorsun. Ama sıra cevap vermeye gelince boğazında bir şey düğümleniyor.`,
      `Bu his çok tanıdık, değil mi?`,
      `Okulda yıllarca dil dersi gördük. Bize kuralları öğrettiler ama ${B('konuşmayı öğretmediler.')} Çünkü konuşmak bir bilgi değil, bir alışkanlık. Alışkanlık da ancak her gün biraz yaparak oluşur.`,
      `Prof Lingo'da her bölümde sen konuşuyorsun. Mikrofona söylüyorsun, Prof Lingo hemen "doğru" ya da "bir daha dene" diyor. Seni duyan, yargılayan kimse yok; sadece sen ve telefonun.`,
      `İlk 3 bölüm ücretsiz. Bugün birini dene ve ağzından çıkan ilk doğru cümlenin hissini yaşa.`,
    ),
    buton: 'Konuşmaya başla',
  }),
  (k) => ({
    konu: 'Sistem doğru olunca dil öğrenmek çok kolay!',
    onizleme: 'Sorun sende değil, yöntemdeydi. İşte farkı.',
    baslik: 'Yetenek değil, yöntem',
    govde: P(
      selam(k),
      `"Benim dile yeteneğim yok" diyen çok insan tanıyoruz.`,
      `Ama bir düşün: Hepimiz Türkçeyi hiç ders almadan öğrendik. Kural ezberlemedik. Gördük, duyduk, tekrar ettik ve bir gün konuşmaya başladık.`,
      `Demek ki mesele yetenek değil. ${B('Mesele sistem.')}`,
    ) + YONTEM + P(
      `Kısa bölümler, her gün biraz tekrar ve gerçek hayattan durumlar: selamlaşma, alışveriş, restoran, yol tarifi, otel, doktor.`,
      `Sistem doğru olunca dil öğrenmek gerçekten kolaylaşıyor. Bunu görmenin en kısa yolu ilk bölümü açmak.`,
    ),
    buton: 'Sistemi dene',
  }),
  (k) => ({
    konu: "Vizyonumuz: Türkiye'de isteyen herkes İngilizce konuşacak!",
    onizleme: 'Prof Lingo neden var ve neden fiyatı bu kadar düşük?',
    baslik: 'Neden Prof Lingo?',
    govde: P(selam(k)) + VIZYON + P(
      `Senden tek bir şey istiyoruz: Bu vizyonun bir parçası ol. Önce ücretsiz bölümlerle başla, beğenirsen yola birlikte devam edelim.`,
      `Devam etmek istediğinde fiyatlar şöyle:`,
    ) + FIYAT_KUTUSU,
    buton: 'Hemen başla',
  }),
  (k) => ({
    konu: 'Herkes yabancı dil öğrenebilir, bir daha gelmeyecek bu indirim fırsatı ile hemen başla.',
    onizleme: `90 bölümün tamamı ${FIYAT.p90.normal} TL yerine ${FIYAT.p90.kampanya} TL.`,
    baslik: 'Herkes öğrenebilir. Sen de.',
    govde: P(
      selam(k),
      `Bu e-postayı kısa tutacağız, çünkü söyleyeceğimiz şey basit:`,
      `${B('Herkes yabancı dil öğrenebilir.')} Yaşın, mesleğin, okuldaki notların fark etmez. Gereken tek şey doğru bir sistem ve her gün birkaç dakika.`,
      `Sistemi biz hazırladık. Birkaç dakikayı sen ayıracaksın.`,
      `Şu an kampanya fiyatlarındayız. 45 bölümlük paket normalde ${FIYAT.p45.normal} TL, şimdi ${B(FIYAT.p45.kampanya + ' TL')}. 90 bölümün tamamı normalde ${FIYAT.p90.normal} TL, şimdi ${B(FIYAT.p90.kampanya + ' TL')}.`,
      `Ertelemek için her zaman bir sebep bulunur. Başlamak için ise bu fiyat iyi bir sebep.`,
    ) + FIYAT_KUTUSU,
    buton: 'Hemen başla',
  }),
];

// ── ILIK KİTLE: 1-2 bölüm bitirmiş. Başladığını hatırlat, yarım kalanı tamamlat, sonra teklif. ──
const ILIK: ((k: Kisi) => Eposta)[] = [
  (k) => ({
    konu: 'Başladın bile. Şimdi bırakma 💪',
    onizleme: 'İlk adım en zoruydu ve onu attın.',
    baslik: 'En zor kısmı geride bıraktın',
    govde: P(
      selam(k),
      `Bir şeyi fark ettin mi? ${B(`${k.tamamlanan} bölüm`)} bitirdin.`,
      `Küçük görünebilir. Ama dil öğrenmeye niyetlenenlerin çoğu ilk adımı hiç atmaz. Sen attın.`,
      `Şimdi önemli olan tek şey ${B('zinciri koparmamak.')} Yarım kalan bir iş akılda kalır, insanı rahatsız eder. Bu rahatsızlığı bir avantaja çevir: Bugün bir bölüm daha bitir.`,
      `İlk 3 bölüm ücretsiz; yani bir sonraki bölüm de hediye.`,
    ),
    buton: 'Bir sonraki bölüm',
  }),
  (k) => ({
    konu: 'Artık anlayıp konuşamamaktan sıkılmadın mı?',
    onizleme: 'Bitirdiğin bölümlerde bir şey değişti. Fark ettin mi?',
    baslik: 'Konuşmak bir alışkanlık',
    govde: P(
      selam(k),
      `Yıllarca dil dersi görüp yine de konuşamamak... Bu, ülkemizde neredeyse herkesin ortak hikâyesi.`,
      `Peki neden?`,
      `Çünkü bize dil hep ${B('bir ders')} olarak öğretildi. Kurallar, testler, boşluk doldurmalar. Oysa konuşmak bir ders değil, ${B('bir alışkanlık.')}`,
      `Bitirdiğin bölümlerde bunu biraz hissettin: Resme baktın, sesi duydun, kendin söyledin. Bir dahaki sefere o kelime aklına daha hızlı geldi.`,
      `İşte bu, alışkanlığın başladığı yer. Bunu her gün tekrarlarsan "anlıyorum ama konuşamıyorum" cümlesi bir gün kendiliğinden biter.`,
    ),
    buton: 'Pratiğe devam et',
  }),
  (k) => ({
    konu: 'Sistem doğru olunca dil öğrenmek çok kolay!',
    onizleme: 'Neden bu sefer farklı hissettirdiğini anlatalım.',
    baslik: 'Bu sefer neden farklı?',
    govde: P(
      selam(k),
      `Prof Lingo'da birkaç bölüm yaptın. Belki şunu fark ettin: Hiç ezber yapmadın ama kelimeler aklında kaldı.`,
      `Bu bir tesadüf değil.`,
    ) + YONTEM + P(
      `Görmek, duymak ve söylemek aynı anda olunca öğrenme hızlanıyor. Kısa bölümler sayesinde de sıkılmadan, her gün devam edebiliyorsun.`,
      `Önünde selamlaşmadan restorana, doktordan telefon konuşmalarına kadar gerçek hayattan bölümler var. Hepsine tek pakette ulaşmak istersen:`,
    ) + FIYAT_KUTUSU,
    buton: "Prof Lingo'yu aç",
  }),
  (k) => ({
    konu: "Vizyonumuz: Türkiye'de isteyen herkes İngilizce konuşacak!",
    onizleme: 'Sen bu yolculuğa çoktan başladın.',
    baslik: 'Sen de bu hikâyenin parçasısın',
    govde: P(selam(k)) + VIZYON + P(
      `Sen bu yola ${B(`${k.tamamlanan} bölüm`)} bitirerek çoktan çıktın. Şimdi yolun devamını açma zamanı.`,
    ) + FIYAT_KUTUSU,
    buton: 'Yola devam et',
  }),
  (k) => ({
    konu: 'Herkes yabancı dil öğrenebilir, bir daha gelmeyecek bu indirim fırsatı ile hemen başla.',
    onizleme: `45 bölüm ${FIYAT.p45.kampanya} TL, 90 bölüm ${FIYAT.p90.kampanya} TL.`,
    baslik: 'Kanıtı zaten gördün',
    govde: P(
      selam(k),
      `"Herkes yabancı dil öğrenebilir" cümlesi bir slogan gibi gelebilir. Ama sen bunun kanıtını gördün: ${B(`${k.tamamlanan} bölüm`)} bitirdin.`,
      `Aynı sistemle 45 bölüm, 90 bölüm de bitirilir. Tek fark zaman ve süreklilik.`,
      `Şu an kampanya fiyatlarındayız: 45 bölüm ${FIYAT.p45.normal} TL yerine ${B(FIYAT.p45.kampanya + ' TL')}, 90 bölümün tamamı ${FIYAT.p90.normal} TL yerine ${B(FIYAT.p90.kampanya + ' TL')}.`,
      `Başladığın işi yarım bırakma. Bu fiyatla tamamlamak hiç bu kadar kolay olmadı.`,
    ) + FIYAT_KUTUSU,
    buton: 'Hemen devam et',
  }),
];

// ── SICAK KİTLE: 3 ücretsiz bölümü bitirmiş, ödeme ekranını görmüş. Doğrudan teklif + itirazlara cevap. ──
const SICAK: ((k: Kisi) => Eposta)[] = [
  (k) => ({
    konu: 'İlk 3 bölümü bitirdin. Şimdi ne olacak?',
    onizleme: 'Tebrikler! Asıl yolculuk şimdi başlıyor.',
    baslik: 'Tebrikler! 🎉',
    govde: P(
      selam(k),
      `Önce tebrik edelim: Ücretsiz bölümlerin hepsini bitirdin. Bu, işi gerçekten ciddiye aldığını gösteriyor.`,
      `Şimdi sana dürüst olalım. Bundan sonrası için iki yol var.`,
      `${B('Birinci yol:')} Burada durmak. Öğrendiğin kelimeler birkaç hafta içinde yavaş yavaş unutulur ve bir gün yeniden sıfırdan başlarsın.`,
      `${B('İkinci yol:')} Kaldığın yerden devam etmek. Her gün birkaç dakikayla, selamlaşmadan restorana, doktordan telefon konuşmalarına kadar adım adım ilerlemek.`,
      `İkinci yolu seçenler için kampanya fiyatlarımız şöyle:`,
    ) + FIYAT_KUTUSU,
    buton: 'Kaldığım yerden devam',
  }),
  (k) => ({
    konu: 'Herkes yabancı dil öğrenebilir, bir daha gelmeyecek bu indirim fırsatı ile hemen başla.',
    onizleme: `90 bölümün tamamı ${FIYAT.p90.normal} TL yerine ${FIYAT.p90.kampanya} TL.`,
    baslik: 'Kanıtı kendin yaşadın',
    govde: P(
      selam(k),
      `3 bölüm önce belki sen de "ben dil öğrenemem" diyordun.`,
      `Şimdi geriye bak: Kelimeleri gördün, duydun, kendi sesinle söyledin ve doğru söyledin. ${B('Herkes yabancı dil öğrenebilir')} cümlesinin kanıtı sensin.`,
      `Şu an kampanya fiyatlarındayız. 90 bölümün tamamı ${FIYAT.p90.normal} TL yerine ${B(FIYAT.p90.kampanya + ' TL')}; yani yüzde 72 indirim. 45 bölüm ise ${FIYAT.p45.normal} TL yerine ${B(FIYAT.p45.kampanya + ' TL')}.`,
      `Bu fırsatı kaçırıp aylar sonra "keşke o zaman başlasaydım" demeni istemeyiz.`,
    ) + FIYAT_KUTUSU,
    buton: 'Paketimi seçeyim',
  }),
  (k) => ({
    konu: `Günde ${FIYAT.p45.gunluk} TL ile her gün yeni bir dil ☕`,
    onizleme: 'Bir bardak çaydan daha ucuz. Hesabını birlikte yapalım.',
    baslik: 'Hesabını birlikte yapalım',
    govde: P(
      selam(k),
      `Fiyatı bir de şöyle düşünelim.`,
      `45 bölümlük paket ${FIYAT.p45.kampanya} TL ve bir yıl boyunca senin. 365 güne bölünce ${B(`günde ${FIYAT.p45.gunluk} TL`)} ediyor.`,
      `90 bölümün tamamı ${FIYAT.p90.kampanya} TL. O da ${B(`günde ${FIYAT.p90.gunluk} TL`)}.`,
      `Bir bardak çaydan, bir simitten daha az. Bir dil kursunun tek bir aylık ücretiyle karşılaştırınca fark daha da büyüyor.`,
      `Üstelik ne yola çıkman ne de bir saate yetişmen gerekiyor. Telefonun yanındaysa dersin de yanında.`,
    ) + FIYAT_KUTUSU,
    buton: 'Paketimi seçeyim',
  }),
  (k) => ({
    konu: 'Sistem doğru olunca dil öğrenmek çok kolay!',
    onizleme: '3 bölümde işe yaradığını gördün. 90 bölümde neler olur?',
    baslik: 'İşe yaradığını gördün',
    govde: P(
      selam(k),
      `İlk 3 bölümde sistemin nasıl çalıştığını gördün.`,
    ) + YONTEM + P(
      `Şimdi bunu 90 bölüm boyunca düşün: Selamlaşma, sayılar, günlük hayat, alışveriş, restoran, yol tarifi, otel, doktor, telefon konuşmaları, dinleme ve okuma paragrafları...`,
      `Her biri aynı kolaylıkta, aynı kısa adımlarla. ${B('Sistem değişmiyor, sadece sen ilerliyorsun.')}`,
    ) + FIYAT_KUTUSU,
    buton: 'Devam etmek istiyorum',
  }),
  (k) => ({
    konu: 'Seni durduran ne? 🤔',
    onizleme: 'Zaman mı, para mı, yoksa "ya yapamazsam" mı?',
    baslik: 'Seni durduran ne?',
    govde: P(
      selam(k),
      `Ücretsiz bölümleri bitirdin ama henüz devam etmedin. Bunun bir sebebi vardır. Genelde şu üçünden biri olur:`,
      `${B('"Zamanım yok."')} Bir bölüm birkaç dakika sürüyor. Otobüste, kahve molasında, yatmadan önce. Günde 10 dakika yeterli.`,
      `${B('"Pahalı."')} 45 bölüm bir yıl boyunca ${FIYAT.p45.kampanya} TL, yani günde ${FIYAT.p45.gunluk} TL. Bir kursun çok küçük bir kısmı.`,
      `${B('"Ya yine yarıda bırakırsam?"')} Bu en dürüst olanı. Bölümler kısa olduğu için bırakmak zor; ara verirsen de sana hatırlatırız.`,
      `Başka bir sorun varsa bize söyle, birlikte çözelim.`,
    ) + FIYAT_KUTUSU,
    buton: 'Paketimi seçeyim',
  }),
  (k) => ({
    konu: "Vizyonumuz: Türkiye'de isteyen herkes İngilizce konuşacak!",
    onizleme: 'Bu yola birlikte çıkalım.',
    baslik: 'Birlikte gidelim',
    govde: P(selam(k)) + VIZYON + P(
      `Sen ilk 3 bölümü bitirerek bu vizyonun bir parçası olduğunu zaten gösterdin.`,
      `Şimdi seni yolun geri kalanına davet ediyoruz.`,
    ) + FIYAT_KUTUSU,
    buton: 'Davete evet',
  }),
];

const SERILER: Record<Kitle, ((k: Kisi) => Eposta)[]> = { soguk: SOGUK, ilik: ILIK, sicak: SICAK };
export const SERI_UZUNLUGU: Record<Kitle, number> = { soguk: SOGUK.length, ilik: ILIK.length, sicak: SICAK.length };

// adim = bu kişiye şimdiye kadar giden satış e-postası sayısı. Seri bitince baştan döner.
export function satisEpostasi(adim: number, k: Kisi, hedef: Kitle = kitle(k.tamamlanan)): Eposta {
  const seri = SERILER[hedef];
  return seri[((adim % seri.length) + seri.length) % seri.length](k);
}

// Satış serisi takvimi: kayıttan sonra 1., 3., 6., 10., 15., 21., 30. gün, sonra 14 günde bir.
const GUNLER = [1, 3, 6, 10, 15, 21, 30];
export function satisGunu(adim: number): number {
  return adim < GUNLER.length ? GUNLER[adim] : GUNLER[GUNLER.length - 1] + 14 * (adim - GUNLER.length + 1);
}

// ── Ortak şablon ──
export function epostaHtml(e: Eposta, siteUrl: string, iptalUrl: string): string {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${kacis(e.konu)}</title></head>
<body style="margin:0;background:#F7F5FF;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#1A1A2E;line-height:1.6;font-size:16px">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${kacis(e.onizleme)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #E4DFFF;border-radius:20px">
<tr><td style="padding:26px 24px 8px">
  <div style="font-weight:800;color:#6C63FF;font-size:22px">🦉 Prof Lingo</div>
  <h1 style="font-size:22px;margin:14px 0 6px;color:#1A1A2E">${kacis(e.baslik)}</h1>
  ${e.govde}
  <p style="text-align:center;margin:22px 0 8px"><a href="${siteUrl}" style="display:inline-block;background:#6C63FF;color:#fff;text-decoration:none;font-weight:700;padding:13px 28px;border-radius:14px">${kacis(e.buton)}</a></p>
  <p style="margin:18px 0 0">Sevgiyle,<br>Prof Lingo ekibi</p>
</td></tr>
<tr><td style="padding:16px 24px 22px;border-top:1px solid #E4DFFF;font-size:12px;color:#5b5b73">
  Bu e-postayı, Prof Lingo'dan kampanya ve hatırlatma e-postası almaya izin verdiğin için alıyorsun.
  Gönderen: Prof Lingo (Şavkı Şahan Yıldız) · <a href="mailto:${ILETISIM.eposta}" style="color:#5b5b73">${ILETISIM.eposta}</a> · ${ILETISIM.telefon}<br>
  Bu e-postaları artık almak istemiyorsan <a href="${iptalUrl}" style="color:#5A52D5">abonelikten çık</a>.
</td></tr>
</table></td></tr></table></body></html>`;
}

export function epostaDuzMetin(e: Eposta, siteUrl: string, iptalUrl: string): string {
  const duz = e.govde.replace(/<li[^>]*>/g, '- ').replace(/<\/(p|li|div|tr)>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
  return `${e.baslik}\n\n${duz}\n\n${e.buton}: ${siteUrl}\n\nSevgiyle,\nProf Lingo ekibi\n\n` +
    `Gönderen: Prof Lingo (Şavkı Şahan Yıldız) · ${ILETISIM.eposta} · ${ILETISIM.telefon}\nAbonelikten çık: ${iptalUrl}\n`;
}
