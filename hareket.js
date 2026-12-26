// Hareket defteri: heybeye giren ve heybeden çıkan her mal bir harekettir.
// Bir hareket: [ne, ayrıntı, heybedeki değişiklik, saat]. Oyun her hareketi yazar, sunucu aynı sırayla kendi defterinde işler.
// Kazanç yalnız kuralı tutarsa sayılır: işin süresi, tarifin malzemesi, sakinin malı, günün isteği burada denetlenir. Harcamak serbesttir.
import { ESYA, TARIF, KURULUM, SAKIN, ALET, SART, EL_HIZ, IS, YERDE, AV, basamak } from './veri.js?v=91b92705';
import { SIR } from './sir.js?v=91b92705'; import { gemiNe, gunNo, istekL, sakinIlanL, MASAL } from './gun.js?v=91b92705'; import { IMB } from './imece.js?v=91b92705'; import { YAR_SN, GARIP_B } from './yardimci.js?v=91b92705'; import { KAP, SANDIK } from './beden.js?v=91b92705'; import * as PR from './parca.js?v=91b92705';
const DK = 6e4, SA = 36e5, YAPI = Object.fromEntries(KURULUM.map(k => [k.id, k])), YARI_GUN = 432e5;
/** Heybeyi değiştirmese de yazılan hareketler: işin başı, vuruş, emek, tezgâha koyma */
export const HEP = new Set(['emk', 'is+', 'ims', 'ur+', 'ur', 'el+', 'el', 'yar+', 'kur', 'koy', 'koyb', 'gal', 'sok', 'ag', 'yr']);
/** Heybeye girmeyen, elde taşınan malzeme: ağaç devrilince artar, yarınca, yontunca ve yerine koyunca azalır. İri taş ederi olmadığı için sayılmaz */
const yuk = (h, m, n) => { const y = h.yk ??= {}; if (m === 'iritas') return true; if ((y[m] || 0) + n < 0) return false; y[m] = (y[m] || 0) + n; return true; };
const YERAD = /^-?[\d.]{1,8}:-?[\d.]{1,8}$/, evN = h => { let n = 0; for (const e in PR.EVLER) n += h.yp[e] || 0; for (const k in h.sa || {}) if (PR.EVLER[h.sa[k].t]) n++; return n; };
/** Bir şantiyenin bütün parçaları kondu mu */
const tamMi = q => { const g = PR.parcaVer(q.t, 1); for (const m in g) if ((q.v[m] || 0) < g[m]) return false; return true; }, tamla = (h, yr) => { const q = h.sa[yr]; if (tamMi(q)) { delete h.sa[yr]; h.yp[q.t] = (h.yp[q.t] || 0) + 1; } return true; };
/** Elle iş günde en çok bu kadar saniye sayılır; vuruşu hep tutturan 2,6 kat hızlı çalışır */
const EL_GUN = 8 * 3600, VUR_K = 2.7;
export const deger = m => { let t = 0; for (const k in m) t += (ESYA[k]?.d || 0) * m[k]; return t; };
const bosMu = m => { for (const k in m) if (m[k] > 0) return false; return true; }, sigar = (m, en) => { for (const k in m) if (m[k] > (en?.[k] || 0)) return false; return true; }, kat = (m, n) => { const r = {}; for (const k in m) r[k] = m[k] * n; return r; };
const odendi = (eks, ver) => sigar(ver, eks), tarif = al => TARIF.find(t => t.al === al);
/** Kova: en çok `en` tane birikir, her `her` milisaniyede bir tane dolar */
const kova = (h, ad, t, en, her) => { const q = h[ad] ??= [en, t]; const g = Math.floor((t - q[1]) / her); if (g > 0) { q[0] = Math.min(en, q[0] + g); q[1] = q[0] >= en ? t : q[1] + g * her; } if (q[0] < 1) return false; q[0]--; return true; };
/** Elle çalışılan sürenin günlük payı */
const elSn = (h, sn, t) => { const g = Math.floor(t / 864e5), q = h.gi?.[0] === g ? h.gi : h.gi = [g, 0]; if (q[1] + sn > EL_GUN) return false; q[1] += sn; return true; };
const xp = (h, z, n) => { h.xp[z] = (h.xp[z] || 0) + n; }, sev = (h, z) => basamak((h.xp[z] || 0) * 1.2 + 150).n - 1;
/** Bir koyun on iki saatte bir kırkılır: aynı iş aynı canlıya süresi dolmadan yapılamaz */
const sogu = (h, id, t, ms, tur, en) => { if (t - (h.kr[id] || 0) < ms) return false; let n = 0; for (const k in h.kr) if (tur.test(k)) { if (t - h.kr[k] > 5 * YARI_GUN) delete h.kr[k]; else n++; } if (!(id in h.kr) && n >= en) return false; h.kr[id] = t; return true; };
const gunlu = (h, ad, g) => h[ad].g === g ? h[ad] : h[ad] = { g, a: [] }, yakinG = (g, t) => g === gunNo(t) || g === gunNo(t - 6e5) || g === gunNo(t + 6e5);
const sira = (h, al, n, t, sn) => { const s = h.ur.at(-1), b = Math.max(t, s ? s.b + s.n * s.sn : 0); if (s && s.al === al && s.sn === sn && b > t) s.n += n; else h.ur.push({ al, n, b, sn }); return h.ur.length < 80; };
/** Değirmenin yanında un ucuzdur; bu yalnız değirmen bitince geçerlidir */
const maliyet = (al, deg, d) => { const t = tarif(al); return !t ? null : deg && al === 'un' && d.biten.has('degirmen') ? { ver: { bugday: 1 }, sn: 20, n: t.n } : deg ? null : t; };

// Her kural: (defter, ayrıntı, gelen, giden, saat, dünya) => bu kazanç doğru mu
export const KURAL = {
  'is+': (h, [k, , p], ar, ek, t) => { if (!Object.hasOwn(IS, k) || !bosMu(ar)) return false; const a = (ALET[k] || []).filter(q => h.env[q]).map(q => ESYA[q].g); if (SART[k] && !a.length) return false; h.is = { k, b: t, al: 0, g: Math.max(k === 'imece' ? 1 : EL_HIZ, ...a), p: p || null }; return true; },
  is: (h, [k], ar, ek, t) => { const i = h.is; if (!i || i.k !== k || k === 'imece' || !sigar(ar, { [k]: 1e6 })) return false; const n = ar[k] || 0, hz = i.g * 1.21 * (1 + .04 * sev(h, IS[k].z)) * VUR_K; if (i.al + n > (t - i.b) / 1000 / IS[k].sn * hz + 3 || !elSn(h, n * IS[k].sn / hz, t)) return false; i.al += n; xp(h, IS[k].z, n * 30 / IS[k].hiz); return true; },
  im: (h, [id], ar, ek) => { if (!IMB[id]?.ver || !bosMu(ar) || !sigar(ek, IMB[id].ver)) return false; const m = h.im[id] ??= {}; for (const k in ek) m[k] = (m[k] || 0) + ek[k]; return true; },
  ims: (h, [id, s], ar, ek, t) => { const i = h.is; if (!i || i.k !== 'imece' || i.p !== id || !(s > 0) || !bosMu(ar)) return false; const n = s * 60, hz = i.g * 1.9 * VUR_K; if (i.al + n > (t - i.b) / 1000 / IS.imece.sn * hz + 3 || !elSn(h, n * IS.imece.sn / hz, t)) return false; i.al += n; const m = h.im[id] ??= {}; m.s = +((m.s || 0) + s).toFixed(4); return true; },
  zey: (h, v, ar, ek, t) => sigar(ar, { zeytin: 4 }) && kova(h, 'zeyt', t, 12, 12e5),
  // yanında çalışan: anlaşınca başlar; getirdiği, son hesaptan bu yana geçen süreye sığmalı
  'yar+': (h, [id], ar, ek, t) => { if (!Object.hasOwn(GARIP_B, id) || !bosMu(ar)) return false; const Y = h.yr ??= {}; if (!Y[id] && Object.keys(Y).length >= 6) return false; Y[id] ??= [t, 0]; return true; },
  yar: (h, [id], ar, ek, t) => { const q = h.yr?.[id]; if (!q) return false; let sn = 0; for (const k in ar) { if (!YAR_SN[k]) return false; sn += ar[k] * YAR_SN[k] / 2.9; } const bir = Math.min(72 * 3600, q[1] + (t - q[0]) / 1000); q[0] = t; if (sn > bir + 60) { q[1] = bir; return false; } q[1] = Math.max(0, bir - sn); return true; },
  'ur+': (h, [al, n, deg], ar, ek, t, d) => { const q = maliyet(al, deg, d); if (!q || !(n > 0) || n >= 100 || !bosMu(ar) || !odendi(ek, kat(q.ver, n))) return false; for (const k in tarif(al)?.yerden || {}) if (!yuk(h, k, -tarif(al).yerden[k] * n)) return false; return sira(h, al, n, t, q.sn * 500); },
  ur: (h, [al], ar, ek, t) => { const q = h.ur.find(q => q.al === al && t + 1500 >= q.b + q.sn), T = tarif(al); if (!q || (PR.TASINAN[al] ? !bosMu(ar) || !yuk(h, al, 1) : !sigar(ar, { [al]: T.n }))) return false; q.n--; q.b += q.sn; if (q.n < 1) h.ur.splice(h.ur.indexOf(q), 1); return true; },
  'el+': (h, [al, deg], ar, ek, t, d) => { const q = maliyet(al, deg, d); if (!q || !bosMu(ar) || !odendi(ek, q.ver)) return false; h.el = { al, t, sn: q.sn }; return true; },
  el: (h, [al, tam], ar, ek, t) => { const e = h.el; if (!e || e.al !== al) return false; if (tam < 0) { h.el = null; return bosMu(ar) && sira(h, al, 1, e.t, e.sn * 500); } if (e.sn > 300 || t - e.t < 900 || !sigar(ar, { [al]: tarif(al).n + 1 })) return false; h.el = null; return true; },
  // yere bırakılan bohça: içine ne konduysa o kadarı geri alınır
  bir: (h, [no], ar, ek) => { if (!Number.isInteger(no) || !bosMu(ar)) return false; const L = h.bh ??= {}; if (!L[no] && Object.keys(L).length >= 16) return false; const b = L[no] ??= {}; for (const k in ek) b[k] = (b[k] || 0) + ek[k]; return true; },
  boh: (h, [no, kis_], ar) => { const b = Number.isInteger(no) && h.bh?.[no]; if (!b || !sigar(ar, b)) return false; if (kis_) for (const k in ar) if (!(b[k] -= ar[k])) delete b[k]; if (!kis_ || bosMu(b)) delete h.bh[no]; return true; },
  // ev sandığı: ne konduysa o kadarı geri alınır. Evin yeri adıdır ("x:z")
  snk: (h, [ev], ar, ek) => { if (!/^-?[\d.]{1,8}:-?[\d.]{1,8}$/.test(ev) || !bosMu(ar)) return false; const L = h.sn ??= {}; if (!L[ev] && Object.keys(L).length >= Math.max(4, Object.keys(SANDIK).reduce((t, k) => t + (h.yp[k] || 0), 0))) return false; const b = L[ev] ??= {}; for (const k in ek) b[k] = (b[k] || 0) + ek[k]; return true; },
  snl: (h, [ev], ar) => { const b = typeof ev === 'string' && h.sn && Object.hasOwn(h.sn, ev) && h.sn[ev]; if (!b || !sigar(ar, b)) return false; for (const k in ar) if (!(b[k] -= ar[k])) delete b[k]; return true; },
  yer: (h, [k], ar, ek, t) => Object.hasOwn(YERDE, k) && sigar(ar, { [k]: YERDE[k][1] }) && kova(h, 'yer', t, 60, 6000), su: (h, v, ar, ek, t) => { let n = 0, m = (h.env.su || 0) + (h.env.hamsu || 0); for (const k in KAP) n += (h.env[k] || 0) * KAP[k].n; for (const k in ar) { if (k !== 'su' && k !== 'hamsu') return k === 'ahsaptas' && ar[k] === 1 && !h.ts && !!(h.ts = 1); m += ar[k]; } return m <= n + 1 && kova(h, 'suk', t, 40, 1000); },
  kirk: (h, [id], ar, ek, t) => { if (!/^koyun\d{1,3}$/.test(id) || !sigar(ar, { yun: 3 }) || !sogu(h, id, t, YARI_GUN - 3e5, /^koyun/, 14)) return false; xp(h, 'ciftci', 9); return true; }, sag: (h, [id], ar, ek, t) => { if (!/^keci\d{1,3}$/.test(id) || !sigar(ar, { sut: 1 }) || !sogu(h, id, t, YARI_GUN / 2 - 3e5, /^keci/, 14)) return false; xp(h, 'ciftci', 6); return true; },
  // av: her sürünün her canlısı sekiz saatte bir
  av: (h, [id], ar, ek, t) => { const q = /^(ceylan|ykeci)\d{1,2}:\d$/.exec(id); if (!q || !sigar(ar, AV[q[1]].ver) || !sogu(h, id, t, 8 * SA - 3e5, /^(ceylan|ykeci)/, 60)) return false; xp(h, 'kasif', 6); return true; },
  yum: (h, [id], ar, ek, t) => { if (!/^k-?\d+:-?\d+$/.test(id)) return false; const n = Math.min(6, Math.floor((t - (h.kr[id] || 0)) / 144e4 + .15)); if (!sigar(ar, { yumurta: n }) || !sogu(h, id, t, 1, /^k-?\d/, 3 + (h.yp.kumes || 0))) return false; xp(h, 'ciftci', 2 * n); return true; },
  bic: (h, v, ar, ek, t) => { h.bc = h.bc.filter(q => t - q < 21e6); if (h.bc.length >= (h.yp.tarla || 0) || !sigar(ar, { bugday: 24 + 2 * sev(h, 'ciftci') })) return false; h.bc.push(t); xp(h, 'ciftci', 45); return true; },
  sir: (h, [id], ar) => { const q = SIR.find(q => q.id === id); if (!q || h.sr.includes(id) || !sigar(ar, q.odul)) return false; h.sr.push(id); return true; }, mas: (h, v, ar) => !h.ms && sigar(ar, { altin: 3 }) && !!(h.ms = 1),
  imc: (h, [id], ar, ek, t, d) => { if (!d.biten.has(id) || h.bt.includes(id) || !h.im[id] || !sigar(ar, { harita: 1, kabuk: 3 })) return false; h.bt.push(id); return true; }, bas: (h, v, ar) => { const k = Object.keys(ar); if (h.bs || k.length !== 1 || ar[k[0]] !== 1 || ESYA[k[0]]?.yer !== 'bas') return false; h.bs = 1; return true; },
  ist: (h, [g, i], ar, ek, t) => { if (!yakinG(g, t)) return false; const q = istekL(g, true).find(q => q.i === i), s = gunlu(h, 'ist', g); if (!q || s.a.includes(i) || !odendi(ek, { [q.id]: q.n }) || !sigar(ar, q.odul)) return false; s.a.push(i); xp(h, 'tuccar', 16); return true; },
  si: (h, [g, no], ar, ek, t) => { if (!yakinG(g, t)) return false; const q = sakinIlanL(g, true).find(q => q.no === no), s = gunlu(h, 'pz', g); if (!q || s.a.includes(no) || !odendi(ek, q.iste) || !sigar(ar, q.ver)) return false; s.a.push(no); xp(h, 'tuccar', 14); return true; },
  gemi: (h, [no, j], ar, ek, t) => { const G = gemiNe(t), g = G.no === no ? G : null, q = g?.L[j]; if (!q || !g.var && g.gec > 372e4) return false; const s = gunlu(h, 'gem', no); if (s.a.includes(j) || !odendi(ek, q.iste) || !sigar(ar, q.ver)) return false; s.a.push(j); xp(h, 'tuccar', 16); return true; },
  tk: (h, [i], ar, ek, t) => { const p = SAKIN[i], g = Math.floor(t / YARI_GUN); if (!p) return false; let m = h.ml[i]; if (m?.g !== g) m = h.ml[i] = { g, v: { ...p.mal } }; if (!sigar(ar, m.v)) return false; let a = 0, b = 0; const f = 1.02 + .02 * sev(h, 'tuccar'); for (const k in ek) a += ESYA[k].d * (p.dg[k] ?? 1) * f * ek[k]; for (const k in ar) b += ESYA[k].d * Math.max(1, (p.dg[k] ?? 1) * .92) * ar[k]; if (a < b * .99) return false; for (const k in ar) m.v[k] -= ar[k]; for (const k in ek) m.v[k] = (m.v[k] || 0) + ek[k]; xp(h, 'tuccar', 12); return true; },
  // ağaç devrildi: en çok dört kütük; yarılan kütük dört odun verir
  ag: (h, [n], ar, ek, t) => bosMu(ar) && n > 0 && n <= 4 && kova(h, 'agk', t, 8, 12000) && yuk(h, 'kutuk', n), yr: (h, v, ar) => sigar(ar, { odun: 4 }) && yuk(h, 'kutuk', -1),
  // yapı parça parça kurulur: yer seçmek bedavadır ama ev hakkını doldurur, her parça tek tek konur
  kur: (h, [t_, yr], ar, ek) => { const L = h.sa ??= {}; if (!YAPI[t_] || !YERAD.test(yr) || L[yr] || !bosMu(ar) || !bosMu(ek) || Object.keys(L).length >= PR.SANTIYE_EN) return false; if (PR.EVLER[t_] && evN(h) >= PR.evHak(h.cag ?? 2)) return false; L[yr] = { t: t_, v: {} }; return true; },
  koy: (h, [yr, m], ar, ek) => { const q = h.sa && Object.hasOwn(h.sa, yr) && h.sa[yr], g = q && PR.parcaVer(q.t, 1); if (!q || !bosMu(ar) || (q.v[m] || 0) >= (g[m] || 0) || !(PR.TASINAN[m] ? yuk(h, m, -1) : odendi(ek, { [m]: 1 }))) return false; q.v[m] = (q.v[m] || 0) + 1; return tamla(h, yr); },
  // başkasının koyduğu parça. Köylü yalnız deneme köyünde var; gerçek oyunda her parçayı koyanın kendi defteri yazar
  koyb: (h, [yr, v], ar, ek, t) => { const q = h.sa && Object.hasOwn(h.sa, yr) && h.sa[yr], g = q && PR.parcaVer(q.t, 1); if (!q || !bosMu(ar) || !v || typeof v !== 'object') return false; for (const m in v) { if (!(m in g)) return false; q.v[m] = Math.min(g[m], (q.v[m] || 0) + Math.max(0, Math.trunc(v[m]) || 0)); } return tamla(h, yr); },
  // emekle biten parça: kazı, yontma, boya. Heybeye dokunmaz; sunucu süresini kendi saatinden ölçer
  emk: (h, [yr, no_, sn], ar, ek, t) => { const q = h.sa && Object.hasOwn(h.sa, yr) && h.sa[yr], w = q && PR.parcalar(q.t)[no_]; if (!w || w.m !== 'emek' || !bosMu(ar) || !bosMu(ek)) return false; const e = q.e ??= {}; if (e[no_]) return false; e[no_] = 1; return true; },
  // obanın kileri ve odun yığını: yalnız harcanır
  kil: (h, [k, n], ar, ek) => bosMu(ar) && !!ESYA[k]?.kul?.tok && (ek[k] || 0) >= n, yig: (h, v, ar) => bosMu(ar),
  gal: (h, [yr, m], ar) => { const q = h.sa && Object.hasOwn(h.sa, yr) && h.sa[yr]; if (!q || !(q.v[m] > 0) || !(PR.TASINAN[m] ? bosMu(ar) && yuk(h, m, 1) : sigar(ar, { [m]: 1 }))) return false; q.v[m]--; return true; },
  // yıkmak ya da vazgeçmek: konmuş malzemenin en çok yüzde yetmişi döner
  sok: (h, [yr, t_], ar) => { const q = h.sa && Object.hasOwn(h.sa, yr) ? h.sa[yr] : null, y = YAPI[t_]; if (!y || q && q.t !== t_ || !q && !(h.yp[t_] > 0)) return false; const v = {}, ek_ = (m, n) => { v[m] = Math.max(v[m] || 0, Math.max(1, Math.floor(n * PR.GERI + 1e-6))); }; if (q) for (const m in q.v) ek_(m, q.v[m]); else { for (const [m, n] of Object.entries(PR.parcaVer(t_))) ek_(m, n); for (const [m, n] of Object.entries(PR.ESKI_VER[t_] || y.ver)) ek_(m, n); } for (const m in ar) if (!(ar[m] <= (v[m] || 0))) return false; if (v.kutuk) yuk(h, 'kutuk', v.kutuk + (q ? (v.kiris || 0) + (v.kapi || 0) : 0)); if (q) delete h.sa[yr]; else h.yp[t_]--; return true; },
};

const oku = (x, v) => { try { return JSON.parse(JSON.stringify(x)) ?? v; } catch { return v; } }, say = (n, v = 0) => Number.isFinite(+n) ? +n : v;
/** Yeni defter. Eski kaydı olanın defteri o kayıttan bir kez kurulur, sonra yalnız hareketlerle yürür */
export function defterKur(env, K) {
  const h = { env, k: '', n: 0, t: 0, is: null, ur: [], el: null, xp: {}, kr: {}, yp: {}, bc: [], sr: [], bt: [], ms: 0, bs: 0, ist: { g: 0, a: [] }, pz: { g: 0, a: [] }, gem: { g: 0, a: [] }, ml: {}, im: {} }; if (!K || typeof K !== 'object') return h; K = oku(K, {}); h.bs = 1;
  for (const y of Array.isArray(K.yapi) ? K.yapi : []) if (YAPI[y?.t]) { if (y.p === undefined) h.yp[y.t] = (h.yp[y.t] || 0) + 1; else { const w = PR.sayim(y.t, PR.temizP(y.t, y.p), 1); (h.sa ??= {})[`${y.x}:${y.z}`] = { t: y.t, v: Object.fromEntries(Object.entries(w).map(([m, q]) => [m, q[0]])) }; } } for (const q of Array.isArray(K.yg) ? K.yg.slice(0, 200) : []) if (PR.TASINAN[q?.m]) yuk(h, q.m, 1); if (PR.TASINAN[K.omuz?.m]) yuk(h, K.omuz.m, 1); for (const [a, b] of [['sr', 'sir'], ['bt', 'bt']]) if (Array.isArray(K[b])) h[a] = K[b].filter(q => typeof q === 'string').slice(0, 80); for (const z in K.hun || {}) h.xp[z] = Math.min(4000, Math.max(0, say(K.hun[z]))); h.ms = (K.masal?.[0] || 0) >= MASAL.length ? 1 : 0;
  for (const id in K.yar || {}) if (Object.hasOwn(GARIP_B, id) && K.yar[id]?.tan === 3) (h.yr ??= {})[id] = [say(K.yar[id].z) || Date.now(), 0]; for (const q of Array.isArray(K.uret) ? K.uret.slice(0, 200) : []) if (tarif(q?.al)) sira(h, q.al, 1, say(q.bit) - say(q.sn) * 1000, say(q.sn) * 500);
  for (const y of Array.isArray(K.yapi) ? K.yapi : []) if (y?.san && typeof y.san === 'object') (h.sn ??= {})[`${y.x}:${y.z}`] = Object.fromEntries(Object.entries(y.san).filter(([k, n]) => Object.hasOwn(ESYA, k) && n > 0));
  for (const b of Array.isArray(K.boh) ? K.boh.slice(0, 16) : []) if (Number.isInteger(b?.no) && b.e) (h.bh ??= {})[b.no] = Object.fromEntries(Object.entries(b.e).filter(([k, n]) => Object.hasOwn(ESYA, k) && n > 0));
  if (K.istG) h.ist = { g: say(K.istG.g), a: (K.istG.a || []).filter(Number.isInteger) }; if (K.pzG) h.pz = { g: say(K.pzG.g), a: (K.pzG.a || []).filter(Number.isInteger) }; if (K.gemi) h.gem = { g: say(K.gemi.n), a: (K.gemi.a || []).filter(Number.isInteger) }; for (const i in K.mal || {}) if (SAKIN[i] && K.mal[i]?.v) h.ml[i] = { g: say(K.mal[i].g), v: K.mal[i].v }; for (const id in K.kirk || {}) if (/^(koyun|keci|k-?\d+:)/.test(id)) h.kr[id] = say(K.kirk[id]); for (const id in K.avl || {}) if (/^(ceylan|ykeci)\d/.test(id)) h.kr[id] = say(K.avl[id]); if (K.im && typeof K.im === 'object') for (const id in K.im) if (IMB[id]) h.im[id] = Object.fromEntries(Object.entries(K.im[id]).filter(([k, n]) => (k === 's' || ESYA[k]) && n > 0)); return h;
}
/** Hareketleri sırayla işler. izin(değer): kuralı tutmayan küçük bir kazancı bağışlar mı. Döner: geri çevrilenler */
export function islet(h, H, simdi, dunya, izin) {
  const geri = []; if (!H || !Array.isArray(H.L) || !Number.isInteger(H.i)) return geri; const k = String(H.k ?? '').slice(0, 24); if (k !== h.k) { if (h.k) { h.is = h.el = null; h.ur = []; } h.k = k; h.n = H.i; }
  const bas = Math.max(0, h.n - H.i); for (const m of H.L.slice(bas, bas + 6000)) {
    if (!Array.isArray(m) || typeof m[0] !== 'string') continue; const ne = m[0], v = Array.isArray(m[1]) ? m[1] : [m[1]], ar = {}, ek = {}; let s = 0; for (const q in m[2] || {}) if (Object.hasOwn(ESYA, q) && s++ < 24) { const n = Math.trunc(say(m[2][q])); if (n > 0) ar[q] = Math.min(9999, n); else if (n < 0) ek[q] = Math.min(9999, -n); }
    const t = h.t = Math.min(simdi, Math.max(h.t, say(m[3]))), yok = {}; for (const q in ek) if (ek[q] > (h.env[q] || 0)) yok[q] = ek[q] - (h.env[q] || 0); if (!bosMu(yok) && !izin(deger(yok))) { geri.push([ne, 'olmayan mal']); continue; }
    let ok = false; try { ok = Object.hasOwn(KURAL, ne) ? KURAL[ne](h, v, ar, ek, t, dunya) : false; } catch { } if (!ok && !bosMu(ar) && !izin(deger(ar))) { geri.push([ne, v]); continue; } if (!ok && Object.hasOwn(KURAL, ne)) geri.uyari = (geri.uyari || 0) + 1;
    for (const q in ek) { const n = (h.env[q] || 0) - ek[q]; if (n > 0) h.env[q] = n; else delete h.env[q]; } for (const q in ar) h.env[q] = Math.min(9999, (h.env[q] || 0) + ar[q]);
  } h.n = Math.max(h.n, H.i + H.L.length); return geri;
}
/** Henüz işlenmemiş hareketlerin heybeye etkisi: sunucu heybeyi düzeltince üstüne eklenir */
export const hareketNet = (env, L) => { const e = { ...env }; for (const m of L) for (const k in m[2] || {}) { const n = (e[k] || 0) + m[2][k]; if (n > 0) e[k] = n; else delete e[k]; } return e; };
