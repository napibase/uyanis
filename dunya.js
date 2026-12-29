// Uyanış Adası: dünya üreteci.
// Harita dosya olarak inmez. Aynı tohum her telefonda aynı dünyayı üretir.
export const B = 4096;        // dünyanın bir kenarı, metre
export const N = 1024;        // yükseklik ızgarası
export const A = B / N;       // ızgara aralığı: 4 m
export const V = N + 1;

// Adalar: merkez, yarıçaplar, dönüş, tür
export const ADALAR = [
  { x: -140, z: 60, a: 860, b: 660, d: .32, t: 'ana', ad: 'Uyanış Adası' },
  { x: 1190, z: -640, a: 430, b: 340, d: -.5, t: 'maden', ad: 'Maden adası' },
  { x: 1230, z: 470, a: 350, b: 270, d: .7, t: 'kurak', ad: 'Kurak ada' },
  { x: 470, z: 1270, a: 400, b: 280, d: .1, t: 'tarim', ad: 'Bereketli ada' },
  { x: -790, z: 1290, a: 290, b: 220, d: -.4, t: 'orman', ad: 'Orman adası' },
  { x: -1480, z: 380, a: 300, b: 230, d: .9, t: 'ucurum', ad: 'Uçurum adası' },
  { x: -1230, z: -860, a: 420, b: 360, d: .2, t: 'volkan', ad: 'Yanık ada' },
  { x: -200, z: -1330, a: 400, b: 250, d: .15, t: 'kar', ad: 'Karlı ada' },
  { x: 720, z: -1480, a: 220, b: 170, d: 1.1, t: 'orman', ad: 'Küçük orman' },
  { x: 1690, z: -40, a: 190, b: 240, d: .3, t: 'tarim', ad: 'Doğu adası' },
  { x: 1560, z: 1270, a: 280, b: 200, d: -.7, t: 'maden', ad: 'Uzak ada' },
  { x: -1640, z: 1290, a: 210, b: 170, d: .4, t: 'kurak', ad: 'Batı adası' },
  { x: 1600, z: -1330, a: 240, b: 200, d: .5, t: 'ucurum', ad: 'Kuzeydoğu adası' },
  { x: 380, z: -800, a: 90, b: 70, d: 0, t: 'tarim' }, { x: -1010, z: -190, a: 80, b: 95, d: 0, t: 'orman' },
  { x: 800, z: 880, a: 110, b: 80, d: .5, t: 'kurak' }, { x: 60, z: 1740, a: 100, b: 70, d: .2, t: 'orman' },
  { x: -1700, z: -330, a: 100, b: 80, d: .8, t: 'maden', ad: 'Çapa kayalığı' }, { x: 860, z: 120, a: 70, b: 90, d: .2, t: 'tarim' },
  // adacıklar ve kayalıklar
  { x: 1000, z: -1130, a: 60, b: 44, d: .4, t: 'ucurum' }, { x: 1120, z: -1200, a: 34, b: 28, d: 0, t: 'ucurum' }, { x: 1420, z: -980, a: 52, b: 36, d: 1.1, t: 'tarim' }, { x: 640, z: -1010, a: 40, b: 30, d: .7, t: 'orman' },
  { x: -640, z: -1010, a: 58, b: 40, d: .3, t: 'orman', ad: 'Martı adası' }, { x: -760, z: -1130, a: 34, b: 30, d: 0, t: 'kar' }, { x: -640, z: -1500, a: 66, b: 48, d: .9, t: 'kar' }, { x: -1010, z: -1480, a: 44, b: 60, d: .2, t: 'volkan' },
  { x: -1700, z: -1330, a: 74, b: 52, d: .5, t: 'volkan' }, { x: -1840, z: -700, a: 40, b: 56, d: 0, t: 'ucurum' }, { x: -1880, z: 60, a: 48, b: 38, d: 1.2, t: 'tarim' }, { x: -1180, z: 860, a: 62, b: 44, d: .6, t: 'orman' },
  { x: -1290, z: 960, a: 34, b: 28, d: 0, t: 'orman' }, { x: -1290, z: 1660, a: 70, b: 46, d: .3, t: 'kurak' }, { x: -380, z: 1010, a: 44, b: 34, d: .8, t: 'tarim' }, { x: -300, z: 1660, a: 56, b: 42, d: .1, t: 'orman' },
  { x: 1000, z: 1560, a: 64, b: 46, d: .4, t: 'tarim' }, { x: 1120, z: 1640, a: 36, b: 28, d: 0, t: 'tarim' }, { x: 1850, z: 760, a: 54, b: 70, d: .2, t: 'kurak' }, { x: 1880, z: 560, a: 34, b: 30, d: 0, t: 'kurak' }, { x: 1840, z: -640, a: 60, b: 44, d: .9, t: 'maden' }, { x: 1010, z: -260, a: 40, b: 30, d: .4, t: 'ucurum' },
];
// Yer adları: haritada yakınlaştıkça belirir. tur: deniz, bogaz, koy, burun, bolge, dag, irmak, gol
export const YERLER = [
  ['Derin Deniz', 330, 760, 'deniz', 0], ['Poyraz Denizi', -620, -1230, 'deniz', 0], ['Tuz Denizi', 1560, 120, 'deniz', 0], ['Lodos Denizi', -1160, 700, 'deniz', 0], ['Bakır Denizi', 860, -1060, 'deniz', 0], ['Sis Eşiği', -1880, -1050, 'deniz', 0],
  ['Uyanış Koyu', 10, 640, 'koy', 1], ['Demir Boğazı', 820, -420, 'bogaz', 1], ['Kum Geçidi', 900, 420, 'bogaz', 1], ['Kartal Burnu', -930, -250, 'burun', 1], ['Tarım ovası', -190, 250, 'bolge', 2], ['Kara orman', -640, 260, 'bolge', 2], ['Kurak düzlük', 330, 330, 'bolge', 2], ['Kuzey uçurumları', -80, -560, 'bolge', 2], ['Leylak dağları', -260, -300, 'bolge', 2],
  ['Büyük ırmak', -150, 40, 'irmak', 3], ['Ayna göl', 60, -40, 'gol', 3],
];

// Köyün yerleşimi: ev [x, z, yön, tür], tarla [x, z, yarıçap]. Köy meydanına göre metre.
export const KOY_EV = [[20, 4, -1.45, 0], [-20, 6, 1.25, 1], [-13, 22, 2.5, 1], [1.2, 28.6, 3.02, 0], [-24, -14, .85, 2], [24, -9, -1.2, 2], [-8.2, -21.8, .16, 2, 1], [30, 17, -1.9, 1], [-.5, -39, .06, 2], [7, -23.4, -.10, 3, 1]]; /* 0, 1: ortak işle yükselen, 2: baştan duran taş ev, 3: muhtarın konağı; sondaki 1: kendi yolu yok, büyük yolun kenarında */
/** Köyde ayak basıla basıla çıplak kalmış yerler: oduncunun takozu. [x, z, yarıçap] */
export const KOY_TOPRAK = [[3.8, -18.2, 3.4]];
export const KOY_TARLA = [[-44, -6, 13], [-40, 22, 11], [6, -58, 12], [44, 6, 11]];
/** Ortak dünya köysüzdür: ev, tarla ve yol kurulmaz, meydanda ağaç biter. Dünya kurulmadan önce sayfada ve işçide ayrı ayrı çağrılır. Listeler dunyaIz'e girdiği için iki dünya birbirinin saklanan kopyasını kullanmaz */
export const koysuz = () => { KOY_EV.length = KOY_TOPRAK.length = KOY_TARLA.length = 0; };

export function zar(tohum) {
  let s = tohum >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gurultu(tohum) {
  const r = zar(tohum), p = new Uint8Array(512), q = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  for (let i = 0; i < 512; i++) p[i] = q[i & 255];
  const gx = [1, -1, 1, -1, 1.41, -1.41, 0, 0], gy = [1, 1, -1, -1, 0, 0, 1.41, -1.41];
  return (x, y) => {
    let X = Math.floor(x), Y = Math.floor(y);
    x -= X; y -= Y; X &= 255; Y &= 255;
    const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10);
    const a = p[X] + Y, b = p[X + 1] + Y;
    const h0 = p[a] & 7, h1 = p[b] & 7, h2 = p[a + 1] & 7, h3 = p[b + 1] & 7;
    const k0 = gx[h0] * x + gy[h0] * y, k1 = gx[h1] * (x - 1) + gy[h1] * y;
    const k2 = gx[h2] * x + gy[h2] * (y - 1), k3 = gx[h3] * (x - 1) + gy[h3] * (y - 1);
    const s = k0 + u * (k1 - k0), t = k2 + u * (k3 - k2);
    return s + v * (t - s);
  };
}

const ys = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const kar = (a, b, t) => a + (b - a) * t;

// Ana adanın lopları: [x, z, a, b]
const LOP = [[-120, -40, 800, 500], [-520, 330, 400, 350], [330, 370, 430, 340], [-820, -190, 260, 190], [430, -260, 330, 260], [-150, -430, 420, 220]];

// Ana adanın ırmağı: dağ eteğinden güney koyuna
const IRMAK = [[-170, -190], [-215, -110], [-150, -20], [-205, 70], [-120, 150], [-150, 250], [-70, 330], [-60, 420], [-20, 500], [0, 620]];
/** Irmak ya da göl kıyısı mı: suyu içilir */
export function tatliSu(x, z) { if (Math.hypot((x - 60) / 1.35, z + 40) < 78) return true; for (let q = 0; q < IRMAK.length - 1; q++) { const [ax, az] = IRMAK[q], [bx, bz] = IRMAK[q + 1], ex = bx - ax, ez = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); if (z < 560 && Math.hypot(x - ax - ex * f, z - az - ez * f) < 11 + 10 * (q + f) / (IRMAK.length - 1)) return true; } return false; }

/** Yükseklik ızgarasının satırları birbirine bakmaz: birkaç işçi bölüşebilir. j satırını dizilerin o'dan başlayan yerine yazar */
function satirKur(tohum) {
  const n1 = gurultu(tohum), n2 = gurultu(tohum + 7), n3 = gurultu(tohum + 19);
  const fbm = (n, x, y, o) => { let s = 0, g = .5, t = 0; for (let i = 0; i < o; i++) { s += g * n(x, y); t += g; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; g *= .5; } return s / t; };
  const ada = ADALAR.map(i => ({ ...i, c: Math.cos(i.d), s: Math.sin(i.d), m: Math.max(i.a, i.b) * 1.55 + 130 }));
  return (j, o, H, T, Q1, Q2) => {
    const z0 = j * A - B / 2;
    for (let i = 0; i < V; i++) {
      const x0 = i * A - B / 2, k = o + i;
      // kıyıyı büken gürültü
      const x = x0 + 150 * fbm(n1, x0 / 340, z0 / 340, 2) + 52 * n2(x0 / 130, z0 / 130) + 14 * n3(x0 / 46, z0 / 46);
      const z = z0 + 150 * fbm(n2, x0 / 340 + 40, z0 / 340, 2) + 52 * n1(x0 / 130 + 9, z0 / 130) + 14 * n2(x0 / 46 + 5, z0 / 46);
      let m = -1, w = null, U = 0, W = 0;
      for (const e of ada) {
        const dx = x - e.x, dz = z - e.z;
        if (dx > e.m || dx < -e.m || dz > e.m || dz < -e.m) continue;
        const u = (dx * e.c + dz * e.s) / e.a, v = (-dx * e.s + dz * e.c) / e.b;
        let q = 1 - Math.sqrt(u * u + v * v);
        if (e.t === 'ana') { // ana ada tek oval değil: loplar birleşir, güneyde koy açılır
          q = -1; for (const [lx, lz, la, lb] of LOP) q = Math.max(q, 1 - Math.hypot((x - lx) / la, (z - lz) / lb));
          const kd = Math.hypot((x + 10) / 1.1, z - 640); if (kd < 215) q -= .62 * ys(215, 60, kd);
        }
        if (q > m) { m = q; w = e; U = dx / e.a; W = dz / e.b; }
      }
      if (!w) { H[k] = -26; continue; }
      const sc = Math.min(1, 300 / w.a);
      m += .17 * fbm(n3, x0 / 230, z0 / 230, 3) + .045 * n1(x0 / 52, z0 / 52) * sc;
      if (m <= 0) { H[k] = Math.max(-26, m * 88 * (Math.min(1, w.a / 500) + .5) - .8); continue; }

      const g1 = fbm(n1, x0 / 330 + 5, z0 / 330, 3), g2 = fbm(n2, x0 / 330, z0 / 330 + 8, 3), g3 = fbm(n3, x0 / 260 + 3, z0 / 260, 3);
      let dag = 0, kurak = 0, orman = 0, uc = 0, yanik = 0, kar_ = 0;
      switch (w.t) {
        case 'ana':
          dag = ys(.12, .48, -W * .95 + .1 * U + .3 * g1);
          kurak = ys(.22, .5, U * .95 + .32 * g2 + .05 * W) * (1 - dag * .8);
          orman = ys(.1, .42, -U * .85 + .3 * g3 - .12 * W) * (1 - dag * .5);
          uc = ys(.1, .34, g1 + .25 * (-W) - .05);
          break;
        case 'maden': dag = ys(.05, .5, m + .25 * g1); orman = ys(.1, .4, g3); uc = ys(.1, .3, g2); break;
        case 'kurak': kurak = 1; uc = ys(.1, .35, g1); break;
        case 'tarim': orman = ys(.16, .42, g3) * .8; break;
        case 'orman': orman = ys(-.35, .1, g3 + .1); uc = ys(.15, .4, g1); break;
        case 'ucurum': uc = 1; orman = ys(-.05, .3, g3); dag = ys(.3, .7, m + .2 * g1) * .5; break;
        case 'volkan': yanik = 1; uc = ys(.1, .4, g2); break;
        case 'kar': dag = ys(-.05, .4, m + .2 * g1); kar_ = 1; uc = ys(.1, .4, g3); break;
      }
      const iri = Math.min(1, w.a / 420);
      const sirt = Math.pow(Math.max(0, 1 - Math.abs(fbm(n3, x0 / 360 + 2, z0 / 360, 4)) * 2.3), 1.5);
      let h = 1 + 4.6 * ys(0, .09, m) + 5 * ys(.04, .5, m) * (.6 + .7 * n2(x0 / 170, z0 / 170)) + 1.3 * n1(x0 / 38, z0 / 38) * ys(.02, .1, m);
      h += 24 * iri * ys(.1, .5, m) * Math.max(0, fbm(n2, x0 / 280, z0 / 280 + 4, 3) + .06);
      h += dag * ys(.03, .3, m) * iri * (14 + 150 * sirt + 16 * n1(x0 / 60, z0 / 60));
      { const y = dag > .02 ? ys(36, 82, h) * Math.min(1, dag * 1.4) : 0; if (y > 0) { // yüksek dağ aşınmıştır: keskin sırtlar, sel yatakları, dişli tepeler. Etekler ve ovalar olduğu gibi kalır
        const wx = 14 * n2(x0 / 130, z0 / 130), wz = 14 * n1(x0 / 130 + 7, z0 / 130), a = 1 - Math.abs(n3((x0 + wx) / 88 + 11, (z0 + wz) / 88)), b = 1 - Math.abs(n1((x0 + wz) / 39 + 3, (z0 + wx) / 39)), c = 1 - Math.abs(n2(x0 / 18, z0 / 18 + 5)); h += y * ((a * a * a - .42) * 46 + (b * b - .5) * 20 * a + (c * c - .5) * 8 * b); } }
      if (yanik) { const q = ys(0, .85, m); h += 150 * iri * Math.pow(q, 1.7) + 8 * n1(x0 / 40, z0 / 40) * q; if (m > .78) h -= (m - .78) * 420; }
      h += uc * (15 + 9 * n2(x0 / 120, z0 / 120)) * ys(.004, .024, m) * iri;
      if (kurak > .01) { // sekiler: düz tepeler, dik yamaçlar
        const s = 15, q = (h + 16 * Math.max(0, fbm(n1, x0 / 150, z0 / 150, 3) + .12) * ys(.05, .3, m)) / s, f = Math.floor(q);
        h = kar(h, (f + ys(.62, .92, q - f)) * s + 1.5, kurak * ys(.02, .09, m));
      }
      if (w.t === 'ana') { // ırmak ve göl deniz seviyesinde akar, ayrı su yüzeyi gerekmez
        if (x0 > -420 && x0 < 180 && z0 > -240) {
          let d = 1e9, t = 0;
          for (let q = 0; q < IRMAK.length - 1; q++) {
            const [ax, az] = IRMAK[q], [bx, bz] = IRMAK[q + 1], ex = bx - ax, ez = bz - az;
            let f = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez); f = f < 0 ? 0 : f > 1 ? 1 : f;
            const e = Math.hypot(x - ax - ex * f, z - az - ez * f); if (e < d) { d = e; t = (q + f) / (IRMAK.length - 1); }
          }
          const g = 7 + 10 * t; if (d < g + 46) h = Math.min(h, d < g ? -1.8 + .5 * d / g : -1.3 + (d - g) * .3);
        }
        const gd = Math.hypot((x - 60) / 1.35, z + 40); if (gd < 105) h = Math.min(h, gd < 52 ? -2 : -2 + (gd - 52) * .24);
      }
      H[k] = h;

      // zemin payları: orman, kurak, kar, yanık | bereket, dağ, yol, tarla
      const q = n1(x0 / 23, z0 / 23), dg = Math.max(ys(24, 46, h) * dag, dag * .25), b8 = v => v <= 0 ? 0 : v >= 1 ? 255 : v * 255;
      Q1[k * 4] = b8(orman * (.75 + q * .6)); Q1[k * 4 + 1] = b8(kurak); Q1[k * 4 + 2] = b8(Math.max(kar_ * ys(8, 30, h + q * 10), dag * ys(112, 142, h + q * 14))); Q1[k * 4 + 3] = b8(yanik * ys(3, 16, h + q * 8));
      Q2[k * 4] = b8(.42 + g3 * 1.5 - q * .35 + .18 * n2(x0 / 70, z0 / 70)); Q2[k * 4 + 1] = b8(dg);
      T[k] = yanik > .5 ? (m > .84 ? 6 : 5) : dag > .45 && h > 20 ? 3 : kurak > .5 ? 4 : orman > .5 ? 2 : 1;
    }
  };
}
/** j0'dan j1'e kadar olan satırlar, kendi dizilerinde */
export function bantKur(tohum, j0, j1) { const n = (j1 - j0) * V, r = { j0, H: new Float32Array(n), T: new Uint8Array(n), Q1: new Uint8Array(n * 4), Q2: new Uint8Array(n * 4) }, f = satirKur(tohum); for (let j = j0; j < j1; j++) f(j, (j - j0) * V, r.H, r.T, r.Q1, r.Q2); return r; }
/** Dünyayı kuran kuralların izi: kural değişince saklanan eski dünya kullanılmaz */
export function dunyaIz(tohum) { const m = [zar, gurultu, ys, kar, satirKur, dunyaKur].join('') + JSON.stringify([tohum, B, N, ADALAR, YERLER, KOY_EV, KOY_TARLA, KOY_TOPRAK, LOP, IRMAK]); let a = 2166136261, b = 5381; for (let i = 0; i < m.length; i++) { const c = m.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }

/** bant: ilk evreyi başka işçiler bitirdiyse onların parçaları */
export function* dunyaKur(tohum = 1453, bant = null) {
  const n1 = gurultu(tohum), n2 = gurultu(tohum + 7), n3 = gurultu(tohum + 19);
  const H = new Float32Array(V * V), T = new Uint8Array(V * V), Q1 = new Uint8Array(V * V * 4), Q2 = new Uint8Array(V * V * 4); // yükseklik, tür, zemin payları
  if (bant) for (const b of bant) { const o = b.j0 * V; H.set(b.H, o); T.set(b.T, o); Q1.set(b.Q1, o * 4); Q2.set(b.Q2, o * 4); }
  else { const f = satirKur(tohum); for (let j = 0; j < V; j++) { f(j, j * V, H, T, Q1, Q2); if (j % 16 === 0) yield .6 * j / V; } }

  // Kıyıya uzaklık alanı: kıyı çizgisi ve su halkaları bununla çizilir
  const D = new Float32Array(V * V), BIG = 1e4;
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = j * V + i, h = H[k]; let e = BIG;
    if (i > 0 && (H[k - 1] > 0) !== (h > 0)) e = Math.min(e, A * Math.abs(h) / (Math.abs(h) + Math.abs(H[k - 1])));
    if (i < N && (H[k + 1] > 0) !== (h > 0)) e = Math.min(e, A * Math.abs(h) / (Math.abs(h) + Math.abs(H[k + 1])));
    if (j > 0 && (H[k - V] > 0) !== (h > 0)) e = Math.min(e, A * Math.abs(h) / (Math.abs(h) + Math.abs(H[k - V])));
    if (j < N && (H[k + V] > 0) !== (h > 0)) e = Math.min(e, A * Math.abs(h) / (Math.abs(h) + Math.abs(H[k + V])));
    D[k] = e;
  }
  const c1 = A, c2 = A * Math.SQRT2;
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = j * V + i; let e = D[k];
    if (i > 0) e = Math.min(e, D[k - 1] + c1);
    if (j > 0) { e = Math.min(e, D[k - V] + c1); if (i > 0) e = Math.min(e, D[k - V - 1] + c2); if (i < N) e = Math.min(e, D[k - V + 1] + c2); }
    D[k] = e;
  }
  yield .64;
  for (let j = N; j >= 0; j--) for (let i = N; i >= 0; i--) {
    const k = j * V + i; let e = D[k];
    if (i < N) e = Math.min(e, D[k + 1] + c1);
    if (j < N) { e = Math.min(e, D[k + V] + c1); if (i < N) e = Math.min(e, D[k + V + 1] + c2); if (i > 0) e = Math.min(e, D[k + V - 1] + c2); }
    D[k] = e;
  }
  for (let k = 0; k < D.length; k++) if (H[k] > 0) D[k] = -D[k]; // karada eksi, denizde artı
  yield .68;

  const egim = k => { // yaklaşık eğim
    const i = k % V, j = (k / V) | 0; if (i < 1 || j < 1 || i >= N || j >= N) return 9;
    return Math.hypot(H[k + 1] - H[k - 1], H[k + V] - H[k - V]) / (2 * A);
  };

  // Başlangıç köyü: ana adanın güneyinde, kıyıya yakın düzlük
  let koy = [0, 0], eniyi = 1e9;
  for (let j = 540; j < 690; j += 2) for (let i = 380; i < 560; i += 2) {
    const k = j * V + i; if (T[k] !== 1 || H[k] < 3 || D[k] > -46 || D[k] < -95) continue;
    let e = 0; for (let q = -10; q <= 10; q += 5) for (let r = -10; r <= 10; r += 5) { const s = egim((j + q) * V + i + r); e += s > .5 ? 6 : s; if (H[(j + q) * V + i + r] < 2) e += 5; }
    e += Math.abs(D[k] + 62) * .02 + Math.hypot(i - 470, j - 610) * .008;
    if (e < eniyi) { eniyi = e; koy = [i * A - B / 2, j * A - B / 2]; }
  }
  // köyün altını hafifçe düzle
  { const ki = Math.round((koy[0] + B / 2) / A), kj = Math.round((koy[1] + B / 2) / A), h0 = Math.max(4, H[kj * V + ki]);
    for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) { const d = Math.hypot(i, j) * A, k = (kj + j) * V + ki + i, t = ys(62, 26, d); if (H[k] > 1.5) H[k] = kar(H[k], h0, t); } }

  // Köy meydanı ve yollar: evlerin önünden meydana, kıyıya ve uyanış taşlarına giden patikalar
  const boya = (x, z, r, kan, v) => { const a = Math.round((x + B / 2) / A), b = Math.round((z + B / 2) / A), n = Math.ceil((r + 5) / A) + 1; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = a + i, Z = b + j; if (X < 0 || Z < 0 || X > N || Z > N) continue; const d = Math.hypot(X * A - B / 2 - x, Z * A - B / 2 - z), k = (Z * V + X) * 4 + kan, q = 255 * Math.min(v, Math.max(0, .47 + ((kan === 3 ? r * .8 : r * .6) - d) / 9)); if (Q2[k] < q) Q2[k] = q; } };
  const patika = (x0, z0, x1, z1, r, v) => { const u = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(u / 2.5), kx = -(z1 - z0) / u, kz = (x1 - x0) / u; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * Math.PI) * 7 * n2(x0 / 30 + t * 2, z0 / 30); boya(x0 + (x1 - x0) * t + kx * s, z0 + (z1 - z0) * t + kz * s, r, 2, v); } };
  const bos = !KOY_EV.length; if (!bos) boya(koy[0] + 2.4, koy[1] + 1.2, 15.4, 2, .95); for (const [a, b, r] of KOY_TOPRAK) boya(koy[0] + a, koy[1] + b, r, 2, .95); for (const [a, b, , t] of KOY_EV) if (t < 2) boya(koy[0] + a, koy[1] + b, 4.8, 2, .9); for (const [a, b, , , ys_] of KOY_EV) if (!ys_) patika(koy[0], koy[1], koy[0] + a * .82, koy[1] + b * .82, 4.6, .9); for (const [a, b, r] of KOY_TARLA) boya(koy[0] + a, koy[1] + b, r, 3, 1);
  if (!bos) for (const [a, u] of [[2.1, 210], [3.9, 240], [5.6, 170], [.6, 150]]) patika(koy[0], koy[1], koy[0] + Math.cos(a) * u, koy[1] + Math.sin(a) * u, 4.2, .72);

  // Ağaçlar: tür başına [x, z, boy, dönüş]: servi, meşe, çam, zeytin, kavak, çalı, kuru
  const rz = zar(tohum + 101), AG = [[], [], [], [], [], [], []];
  for (let j = 4; j < N - 4; j += 2) for (let i = 4; i < N - 4; i += 2) {
    const k = j * V + i, a0 = rz(), a1 = rz(), a2 = rz(), a3 = rz(), a4 = rz(), a5 = rz(); if (H[k] < 2.2) continue;
    const x = (i + a0 * 1.9) * A - B / 2, z = (j + a1 * 1.9) * A - B / 2, e = egim(k); if (e > .8) continue;
    if (!bos && Math.hypot(x - koy[0], z - koy[1]) < 50 || Q2[k * 4 + 2] > 90 || Q2[k * 4 + 3] > 40) continue;
    const s = n3(x / 85, z / 85), t = T[k], su = D[k] > -16 && H[k] < 5; let p = 0, tur = 1;
    if (t === 2) { p = .60 + s * .5; tur = a2 < .52 ? 2 : a2 < .86 ? 1 : a2 < .92 ? 0 : 5; }
    else if (t === 1) { p = s > .2 ? .40 : .05; tur = su ? 4 : a2 < .24 ? 0 : a2 < .56 ? 1 : a2 < .74 ? 3 : a2 < .84 ? 4 : 5; }
    else if (t === 3) { p = H[k] < 78 ? .17 + s * .24 : 0; tur = a2 < .78 ? 2 : a2 < .9 ? 5 : 6; }
    else if (t === 4) { p = .075 + s * .08; tur = a2 < .5 ? 5 : a2 < .82 ? 3 : 6; }
    else if (t === 5) { p = H[k] < 18 ? .09 : .02; tur = a2 < .6 ? 6 : 5; }
    if (a3 < p) AG[tur].push(x, z, .78 + a4 * .5, a5 * 6.28);
    if (t === 2 || t === 1 && s > .25) { const b0 = rz(), b1 = rz(), b2 = rz(), X = x + 3 + b1 * 2.4, Z = z + 2.6 + b2 * 2.6, u = Math.round((Z + B / 2) / A) * V + Math.round((X + B / 2) / A); if (b0 < (t === 2 ? .62 : .22) && H[u] > 2.4 && egim(u) < .7 && Q2[u * 4 + 2] < 60) { const kk = b0 < .16 && t === 2; AG[kk ? 2 : 5].push(X, Z, kk ? .34 + b1 * .22 : .42 + b2 * .55, b1 * 6.28); } }
  }
  yield .74;

  // Kaynaklar: tür, x, z. Zenginlik bölgeye göre değişir.
  const KAY = [];
  const ekle = (tur, x, z) => { for (const q of KAY) if (Math.hypot(q[1] - x, q[2] - z) < 26) return false; KAY.push([tur, x, z]); return true; };
  for (let d = 0; d < 26000 && KAY.length < 620; d++) {
    const i = 6 + Math.floor(rz() * (N - 12)), j = 6 + Math.floor(rz() * (N - 12)), k = j * V + i, x = i * A - B / 2, z = j * A - B / 2;
    if (Math.hypot(x - koy[0], z - koy[1]) < 52) continue;
    if (H[k] < 0) { if (D[k] > 9 && D[k] < 26 && rz() < .1) ekle('balik', x, z); continue; }
    if (H[k] < 2.2 || egim(k) > .6) continue;
    const t = T[k], r = rz();
    if (t === 3) ekle(r < .34 ? 'demir' : r < .62 ? 'bakir' : r < .86 ? 'komur' : 'altin', x, z);
    else if (t === 4) { if (r < .5) ekle(r < .2 ? 'bakir' : r < .42 ? 'kil' : 'altin', x, z); }
    else if (t === 5) { if (r < .6) ekle(r < .4 ? 'komur' : 'demir', x, z); }
    else if (t === 2) { if (r < .3) ekle('odun', x, z); }
    else if (r < .34) ekle(r < .17 ? 'bugday' : r < .25 ? 'odun' : r < .3 ? 'kil' : 'tas', x, z);
  }
  // köyün yakınında her temel kaynaktan bir tane mutlaka olsun
  for (const [tur, uz] of [['odun', 58], ['tas', 66], ['bugday', 52], ['kil', 74], ['odun', 80]]) for (let d = 0; d < 60; d++) {
    const a = rz() * 6.28, q = uz + d * .8, x = koy[0] + Math.cos(a) * q, z = koy[1] + Math.sin(a) * q;
    const k = Math.round((z + B / 2) / A) * V + Math.round((x + B / 2) / A);
    if (H[k] > 2.4 && egim(k) < .4 && ekle(tur, x, z)) break;
  }
  { let en = null; for (let a = 0; a < 6.28; a += .1) for (let q = 40; q < 170; q += 4) { const x = koy[0] + Math.cos(a) * q, z = koy[1] + Math.sin(a) * q, k = Math.round((z + B / 2) / A) * V + Math.round((x + B / 2) / A); if (D[k] > 8 && D[k] < 16 && (!en || q < en[2])) en = [x, z, q]; } if (en) KAY.push(['balik', en[0], en[1]]); }

  // Kaynağın üstüne düşen ağaçları at
  for (let t = 0; t < 7; t++) { const o = [], q = AG[t]; for (let i = 0; i < q.length; i += 4) { let y = true; for (const s of KAY) if (Math.abs(s[1] - q[i]) < 7 && Math.abs(s[2] - q[i + 1]) < 7) { y = false; break; } if (y) o.push(q[i], q[i + 1], q[i + 2], q[i + 3]); } AG[t] = new Float32Array(o); }
  yield .8;

  // Başka kıyılarda yanan ateşler: küçük yerleşimler
  const YERLESIM = [[koy[0], koy[1], 0, 1]];
  for (let q = 1; q < 13; q++) { const o = ADALAR[q]; let en = null, ep = 1e9; for (let a = 0; a < 6.28; a += .1) for (let u = .1; u < .95; u += .06) { const x = o.x + Math.cos(a) * o.a * u, z = o.z + Math.sin(a) * o.b * u, i = Math.round((x + B / 2) / A), j = Math.round((z + B / 2) / A), k = j * V + i; if (i < 8 || j < 8 || i > N - 8 || j > N - 8 || H[k] < 3.2 || H[k] > 26 || D[k] > -18 || D[k] < -80) continue; let e = Math.abs(D[k] + 34) * .02; for (const [b, c] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, -3], [3, -3], [-3, 3]]) e += Math.abs(H[k + b + c * V] - H[k]) * .3; if (e < ep) { ep = e; en = [x, z]; } } if (en && ep < 6) { YERLESIM.push([en[0], en[1], q, 0]); boya(en[0], en[1], 13, 2, .85); } }
  if (bos) YERLESIM.length = 1;
  for (let t = 0; t < 7; t++) { const o = [], q = AG[t]; for (let i = 0; i < q.length; i += 4) { let y = true; for (const s of YERLESIM) if (!s[3] && Math.hypot(s[0] - q[i], s[1] - q[i + 1]) < 24) { y = false; break; } if (y) o.push(q[i], q[i + 1], q[i + 2], q[i + 3]); } AG[t] = new Float32Array(o); }

  // Zirveler: haritada adı ve yüksekliği yazar
  const ZIRVE = []; for (let j = 8; j < N - 8; j += 2) for (let i = 8; i < N - 8; i += 2) { const k = j * V + i, h = H[k]; if (h < 58) continue; let en = true; for (let b = -12; b <= 12 && en; b += 3) for (let a = -12; a <= 12; a += 3) { const q = (j + b) * V + i + a; if (q >= 0 && q < V * V && H[q] > h) { en = false; break; } } if (en) ZIRVE.push([i * A - B / 2, j * A - B / 2, Math.round(h)]); }
  ZIRVE.sort((a, b) => b[2] - a[2]); { const o = []; for (const q of ZIRVE) if (o.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > 190)) o.push(q); ZIRVE.length = 0; ZIRVE.push(...o.slice(0, 22)); }

  // Yüzey haritası: eğim (nx, nz), çukur gölgesi ve doğu, güney, batı ufuk açıları. Güneş dolaşınca dağların gölgesi de dolaşır.
  const Y1 = new Uint8Array(V * V * 4), Y2 = new Uint8Array(V * V * 4);
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = j * V + i, a = Math.max(0, i - 1), b = Math.min(N, i + 1), c = Math.max(0, j - 1), d = Math.min(N, j + 1), h = H[k]; let nx = (H[j * V + a] - H[j * V + b]) / ((b - a) * A), nz = (H[c * V + i] - H[d * V + i]) / ((d - c) * A); const l = 1 / Math.hypot(nx, nz, 1);
    Y1[k * 4] = 127.5 + nx * l * 127; Y1[k * 4 + 1] = 127.5 + nz * l * 127; Y1[k * 4 + 3] = 255;
    if (h < -2) { Y1[k * 4 + 2] = 255; continue; }
    let ao = 0; for (const [u, v] of [[3, 0], [-3, 0], [0, 3], [0, -3], [6, 6], [-6, 6], [6, -6], [-6, -6]]) { const x = i + u, y = j + v; if (x < 0 || y < 0 || x > N || y > N) continue; ao += Math.max(-.35, Math.min(1, (H[y * V + x] - h) / (Math.hypot(u, v) * A))); } Y1[k * 4 + 2] = Math.max(70, Math.min(255, 238 - ao * 34));
    for (let e = 0; e < 3; e++) { const u = e === 0 ? 1 : e === 1 ? 0 : -1, v = e === 1 ? 1 : 0; let m = 0; for (let s = 1.5; s < 130; s *= 1.36) { const x = Math.round(i + u * s), y = Math.round(j + v * s); if (x < 0 || y < 0 || x > N || y > N) break; const t = (H[y * V + x] - h) / (s * A); if (t > m) m = t; } Y2[k * 4 + e] = Math.min(255, m * 170); }
    if (j % 64 === 0 && i === 0) yield .8 + .19 * j / V;
  }
  yield 1;
  return { H, T, D, Q1, Q2, Y1, Y2, AG, KAY, koy, YERLESIM, ZIRVE };
}
