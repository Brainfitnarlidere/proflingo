// Abonelikten çıkma bağlantısı için imza: kişi kimliği + kanal, gizli anahtarla (ABONELIK_ANAHTARI) imzalanır.
// Böylece biri başkasının kimliğini yazarak onu abonelikten çıkaramaz.
const enc = new TextEncoder();

async function anahtar(): Promise<CryptoKey> {
  const gizli = Deno.env.get('ABONELIK_ANAHTARI');
  if (!gizli) throw new Error('ABONELIK_ANAHTARI tanımlı değil');
  return crypto.subtle.importKey('raw', enc.encode(gizli), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

export async function imzala(userId: string, kanal: string): Promise<string> {
  const sig = await crypto.subtle.sign('HMAC', await anahtar(), enc.encode(`${userId}:${kanal}`));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 32);
}

export async function dogrula(userId: string, kanal: string, imza: string): Promise<boolean> {
  if (!userId || !kanal || !imza) return false;
  const beklenen = await imzala(userId, kanal);
  if (beklenen.length !== imza.length) return false;
  let fark = 0;
  for (let i = 0; i < beklenen.length; i++) fark |= beklenen.charCodeAt(i) ^ imza.charCodeAt(i);
  return fark === 0;
}

// Bağlantının sorgu kısmı: u=<kimlik>&k=<kanal>&t=<imza>
export async function iptalSorgusu(userId: string, kanal: string): Promise<string> {
  return `u=${encodeURIComponent(userId)}&k=${kanal}&t=${await imzala(userId, kanal)}`;
}
