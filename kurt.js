// Kurtlar: yalnız geceleri, köyden uzakta, ormanda ya da karda. Çevrede dolanır, fırsat bulunca ısırır. Meşaleden, ateşten ve sallanan sopadan kaçar.
import { HAYVAN, Suru } from './hayvan.js?v=cb87f697';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, kar = (a, b, t) => a + (b - a) * t, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const KOSU = 6.6, BOY = 1.02;
export class Kurtlar {
  /** o: { yuk, gec(x, z), isir(), kov(kurt, f), ses(tur, uzaklık), uyar() } */
  constructor(sahne, golgeS, o) { this.o = o; this.L = []; this.S = new Suru(sahne, golgeS, 'kurt', 4); this.bz = 5; this.son = -1e9; }
  yeni(x, z, i) { const h = { x, z, y: 0, ac: 0, faz: Math.random() * 6, gc: 0, ot: 0, otu: 0, kirk: 0, kuy: 0, bak: 0, td: .3 + .5 * Math.random(), boy: BOY * (.95 + .1 * Math.random()), hal: 'sokul', hz: 0, isn: 0, yon: i ? -1 : 1, sesZ: 3 }; this.L.push(h); return h; }
  /** c: { uz: elinde mızrak var, sokulması zor, ben, gece, av: burada kurt gezer mi, kork: ateş, meşale, köy, sus: oyuncu düşmüş ya da uyuyor, z, golge, gorus } */
  adim(t, dt, c) {
    const B = c.ben, S = this.S; S.bas(); if (!this.L.length && (this.bz -= dt) < 0) { this.bz = 5; if (c.av && !c.kork && !c.sus && t - this.son > 420 && Math.random() < .014) this.gel(t, B); }
    for (const h of this.L) {
      const ex = B.x - h.x, ez = B.z - h.z, u = Math.hypot(ex, ez) || 1, ona = Math.atan2(ex, ez); h.hz -= dt; let v = 0, y = ona; if (h.hal !== 'kac' && (c.sus || !c.av)) { h.hal = 'kac'; h.isn = 9; h.hz = 60; }
      if (h.hal === 'kac') { v = KOSU; y = ona + Math.PI + .5 * h.yon; if (h.hz < 0) { if (h.isn < 2) { h.hal = 'sokul'; } else h.hz = 9; } }
      else if (c.kork) { h.kr = (h.kr || 0) + dt; const R = 13.5; y = ona + (u < R ? Math.PI * (1 - .35 * kis((u - 8) / 6, 0, 1)) : 1.5) * h.yon; v = u < 10 ? 4.6 : 1.7; if (h.kr > 16) { h.hal = 'kac'; h.isn = 9; h.hz = 60; } }
      else if (h.hal === 'sokul') { v = u > 18 ? 3.6 : 2.2; if (u < 8.5) { h.hal = 'cevir'; h.hz = 4 + Math.random() * 5; } }
      else if (h.hal === 'cevir') { const R = c.uz ? 9 : 7; y = ona + (1.571 - kis((u - R) * .35, -.9, .9)) * h.yon; v = 2.3; if (u > 15) h.hal = 'sokul'; if (h.hz < 0) { if (c.uz && Math.random() < .7) { h.hz = 5 + Math.random() * 6; h.yon *= -1; } else { h.hal = 'atil'; h.hz = 4; } this.o.ses('hirla', u); } }
      else if (h.hal === 'atil') { v = KOSU; if (h.hz < 0) { h.hal = 'cevir'; h.hz = 3; } if (u < 1.15) { h.isn++; h.hal = 'kac'; h.hz = 7; this.o.ses('isir', u); this.o.isir(); } }
      h.v = kar(h.v || 0, v, Math.min(1, dt * 5)); h.ac += fark(y, h.ac) * Math.min(1, dt * (h.hal === 'atil' ? 9 : 4)); const g = h.v * dt, nx = h.x + Math.sin(h.ac) * g, nz = h.z + Math.cos(h.ac) * g; if (this.o.gec(nx + Math.sin(h.ac) * .5, nz + Math.cos(h.ac) * .5)) { h.x = nx; h.z = nz; h.tak = 0; } else { h.ac += dt * 3 * h.yon; if ((h.tak = (h.tak || 0) + dt) > 2.5) { h.yon *= -1; h.tak = 0; } }
      h.gc = kar(h.gc, h.v > .15 ? kis(.45 + h.v * .16, .5, 1.3) : 0, Math.min(1, dt * 6)); h.faz += g / (.95 * h.boy) * 6.283; h.y = Math.max(0, this.o.yuk(h.x, h.z)); h.bak = kar(h.bak, h.hal === 'kac' ? 0 : kis(fark(ona, h.ac), -1, 1), Math.min(1, dt * 4)); h.kuy = h.hal === 'atil' ? .5 : .05; h.ot = kar(h.ot, h.hal === 'cevir' || h.hal === 'sokul' ? .22 : 0, Math.min(1, dt * 3)); h.u = u;
      if ((h.sesZ -= dt) < 0) { h.sesZ = 9 + Math.random() * 12; if (h.hal !== 'kac') this.o.ses(u > 14 ? 'ulu' : 'hirla', u); } if (c.z < 90 && c.gorus(h.x, h.z)) S.koy(h, h.boy);
    }
    const n = this.L.length; this.L = this.L.filter(h => !(h.hal === 'kac' && h.u > 46) && h.u < 90); if (n && !this.L.length) this.son = t; S.bit(c.golge);
  }
  /** Karanlıktan çıkar: bir ya da iki tane */
  gel(t, B) { const a0 = B.ac + Math.PI + (Math.random() - .5) * 2; for (let i = 0; i < 14; i++) { const a = a0 + (i % 2 ? 1 : -1) * i * .22, x = B.x + Math.sin(a) * 36, z = B.z + Math.cos(a) * 36; if (!this.o.gec(x, z)) continue; this.yeni(x, z, 0); if (Math.random() < .4) this.yeni(x + 2.5, z + 1.5, 1); this.o.ses('ulu', 30); this.o.uyar(); return true; } return false; }
  yakin(m) { let en = null; for (const h of this.L) if (h.hal !== 'kac' && h.u < (en?.u ?? m)) en = h; return en; }
  /** Üstüne yürüyüp savurdu: yakındaysa kaçar, uzaktaysa geri çekilir */
  kovuldu(h, uz) { if (h.u < (uz ? 5.6 : 3.8)) { h.hal = 'kac'; h.isn = 9; h.hz = 60; this.o.ses('inle', h.u); for (const w of this.L) if (w !== h) { w.hal = 'kac'; w.hz = 60; w.isn = 9; } return true; } h.hal = 'cevir'; h.hz = 5 + Math.random() * 4; h.yon *= -1; return false; }
  kov(h, uz) { this.o.kov(h, () => this.kovuldu(h, uz)); }
}
