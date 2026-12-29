// Para, piyasa ve devlet. Oyunun içini bilmez; sunucu da bu dosyayı kullanacak.
// Bütün para tam sayıdır ve mangırla tutulur: on mangır bir gümüş sikke. Para yalnız darphanede doğar, sonra yalnız el değiştirir.
import { ESYA, SAKIN, hash } from './veri.js?v=f6205b47';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, GG = 864e5, r2 = x => Math.round(x * 100) / 100;
/** Devletin alışı ve satışı (piyasanın kaçı), rafının ve kişi hakkının sınırı, pazar vergisi (yüzde), kasanın ilk parası */
export const SIKKE = 10, ALIS = .35, SATIS = 1.5, RAF = 10, HAK = 3, VERGI = 5, KASA0 = 20000;
/** Bir gümüşten basılan mangır ve devletin payı */
export const BASIM = 100, BASIM_PAY = 10;
/** Bir bakır parçasından gümüş çıkma payı */
export const GUMUS_P = .015;
/** Piyasa: son yedi günün satışları, en az beş ayrı alıcı, günde en çok onda bir oynar, ilk fiyatın yarısı ile iki katı arasında kalır.
 *  Son iki sayı sayesinde devletten en ucuz alış (0,75) ile devlete en pahalı satış (0,70) hiç kesişmez */
export const PENCERE = 7, ALICI = 5, OYNAK = .1, DIP = .5, TAVAN = 2;
export const SERGI_EN = 12, DEFTER_EN = 80; const SATIS_EN = 900;
export const gunG = t => Math.floor(t / GG), taban = k => ESYA[k].d;
/** Ucuz mal onar onar satılır */
export const onluk = k => ESYA[k].d < 5, adet = k => onluk(k) ? 10 : 1;
const YASAK = new Set(['mangir', 'su', 'hamsu', 'sandal', 'kayik']);
export const satilir = k => !!ESYA[k] && !YASAK.has(k);
/** 124 mangır: "12 sikke 4 mangır" */
export const paraY = m => { m = Math.round(m); const s = Math.floor(m / SIKKE), k = m % SIKKE; return m >= SIKKE ? `${s} sikke${k ? ` ${k} mangır` : ''}` : `${m} mangır`; };

// ---- çağa göre ödeme. c: çağın sırası (0 Göçebe). ol: bir biriminin kaç mangır ettiği
export const BIRIM = [
  { ad: 'Takas', ac: 'Mal mala değişilir, para yoktur.' }, { ad: 'Takas', ac: 'Mal mala değişilir; ortak ambara koyan payını alır.' }, { ad: 'Takas', ac: 'Mal mala değişilir; ortak ambara koyan payını alır.' },
  { ad: 'Arpa', ol: 10, bir: 'ölçek arpa', ac: 'Fiyat arpa ölçeğiyle söylenir, kimin ne aldığı kil mühürle tutulur.' }, { ad: 'Gümüş', ol: 100, bir: 'şekel gümüş', ac: 'Gümüş teraziyle tartılır.' }, { ad: 'Sikke', ol: SIKKE, bir: 'sikke', ac: 'Devlet damgasını vurur, tartmak biter.' },
];
export const birim = c => BIRIM[Math.min(BIRIM.length - 1, Math.max(0, c | 0))];
/** Bir fiyatın o çağdaki söylenişi; takasta boş döner */
export const fiyatY = (m, c = 5) => { const b = birim(c); if (!b.ol) return ''; if (b.ol === SIKKE && b.ad === 'Sikke') return paraY(m); const n = m / b.ol; return `${n.toLocaleString('tr', { maximumFractionDigits: n < 10 ? 2 : 1 })} ${b.bir}`; };

// ---------- kayıt ----------
/** k: köylülerin keseleri, kasa: devlet, tk: senin serginin tası, b: basılmış bütün para, on: döşeme işi (m: malzemenin değeri, n: konan taş) */
export const ekoYeni = t => { const k = SAKIN.map((p, i) => 260 + Math.floor(hash(i, 5, 3) * 340)); return { v: 1, t, g: gunG(t), z: 0, r: 7, kasa: KASA0, k, tk: 0, b: KASA0 + k.reduce((a, q) => a + q, 0), stok: {}, his: {}, vk: 0, f: {}, a: {}, s: [], srg: [], no: 1, df: [], doy: {}, on: { m: 220, n: 0 } }; };
const tamS = (x, v = 0) => Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : v;
/** Kayıttan geleni temizler. kese: oyuncunun üstündeki para */
export function ekoTemiz(E, t, kese) {
  if (!E || typeof E !== 'object' || E.v !== 1) { const y = ekoYeni(t); y.b += tamS(kese); return y; } const y = ekoYeni(t);
  for (const q of ['kasa', 'tk', 'vk', 'no', 'z', 'r']) y[q] = tamS(E[q], y[q]); y.t = Math.min(t, tamS(E.t, t)); y.g = tamS(E.g, y.g); y.k = y.k.map((q, i) => tamS(E.k?.[i], q)); for (const q of ['f', 'a']) for (const k in E[q] || {}) if (satilir(k) && E[q][k] > 0) y[q][k] = kis(+E[q][k], taban(k) * DIP, taban(k) * TAVAN); for (const k in E.stok || {}) if (satilir(k)) { const n = Math.min(RAF, tamS(E.stok[k])); if (n) y.stok[k] = n; }
  for (const q of ['his', 'doy']) if (E[q] && typeof E[q] === 'object') y[q] = { ...E[q] }; if (Array.isArray(E.s)) y.s = E.s.filter(q => Array.isArray(q) && satilir(q[1]) && q[2] > 0 && q[3] >= 0).slice(-SATIS_EN); if (Array.isArray(E.df)) y.df = E.df.filter(q => Array.isArray(q) && (ESYA[q[2]] || q[2] === '')).slice(-DEFTER_EN);
  if (Array.isArray(E.srg)) y.srg = E.srg.filter(q => q && satilir(q.k) && q.n > 0 && (q.f > 0 || q.is && satilir(q.is[0]) && q.is[1] > 0)).slice(0, SERGI_EN).map(q => ({ no: tamS(q.no), k: q.k, n: tamS(q.n), f: q.is ? 0 : Math.max(1, tamS(q.f)), b: q.b === 10 ? 10 : 1, t: tamS(q.t, t), ...(q.is ? { is: [q.is[0], Math.max(1, tamS(q.is[1]))], gel: tamS(q.gel) } : {}) }));
  y.on = { m: Math.max(0, +E.on?.m || 0), n: tamS(E.on?.n) }; y.b = toplam(y) + tamS(kese); return y;
}
/** Dolaşan bütün para; oyuncunun kesesiyle birlikte her zaman basılan paraya eşittir */
export const toplam = E => E.kasa + E.tk + E.k.reduce((a, q) => a + q, 0), denk = (E, kese) => toplam(E) + kese === E.b;
/** Kaydın içindeki zar: aynı kayıt aynı günü yaşar */
export const zar = E => (E.r = (E.r * 16807 + 11) % 2147483647) / 2147483647;

// ---------- piyasa ----------
export const piyasa = (E, k) => E.f[k] ?? taban(k);
/** Devletin iki fiyatı. Bölünerek kazanılamasın diye alırken aşağı, satarken yukarı yuvarlar */
export const devAlir = (E, k, n) => Math.floor(piyasa(E, k) * ALIS * n + 1e-6), devSatar = (E, k, n) => Math.max(1, Math.ceil(piyasa(E, k) * SATIS * n - 1e-6));
/** Devletin para vereceği en küçük miktar */
export const enAz = (E, k) => Math.max(1, Math.ceil(1 / (piyasa(E, k) * ALIS) - 1e-6));
export function gunDon(E, t) { const g = gunG(t); if (g === E.g) return; E.g = g; E.a = { ...E.f }; E.his = {}; const s0 = t - PENCERE * GG; E.s = E.s.filter(q => q[0] > s0); for (const i in E.doy) if (t - E.doy[i] > GG) delete E.doy[i]; for (const k of new Set(E.s.map(q => q[1]))) hesapla(E, k); }
function hesapla(E, k) { const L = E.s.filter(q => q[1] === k); if (new Set(L.map(q => q[5])).size < ALICI) return; const F = L.map(q => q[3] / q[2]).sort((a, b) => a - b), o = F.length >> 1, m = F.length % 2 ? F[o] : (F[o - 1] + F[o]) / 2, a = E.a[k] ?? taban(k); E.f[k] = r2(kis(kis(m, a * (1 - OYNAK), a * (1 + OYNAK)), taban(k) * DIP, taban(k) * TAVAN)); }
/** Satış piyasaya yazılır. Aynı iki kişinin aynı maldaki alışverişi günde bir kez sayılır; kendi kendine satış sayılmaz */
export function satisYaz(E, t, k, n, top, sat, al) { if (sat === al || !(n > 0)) return false; const g = gunG(t); if (E.s.some(q => q[1] === k && gunG(q[0]) === g && (q[4] === sat && q[5] === al || q[4] === al && q[5] === sat))) return false; E.s.push([t, k, n, top, sat, al]); if (E.s.length > SATIS_EN) E.s.shift(); hesapla(E, k); return true; }

// ---------- para el değiştirir ----------
/** Verginin kuruşu bir sonraki satışa kalır, böylece bölerek vergiden kaçılmaz. Döner: satıcının eline geçen */
const vergile = (E, top) => { E.vk += top * VERGI; const v = Math.min(top, Math.floor(E.vk / 100)); E.vk -= v * 100; E.kasa += v; return top - v; };
export const vergiNe = top => Math.round(top * VERGI / 100);
/** Defter: [an, tür, mal, adet, para, kim]. al: aldın, sat: sattın, dal: devletten, dsat: devlete, bas: sikke, yev: yevmiye */
export const yaz = (E, t, tur, k, n, m, kim = '') => { const s = E.df.at(-1); if (s && s[1] === tur && s[2] === k && s[5] === kim && t - s[0] < 9e5) { s[0] = t; s[3] += n; s[4] += m; } else E.df.push([t, tur, k, n, m, kim]); if (E.df.length > DEFTER_EN) E.df.shift(); };
/** Devlete satış. Rafı dolduran on adedin üstü döşemenin malzemesi olur. Döner: { n, top } */
export function devAl(E, k, n) { n = Math.floor(n); let top = devAlir(E, k, n); if (top > E.kasa) { n = Math.floor(E.kasa / (piyasa(E, k) * ALIS)); top = devAlir(E, k, n); } if (!satilir(k) || n < 1 || top < 1) return null; E.kasa -= top; const s = E.stok[k] || 0, raf = Math.min(RAF - s, n); if (raf > 0) E.stok[k] = s + raf; if (n > raf) E.on.m = r2(E.on.m + (n - raf) * piyasa(E, k)); return { n, top, fazla: n - raf }; }
export const hakNe = (E, k, kim) => Math.max(0, Math.min(E.stok[k] || 0, HAK - (E.his[kim + '/' + k] || 0)));
/** Devletten alış: rafta olan, kişinin üç aylık hakkı kadar */
export function devSat(E, k, n, kim, kese) { n = Math.min(Math.floor(n), hakNe(E, k, kim)); if (n < 1) return null; const top = devSatar(E, k, n); if (top > kese) return null; E.stok[k] -= n; if (!E.stok[k]) delete E.stok[k]; E.his[kim + '/' + k] = (E.his[kim + '/' + k] || 0) + n; E.kasa += top; return { n, top }; }
/** Gümüş sikkeye basılır: para yalnız burada doğar */
export function bas(E, n) { n = Math.floor(n); if (n < 1) return 0; E.b += n * BASIM; E.kasa += n * BASIM_PAY; return n * (BASIM - BASIM_PAY); }

// ---------- sergi ----------
/** Serginden satış. al: köylünün sırası. Döner: { n, top, gec } ya da null */
export function sergiSat(E, e, lot, al, t) { const n = Math.min(e.n, lot * e.b); if (n < 1) return null; const top = e.b === 1 ? n * e.f : Math.max(1, Math.round(e.f * n / 10)); if (E.k[al] < top) return null; E.k[al] -= top; const gec = vergile(E, top); E.tk += gec; e.n -= n; E.doy[al + e.k] = t; satisYaz(E, t, e.k, n, top, 'ben', 's' + al); yaz(E, t, 'sat', e.k, n, gec, SAKIN[al].ad); return { n, top, gec }; }
/** Köylünün o günkü fiyatı (bir parti). Yarısını piyasaya, yarısını kendi emeğine bakarak koyar; devletin satışını geçmez. gun: oyun günü */
export function koyluFiyat(E, i, k, gun) { const p = SAKIN[i], h = hash(i * 7.3 + k.length, k.charCodeAt(0) + k.charCodeAt(k.length - 1) * .7, gun), u = (i === 6 ? 1.06 : .86) + .28 * h, b = adet(k), f = piyasa(E, k); return Math.max(1, Math.round(b * kis((f + taban(k)) / 2 * u * (p.dg[k] < 1 ? .95 : 1), f * .5, f * 1.42))); }
/** Köylüden alış: parası onun kesesine, vergisi kasaya gider. mal: köylünün malı. Döner: { n, top } */
export function koyluSat(E, i, k, lot, mal, kese, gun, t) { const b = adet(k), n = Math.min(mal[k] || 0, lot * b); if (n < 1) return null; const top = Math.max(1, Math.ceil(koyluFiyat(E, i, k, gun) * n / b - 1e-6)); if (top > kese) return null; mal[k] -= n; E.k[i] += vergile(E, top); satisYaz(E, t, k, n, top, 's' + i, 'ben'); return { n, top }; }

// ---------- köyün pazarı kendi yürür ----------
/** Köylü bu malı ne kadar arar. Kendi çıkardığını almaz, sevdiğine fazla verir, aldığına yarım gün doyar */
export function ilgi(E, i, k, t) { const p = SAKIN[i], d = p.dg[k] ?? 1; if (p.mal[k]) return 0; const e = ESYA[k], ih = e.kul?.tok ? 1 : e.t === 'alet' ? .6 : e.t === 'malzeme' ? .7 : .45, so = E.doy[i + k]; return ih * (d > 1.15 ? 1.6 : 1) * (so ? kis((t - so) / (GG / 2), 0, 1) ** 2 : 1); }
/** Verdiği fiyat ona nasıl görünür: 1'in altı ucuz. Sevdiği mal gözüne ucuz gelir */
export const oran = (E, e, i) => e.f / e.b / (piyasa(E, e.k) * Math.max(1, SAKIN[i]?.dg[e.k] ?? 1) ** .6);
export const istah = r => kis((1.55 - r) / .95, 0, 1) ** 1.25;
/** Bir ziyaretçi sergiye bakar: ne alacağını ve kaç parti alacağını seçer; hiçbiri tutmazsa null */
export function musteriSec(E, i, t) {
  let en = null; for (const e of E.srg) { if (e.is || e.n < 1) continue; const r = oran(E, e, i); if (e.f / e.b > piyasa(E, e.k) * SATIS && (E.stok[e.k] || 0) > 0) continue; const w = ilgi(E, i, e.k, t) * istah(r) * (.7 + .6 * zar(E)); if (w > .16 && (!en || w > en.w)) en = { e, w, r }; }
  if (!en || zar(E) > .30 + en.w * .6) return null; const b = en.e.f, cep = Math.floor(E.k[i] * .45 / b), is = ESYA[en.e.k].t === 'alet' || ESYA[en.e.k].t === 'giysi' ? 1 : 1 + Math.floor(zar(E) * (en.r < .8 ? 5 : 3)), lot = Math.min(cep, is, Math.ceil(en.e.n / en.e.b)); return lot > 0 ? { e: en.e, lot } : null;
}
/** Takasla satış: köylünün malından karşılığı çıkar. Döner: { n, id, m } */
export function takasSec(E, i, mal, t) { for (const e of E.srg) { if (!e.is || e.n < e.b) continue; const [id, m] = e.is; if ((mal[id] || 0) < m) continue; const w = ilgi(E, i, e.k, t), r = m * piyasa(E, id) / (piyasa(E, e.k) * e.b * Math.max(1, SAKIN[i].dg[e.k] ?? 1)); if (w * istah(r) * (.7 + .6 * zar(E)) > .3) return e; } return null; }
export const ZIYARET = 45e3, SAAT_MS = 6e4;
/** Köyün kendi alışverişi: oyun günü başına. Köylüler birbirinden alır, birkaçı devlete satar, devlet köy işlerine yevmiye dağıtır, Musa bazen gümüş getirir */
export function koyGunu(E, t, gun) {
  const n = SAKIN.length, sec = () => Math.floor(zar(E) * n); if (E.on.n >= TAS_EN) E.on.n = TAS_EN - TAS_ASN;
  for (let j = 0; j < 4; j++) { const s = sec(), a = sec(), M = Object.keys(SAKIN[s].mal).filter(k => satilir(k) && !['altin', 'harita', 'kemence'].includes(k)), k = M[Math.floor(zar(E) * M.length)]; if (s === a || !k || SAKIN[a].mal[k]) continue; const b = adet(k), top = koyluFiyat(E, s, k, gun); if (E.k[a] < top * 2) continue; E.k[a] -= top; E.k[s] += vergile(E, top); satisYaz(E, t, k, b, top, 's' + s, 's' + a); }
  if (zar(E) < .5) { const s = sec(), M = Object.keys(SAKIN[s].mal).filter(k => satilir(k) && ESYA[k].d < 45 && (E.stok[k] || 0) < 6), k = M[Math.floor(zar(E) * M.length)]; if (k) { const r = devAl(E, k, Math.max(enAz(E, k), 1 + Math.floor(zar(E) * 3))); if (r) E.k[s] += r.top; } }
  if (zar(E) < .25) { const K = Object.keys(E.stok), k = K[Math.floor(zar(E) * K.length)], a = sec(); if (k) { const r = devSat(E, k, 1, 's' + a, Math.floor(E.k[a] / 3)); if (r) E.k[a] -= r.top; } }
  const pay = Math.floor(E.kasa * .003); if (pay > 0) { const L = E.k.map((q, i) => i).sort((a, b) => E.k[a] - E.k[b]).slice(0, 6), p = Math.max(1, Math.floor(pay / 6)); for (const i of L) if (E.kasa >= p) { E.kasa -= p; E.k[i] += p; } }
  if (zar(E) < 1 / 45) E.k[7] += bas(E, 1); if (E.on.m >= TAS_DEG && zar(E) < .6) dose(E, 1 + Math.floor(zar(E) * 2));
}
// ---------- döşeme: rafa sığmayan malın gittiği iş ----------
/** Bir taşın istediği malzemenin değeri, yevmiyesi (mangır), basılı tutulan saniyesi; kaç taş */
export const TAS_DEG = 4, TAS_YEV = 1, TAS_SN = 10, TAS_EN = 240;
/** Döşeme bitince her oyun günü bu kadar taş aşınır; fazla malın gideceği iş hiç bitmez */
export const TAS_ASN = 6;
/** n taş konur. Köylü koyarsa yevmiyesi zaten köy payındadır */
export function dose(E, n) { n = Math.min(n, Math.floor(E.on.m / TAS_DEG + 1e-6), TAS_EN - E.on.n); if (n < 1) return 0; E.on.m = r2(E.on.m - n * TAS_DEG); E.on.n += n; return n; }
/** Sen koyarsan yevmiyesini kasadan alırsın */
export function doseBen(E) { if (E.kasa < TAS_YEV || !dose(E, 1)) return 0; E.kasa -= TAS_YEV; return TAS_YEV; }
/**
 * Geçen sürenin pazarını yürütür. saat(t): oyun saati, gun(t): oyun günü, mal(i): köylünün malı, yaz_: sen yokken olan satışlar listesi
 * canli: ziyaretçi ekranda yürüyecekse satış burada yapılmaz, geri verilir
 */
export function ekoAdim(E, t, { saat, gun, mal, canli }) {
  if (t < E.t - 6e4) E.t = t; if (t - E.t > PENCERE * GG) E.t = t - PENCERE * GG; const oldu = [];
  while (E.t + ZIYARET <= t) {
    const g0 = gun(E.t); E.t += ZIYARET; const x = E.t, h = saat(x); gunDon(E, x); if (gun(x) !== g0) koyGunu(E, x, gun(x));
    if (h < 7 || h > 20 || !E.srg.length) continue; const i = Math.floor(zar(E) * SAKIN.length); if (canli) { oldu.push({ i, t: x }); continue; }
    const m = musteriSec(E, i, x); if (m) { const r = sergiSat(E, m.e, m.lot, i, x); if (r) oldu.push({ i, k: m.e.k, ...r }); } else { const e = takasSec(E, i, mal(i), x); if (e) { mal(i)[e.is[0]] -= e.is[1]; e.n -= e.b; e.gel = (e.gel || 0) + e.is[1]; E.doy[i + e.k] = x; oldu.push({ i, k: e.k, n: e.b, id: e.is[0], m: e.is[1] }); } }
  } return oldu;
}
/** Bitmiş ve karşılığı alınmış satırlar sergiden kalkar */
export const sergiTopla = E => { E.srg = E.srg.filter(e => e.n > 0 || e.gel > 0); };
