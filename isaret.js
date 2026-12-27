// Toplanabilen her şeyin üstünde duran madalyon: içinde resmi, altında adı. Uzakta küçülür, yaklaşınca adı okunur.
import { THREE, mal } from './temel.js?v=06bd192c';
import { ESYA } from './veri.js?v=06bd192c';
import { ikonYer } from './simge.js?v=06bd192c';
const ADLAR = ['dal', 'tas', 'lif', 'saz', 'mantar', 'bogurtlen', 'kabuk', 'zeytin', 'odun', 'kil', 'bugday', 'balik', 'komur', 'bakir', 'demir', 'altin', 'yumurta', 'sut', 'yun', 'su', 'bohca', 'iritas', 'recine', 'kutuk', 'cakmak', 'obsidyen', 'tuz', 'kalay', 'hurma', 'yabanmersini', 'uzum', 'sukabagi', 'kokboya', 'gubre'], SU = 5, SA = 7, TW = 160, TH = 152;
const resim = y => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(window.yol?.(y) || y, import.meta.url).href; });
const V_ = `attribute vec4 iA,iB; varying vec2 vU; varying vec4 vB; varying float vS; uniform float uKis; void main(){ vB=iB; vS=iB.z; vec3 m=iA.xyz; float t=uT*2.1+iB.w*6.; m.y+=.07*sin(t); vec3 p=bend(m); vec3 v=uKam-p; float L=length(v); p+=v/L*min(1.1,L*.2); vec4 c=projectionMatrix*viewMatrix*vec4(p,1.);
  float px=iA.w*mix(1.,.56,smoothstep(uZ+4.,uZ+24.,L))*(1.+.17*iB.z); vec2 q=position.xy*vec2(px*${(TW / 112).toFixed(4)},px*${(TH / 112).toFixed(4)}); q.y+=px*.10; c.xy+=q*uPx*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*c.w; vec2 g=vec2(mod(iB.x,${SU}.),floor(iB.x/${SU}.)); vU=(g+vec2(uv.x,1.-uv.y))/vec2(${SU}.,${SA}.); vB.z=smoothstep(uZ+13.,uZ+8.,L); gl_Position=iB.y<=0.||uZ>46.?vec4(0.,0.,9.,1.):c; }`;
const F_ = `varying vec2 vU; varying vec4 vB; varying float vS; uniform sampler2D uIs; void main(){ vec4 t=texture2D(uIs,vU); float y=fract(vU.y*${SA}.), a=t.a*vB.y*(y>${(118 / TH).toFixed(4)}?vB.z:1.); if(a<.02) discard; vec3 c=t.rgb/max(t.a,.001); c=mix(c,c*1.25+vec3(.16,.11,.02),vS); gl_FragColor=vec4(c*mix(1.,.80,uN),a); }`;
export class Isaret {
  constructor(sahne, en = 30) {
    this.en = en; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('iA', this.a = new THREE.InstancedBufferAttribute(new Float32Array(en * 4), 4)); g.setAttribute('iB', this.b = new THREE.InstancedBufferAttribute(new Float32Array(en * 4), 4)); g.instanceCount = 0; this.d = { value: null }; this.canli = new Map();
    this.m = new THREE.Mesh(g, mal(V_, F_, { uIs: this.d }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: false })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; sahne.add(this.m); this.hazir = this.kur().catch(() => { });
  }
  async kur() { // resimler ve adlar tek sayfaya çizilir
    const [ik] = await Promise.all([resim('./ikon.webp'), document.fonts?.load?.('700 26px CM').catch(() => { })]), c = document.createElement('canvas'); c.width = TW * SU; c.height = TH * SA; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    ADLAR.forEach((ad, i) => {
      const X = (i % SU) * TW + TW / 2, Y = Math.floor(i / SU) * TH, [a, b, k] = ikonYer(ad, ik.width), da = (r, st, w) => { x.beginPath(); x.arc(X, Y + 53, r, 0, 6.3); if (w) { x.strokeStyle = st; x.lineWidth = w; x.stroke(); } else { x.fillStyle = st; x.fill(); } };
      const bk = (r, st) => { x.fillStyle = st; x.beginPath(); x.moveTo(X, Y + 106 - r); x.lineTo(X + r, Y + 106); x.lineTo(X, Y + 106 + r); x.lineTo(X - r, Y + 106); x.fill(); };
      x.save(); x.shadowColor = '#000b'; x.shadowBlur = 10; x.shadowOffsetY = 3; da(46, '#08131d'); x.restore(); bk(12, '#08131d'); bk(8.5, '#ecd49a'); const gr = x.createRadialGradient(X, Y + 30, 4, X, Y + 53, 46); gr.addColorStop(0, '#325873'); gr.addColorStop(.6, '#17324a'); gr.addColorStop(1, '#0c1b28'); da(45, gr); const al = x.createLinearGradient(0, Y + 8, 0, Y + 98); al.addColorStop(0, '#f6e2b0'); al.addColorStop(.5, '#c9a55c'); al.addColorStop(1, '#94743a'); da(43.5, al, 4); da(40.5, '#08131d', 1.6);
      x.save(); x.shadowColor = '#000a'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.drawImage(ik, a, b, k, k, X - 34, Y + 19, 68, 68); x.restore(); x.font = '700 26px CM, sans-serif'; x.lineWidth = 7; x.strokeStyle = '#08131de6'; const y = ESYA[ad]?.ad || (ad === 'bohca' ? 'Bohçan' : ad); x.strokeText(y, X, Y + 134, TW - 10); x.fillStyle = '#fdf6e2'; x.fillText(y, X, Y + 134, TW - 10);
    });
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.premultiplyAlpha = true; t.colorSpace = THREE.NoColorSpace; this.d.value = t;
  }
  /** L: [[ad, x, y, z, no]], yakından uzağa. px: tahtanın ekrandaki boyu */
  koy(L, px) { const g = new Set(); for (const [ad, x, y, z, no] of L.slice(0, this.en)) { const n = ADLAR.indexOf(ad); if (n < 0) continue; g.add(no); const e = this.canli.get(no); if (e) { e.v = 1; e.y = y; } else this.canli.set(no, { n, x, y, z, k: 0, v: 1, s: (Math.abs(x * 7.3 + z * 3.1) % 1) }); } for (const [no, e] of this.canli) if (!g.has(no)) e.v = 0; this.px = px; this.kirli = true; }
  /** Dokunulan tabela büyüyüp parlar, eşya alınana dek öyle kalır */
  sec(no) { const e = this.canli.get(no); if (e) { e.sc = 1; e.sz = performance.now(); this.kirli = true; } }
  /** Belirip kaybolması yumuşaktır */
  adim(dt) { if (!this.d.value || !this.canli.size && !this.kirli) return; let n = 0, oyna = false; const A = this.a.array, B = this.b.array; for (const [no, e] of this.canli) { const k = e.k + (e.v ? dt / .25 : -dt / .2); e.k = k < 0 ? 0 : k > 1 ? 1 : k; if (e.k !== 1) oyna = true; const h = e.sc && performance.now() - e.sz < 9000 ? 1 : 0, p = e.p ?? 0; if (p !== h) { e.p = h > p ? Math.min(1, p + dt / .12) : Math.max(0, p - dt / .3); oyna = true; } if (!e.k && !e.v) { this.canli.delete(no); continue; } if (n >= this.en) continue; const i = n++ * 4; A[i] = e.x; A[i + 1] = e.y; A[i + 2] = e.z; A[i + 3] = this.px * (.6 + .4 * e.k); B[i] = e.n; B[i + 1] = e.k; B[i + 2] = e.p ?? 0; B[i + 3] = e.s; } if (!oyna && !this.kirli) return; this.kirli = false; this.a.needsUpdate = this.b.needsUpdate = true; this.g.instanceCount = n; this.m.visible = n > 0; }
}
