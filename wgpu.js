/** WebGPU çizicisi: three.js'in sahnesini, malzemesini ve geometrisini okur, kendi çizer. Gölgelendiriciler golgeler.json'da hazır gelir (wgpu/cevir.mjs GLSL kaynağından üretir).
 *  Dokuya çizerken görüntü baş aşağı çevrilir: satır sırası WebGL'dekiyle aynı kalır, gölgelendiriciler iki yolda da aynıdır. */
import * as THREE from './three.module.min.js?v=c8692da0';
import { golgeAd } from './golge_ad.js?v=bf549b69';
const SAR = { 1000: 'repeat', 1001: 'clamp-to-edge', 1002: 'mirror-repeat' }, KARS = { [THREE.LessEqualCompare]: 'less-equal', [THREE.LessCompare]: 'less', [THREE.GreaterEqualCompare]: 'greater-equal' };
const BICIM = { [THREE.RGBAFormat]: { [THREE.UnsignedByteType]: ['rgba8unorm', 4], [THREE.HalfFloatType]: ['rgba16float', 8] }, [THREE.RGFormat]: { [THREE.UnsignedByteType]: ['rg8unorm', 2], [THREE.HalfFloatType]: ['rg16float', 4] }, [THREE.RedFormat]: { [THREE.UnsignedByteType]: ['r8unorm', 1], [THREE.HalfFloatType]: ['r16float', 2] } };
const SIKI = { 37810: ['astc-5x5-unorm', 5], 37812: ['astc-6x6-unorm', 6], 33776: ['bc1-rgba-unorm', 4] }, MIP = new Set([THREE.LinearMipmapLinearFilter, THREE.LinearMipmapNearestFilter, THREE.NearestMipmapNearestFilter, THREE.NearestMipmapLinearFilter]);
const AT = { Float32Array: n => 'float32' + (n > 1 ? 'x' + n : ''), Int16Array: (n, k) => (k ? 'snorm16x' : 'sint16x') + (n > 2 ? 4 : 2), Uint16Array: (n, k) => (k ? 'unorm16x' : 'uint16x') + (n > 2 ? 4 : 2), Int8Array: (n, k) => (k ? 'snorm8x' : 'sint8x') + (n > 2 ? 4 : 2), Uint8Array: (n, k) => (k ? 'unorm8x' : 'uint8x') + (n > 2 ? 4 : 2) };
const dort = n => (n + 3) & ~3, NOKTA = 256;
let sayac = 0;
export async function gpuAc(canvas, U) {
  if (!navigator.gpu) throw Error('WebGPU yok'); const a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a) throw Error('uygun ekran kartı yok');
  const oz = ['texture-compression-astc', 'texture-compression-bc'].filter(f => a.features.has(f)), [d, p] = await Promise.all([a.requestDevice({ requiredFeatures: oz }), window.indir('./golgeler.json').then(b => JSON.parse(new TextDecoder().decode(b)))]); return new GpuCizici(canvas, a, d, p, U);
}
export class GpuCizici {
  constructor(canvas, adapter, device, paket, U) {
    Object.assign(this, { gpu: true, domElement: canvas, adapter, d: device, P: paket, U, autoClear: true, eksik: [], hatalar: [], dpr: 1, hedef: null, sil_: false, cr: new THREE.Color(0, 0, 0), ca: 0, copluk: [], M: new WeakMap(), B: new WeakMap(), T: new WeakMap(), H: new WeakMap(), Gk: new WeakSet(), prog: new Map(), pipe: new Map(), samp: new Map(), mod: [] });
    this.capabilities = { getMaxAnisotropy: () => 16, maxTextureSize: device.limits.maxTextureDimension2D }; this.info = { autoReset: true, render: { calls: 0, triangles: 0, frame: 0 }, memory: { geometries: 0, textures: 0 }, reset() { this.render.calls = this.render.triangles = 0; } };
    this.fmt = navigator.gpu.getPreferredCanvasFormat(); this.cx = canvas.getContext('webgpu'); this.cx.configure({ device, format: this.fmt, alphaMode: 'opaque' });
    device.addEventListener('uncapturederror', e => { if (this.hatalar.length < 20) { this.hatalar.push(e.error.message); console.error('WebGPU: ' + e.error.message.slice(0, 600)); if (this.hatalar.length === 6) this.kayip?.('art arda hata'); } }); device.lost.then(i => { if (i.reason !== 'destroyed') { this.gitti = true; this.kayip?.(i.message); } });
    this.g0 = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: 3, buffer: { type: 'uniform' } }] }); this.halkaKur(1 << 18);
    this.gb = device.createBuffer({ size: dort(paket.ob), usage: 72 }); this.gv = new Float32Array(paket.ob / 4); this.b0 = device.createBindGroup({ layout: this.g0, entries: [{ binding: 0, resource: { buffer: this.gb } }] }); this.oL = Object.entries(paket.o).map(([k, v]) => [k, v[0], v[1], v[2] / 4]);
    this.bos = device.createBuffer({ size: 16, usage: 40 }); device.queue.writeBuffer(this.bos, 0, new Float32Array([0, 0, 0, 1])); const T1 = (b, n, u = 6) => device.createTexture({ size: [1, 1, n], format: b, usage: b === 'depth16unorm' ? 20 : u });
    this.yok = [T1('rgba8unorm', 1).createView(), T1('rgba8unorm', 1).createView({ dimension: '2d-array' }), T1('depth16unorm', 1).createView()];
  }
  halkaKur(n) { this.hb = this.d.createBuffer({ size: n, usage: 72 }); this.hv = new Float32Array(n / 4); this.hn = n; this.hs = ++sayac; }
  // ---------- ekran ----------
  setPixelRatio(v) { this.dpr = v; } getPixelRatio() { return this.dpr; }
  setSize(w, h) { const c = this.domElement, W = Math.max(1, Math.floor(w * this.dpr)), Y = Math.max(1, Math.floor(h * this.dpr)); if (c.width !== W) c.width = W; if (c.height !== Y) c.height = Y; this.ekK = true; }
  getDrawingBufferSize(v) { return v.set(this.domElement.width, this.domElement.height); }
  ekran() { const c = this.domElement; if (this.ekK || !this.er) { this.ekK = false; this.er && this.copluk.push(this.er, this.ed); const o = { size: [c.width, c.height], sampleCount: 4, usage: 16 }; this.er = this.d.createTexture({ ...o, format: this.fmt }); this.ed = this.d.createTexture({ ...o, format: 'depth24plus' }); this.ev = this.er.createView(); this.edv = this.ed.createView(); } }
  setClearColor(c, a = 1) { this.cr.set(c); this.ca = a; } getClearColor(o) { return o.copy(this.cr); } getClearAlpha() { return this.ca; }
  getRenderTarget() { return this.hedef; } getContext() { return null; }
  setRenderTarget(t) { if (t === this.hedef) return; if (this.sil_) this.bosGecis(); this.hedef = t; }
  clear() { this.sil_ = true; } setViewport() { } // tuval hep bütün çizilir, dokunun kendi penceresi vardır
  bosGecis() { const e = this.d.createCommandEncoder(); this.gecis(e).end(); this.bitir(e); }
  // ---------- hedefler ----------
  hedefKur(t) {
    let q = this.H.get(t); if (q && q.w === t.width && q.h === t.height) return q; const d = this.d; if (q) this.hedefSil(t); q = { w: t.width, h: t.height }; const dt = t.depthTexture;
    if (dt) { const x = d.createTexture({ size: [t.width, t.height], format: 'depth16unorm', usage: 23 }); q.dt = x; q.dv = x.createView(); q.df = 'depth16unorm'; this.T.set(dt, { t: x, v: q.dv, n: ++sayac, ver: dt.version }); } // yalnız derinlik yazılır, renk eki yok
    else { const x = t.texture, m = MIP.has(x.minFilter) ? Math.floor(Math.log2(Math.max(t.width, t.height))) + 1 : 1, g = d.createTexture({ size: [t.width, t.height], format: 'rgba8unorm', mipLevelCount: m, usage: 23 }); q.ct = g; q.cv = g.createView({ mipLevelCount: 1 }); q.cf = 'rgba8unorm'; q.m = m; this.T.set(x, { t: g, v: g.createView(), n: ++sayac, ver: x.version });
      if (t.depthBuffer) { q.zt = d.createTexture({ size: [t.width, t.height], format: 'depth24plus', usage: 16 }); q.dv = q.zt.createView(); q.df = 'depth24plus'; } }
    if (!this.Gk.has(t)) { this.Gk.add(t); t.addEventListener('dispose', () => this.hedefSil(t)); } this.H.set(t, q); return q;
  }
  hedefSil(t) { const q = this.H.get(t); if (!q) return; for (const k of ['dt', 'ct', 'zt']) if (q[k]) this.copluk.push(q[k]); this.H.delete(t); this.T.delete(t.texture); if (t.depthTexture) this.T.delete(t.depthTexture); }
  imza() { const t = this.hedef; if (!t) return [this.fmt, 'depth24plus', 4]; const q = this.hedefKur(t); return [q.cf, q.df, 1]; }
  gecis(e) {
    const t = this.hedef, sil = this.sil_, cv = { r: this.cr.r, g: this.cr.g, b: this.cr.b, a: this.ca }; this.sil_ = false;
    if (!t) { this.ekran(); return e.beginRenderPass({ colorAttachments: [{ view: this.ev, resolveTarget: this.son ? this.son.createView() : this.cx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'discard', clearValue: cv }], depthStencilAttachment: { view: this.edv, depthLoadOp: 'clear', depthStoreOp: 'discard', depthClearValue: 1 } }); }
    const q = this.hedefKur(t), op = sil ? 'clear' : 'load', p = e.beginRenderPass({ colorAttachments: q.cv ? [{ view: q.cv, loadOp: op, storeOp: 'store', clearValue: cv }] : [], ...(q.dv ? { depthStencilAttachment: { view: q.dv, depthLoadOp: op, depthStoreOp: 'store', depthClearValue: 1 } } : {}) });
    const v = t.viewport, s = t.scissor; if (v && (v.x || v.y || v.z !== t.width || v.w !== t.height)) p.setViewport(v.x, v.y, v.z, v.w, 0, 1); if (t.scissorTest) p.setScissorRect(s.x, s.y, Math.min(s.z, t.width - s.x), Math.min(s.w, t.height - s.y)); return p;
  }
  bitir(e) { this.d.queue.submit([e.finish()]); if (this.copluk.length) { for (const x of this.copluk) x.destroy(); this.copluk.length = 0; } }
  // ---------- dokular ----------
  ornekci(t) {
    const go = t.isDepthTexture && t.compareFunction, k = [t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.anisotropy, go].join(); let s = this.samp.get(k); if (s) return s; const L = f => f === THREE.NearestFilter || f === THREE.NearestMipmapNearestFilter || f === THREE.NearestMipmapLinearFilter ? 'nearest' : 'linear', mf = t.minFilter, mm = mf === THREE.LinearMipmapLinearFilter || mf === THREE.NearestMipmapLinearFilter ? 'linear' : 'nearest', a = L(t.magFilter) === 'linear' && L(mf) === 'linear' && mm === 'linear' ? Math.max(1, t.anisotropy | 0) : 1;
    s = this.d.createSampler({ addressModeU: SAR[t.wrapS], addressModeV: SAR[t.wrapT], magFilter: L(t.magFilter), minFilter: L(mf), mipmapFilter: mm, lodMaxClamp: MIP.has(mf) ? 32 : 0, maxAnisotropy: a, ...(go ? { compare: KARS[t.compareFunction] } : {}) }); this.samp.set(k, s); return s;
  }
  doku(t) {
    let q = this.T.get(t); if (q && (t.isRenderTargetTexture || t.isDepthTexture || q.ver === t.version)) return q; const im = t.image, d = this.d; if (!t.isCompressedArrayTexture && (!im || t.version === 0 || !(im.data || im.width && !('data' in im)))) return q || null;
    let bc, g; if (t.isCompressedArrayTexture) { const [f, b] = SIKI[t.format], M = t.mipmaps, n = im.depth, w = M[0].width, h = M[0].height; bc = f; const tam = Math.ceil(w / b) * b; // blok boyuna tam bölünmeyen kenar: taban boyu olduğu gibi verilir
      g = d.createTexture({ size: [w, h, n], format: f, mipLevelCount: M.length, usage: 6 }); M.forEach((m, i) => { const bx = Math.ceil(m.width / b), by = Math.ceil(m.height / b); d.queue.writeTexture({ texture: g, mipLevel: i }, m.data, { bytesPerRow: bx * (b === 4 ? 8 : 16), rowsPerImage: by }, [bx * b, by * b, n]); }); q = { t: g, v: g.createView({ dimension: '2d-array' }) }; }
    else { const [f, bpp] = im.data ? BICIM[t.format][t.type] : ['rgba8unorm', 4], w = im.width, h = im.height, n = t.isDataArrayTexture ? im.depth : 1, m = t.generateMipmaps && MIP.has(t.minFilter) ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, eski = q; if (q && q.w === w && q.h === h && q.f === f) g = q.t; else { if (q) this.copluk.push(q.t); g = d.createTexture({ size: [w, h, n], format: f, mipLevelCount: m, usage: 22 }); q = { t: g, v: g.createView(t.isDataArrayTexture ? { dimension: '2d-array' } : {}), w, h, f }; }
      if (im.data) d.queue.writeTexture({ texture: g }, im.data, { bytesPerRow: w * bpp, rowsPerImage: h }, [w, h, n]); else this.resimYaz(t, im, g, w, h); if (m > 1) this.kucult(g, f, m, n); if (eski === q) { q.ver = t.version; t.onUpdate?.(t); return q; } }
    q.n = ++sayac; q.ver = t.version; this.T.set(t, q); this.info.memory.textures++; if (!this.Gk.has(t)) { this.Gk.add(t); t.addEventListener('dispose', () => { const z = this.T.get(t); if (z) { this.copluk.push(z.t); this.T.delete(t); this.info.memory.textures--; } }); } t.onUpdate?.(t); return q;
  }
  resimYaz(t, im, g, w, h) {
    try { this.d.queue.copyExternalImageToTexture({ source: im, flipY: !!t.flipY }, { texture: g, premultipliedAlpha: !!t.premultiplyAlpha }, [w, h]); } catch (e) { // bazı tarayıcı tuvali doğrudan kopyalayamıyor: noktaları okuyup elle yazarız
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (t.flipY) { x.translate(0, h); x.scale(1, -1); } x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, w, h).data; if (t.premultiplyAlpha) for (let i = 0; i < D.length; i += 4) { const a = D[i + 3] / 255; D[i] *= a; D[i + 1] *= a; D[i + 2] *= a; }
      this.d.queue.writeTexture({ texture: g }, D, { bytesPerRow: w * 4 }, [w, h]); }
  }
  /** Küçük kopyalar: her basamak bir üsttekinin yarısı */
  kucult(g, f, m, n = 1, e0 = null) {
    const d = this.d; this.kp ??= {}; const c = this.kp[f] ??= d.createRenderPipeline({ layout: 'auto', vertex: { module: this.km ??= d.createShaderModule({ code: `struct O{ @builtin(position) p:vec4f, @location(0) u:vec2f }; @vertex fn v(@builtin(vertex_index) i:u32)->O{ let q=vec2f(f32((i<<1u)&2u),f32(i&2u)); return O(vec4f(q*2.-1.,0.,1.),vec2f(q.x,1.-q.y)); } @group(0) @binding(0) var t:texture_2d<f32>; @group(0) @binding(1) var s:sampler; @fragment fn f(o:O)->@location(0) vec4f{ return textureSampleLevel(t,s,o.u,0.); }` }) }, fragment: { module: this.km, targets: [{ format: f }] } }); this.ks ??= d.createSampler({ minFilter: 'linear', magFilter: 'linear' });
    const e = e0 || d.createCommandEncoder(); for (let k = 0; k < n; k++) for (let i = 1; i < m; i++) { const V = l => g.createView({ dimension: '2d', baseArrayLayer: k, arrayLayerCount: 1, baseMipLevel: l, mipLevelCount: 1 }), p = e.beginRenderPass({ colorAttachments: [{ view: V(i), loadOp: 'clear', storeOp: 'store' }] }); p.setPipeline(c); p.setBindGroup(0, d.createBindGroup({ layout: c.getBindGroupLayout(0), entries: [{ binding: 0, resource: V(i - 1) }, { binding: 1, resource: this.ks }] })); p.draw(3); p.end(); } if (!e0) d.queue.submit([e.finish()]);
  }
  initTexture(t) { this.doku(t); }
  // ---------- tamponlar ----------
  tampon(a, ix = false) {
    let q = this.B.get(a); if (q && q.ver === a.version) return q.b; const A = a.array, d = this.d; if (!A) return q?.b; const yaz = (b0, b1) => { b0 &= ~3; b1 = Math.min(dort(b1), A.byteLength); const tam = b0 + ((b1 - b0) & ~3); if (tam > b0) d.queue.writeBuffer(q.b, b0, A.buffer, A.byteOffset + b0, tam - b0); if (b1 > tam) { const s = new Uint8Array(4); s.set(new Uint8Array(A.buffer, A.byteOffset + tam, b1 - tam)); d.queue.writeBuffer(q.b, tam, s); } };
    if (!q || q.n !== A.byteLength) { if (q) this.copluk.push(q.b); q = { b: d.createBuffer({ size: Math.max(4, dort(A.byteLength)), usage: ix ? 24 : 40 }), n: A.byteLength }; this.B.set(a, q); yaz(0, A.byteLength); } else { const R = a.updateRanges; if (R?.length) for (const r of R) yaz(r.start * A.BYTES_PER_ELEMENT, (r.start + r.count) * A.BYTES_PER_ELEMENT); else yaz(0, A.byteLength); }
    a.clearUpdateRanges?.(); q.ver = a.version; a.onUploadCallback?.(); return q.b;
  }
  geo(g) { if (this.Gk.has(g)) return; this.Gk.add(g); this.info.memory.geometries++; g.addEventListener('dispose', () => { this.info.memory.geometries--; this.Gk.delete(g); for (const a of [g.index, ...Object.values(g.attributes)]) { const x = a?.isInterleavedBufferAttribute ? a.data : a, q = x && this.B.get(x); if (q) { this.copluk.push(q.b); this.B.delete(x); } } g.gpuY = null; }); }
  /** Geometrinin bu gölgelendiriciye göre köşe düzeni */
  duzen(g, pr) {
    const Y = g.gpuY ??= new Map(); let y = Y.get(pr.ad); if (y) return y; const L = [], T = []; pr.a.forEach((ad, i) => { const a = g.attributes[ad]; if (!a) { L.push({ arrayStride: 0, stepMode: 'vertex', attributes: [{ shaderLocation: i, offset: 0, format: ad === 'kem' ? 'uint8x4' : 'float32x4' }] }); T.push(null); return; }
      const ic = a.isInterleavedBufferAttribute, x = ic ? a.data : a, b = x.array.BYTES_PER_ELEMENT, st = b * (ic ? x.stride : a.itemSize), inst = a.isInstancedBufferAttribute || x.isInstancedInterleavedBuffer, o = { shaderLocation: i, offset: ic ? a.offset * b : 0, format: AT[x.array.constructor.name](a.itemSize, a.normalized) }, j = T.indexOf(x); if (j >= 0) L[j].attributes.push(o); else { L.push({ arrayStride: st, stepMode: inst ? 'instance' : 'vertex', attributes: [o] }); T.push(x); } });
    y = { L, T, k: JSON.stringify(L) }; Y.set(pr.ad, y); return y;
  }
  // ---------- malzeme ----------
  program(m) {
    let q = this.M.get(m); if (q && q.ver === m.version) return q.pr ? q : null; const ad = golgeAd(m.vertexShader, m.fragmentShader, m.defines); let pr = this.prog.get(ad);
    if (pr === undefined) { const s = this.P.p[ad]; if (!s) { this.eksik.push({ vs: m.vertexShader, fs: m.fragmentShader, df: { ...m.defines }, gl3: m.glslVersion }); console.warn('WebGPU: hazır gölgelendirici yok ' + ad); pr = null; } else { const d = this.d, md = i => this.mod[i] ??= d.createShaderModule({ code: this.P.w[i] }), e = []; if (s.ub) e.push({ binding: 0, visibility: 3, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: s.ub } }); s.t.forEach(([, c, v], i) => { e.push({ binding: 1 + i * 2, visibility: v, texture: { sampleType: c === 2 ? 'depth' : 'float', viewDimension: c === 1 ? '2d-array' : '2d' } }, { binding: 2 + i * 2, visibility: v, sampler: { type: c === 2 ? 'comparison' : 'filtering' } }); });
        const g1 = d.createBindGroupLayout({ entries: e }); pr = { ad, no: ++sayac, a: s.a, t: s.t, ub: s.ub, u: Object.entries(s.u).map(([k, v]) => [k, v[0], v[1], v[2] / 4]), g1, pl: d.createPipelineLayout({ bindGroupLayouts: [this.g0, g1] }), v: md(s.v), f: md(s.f) }; } this.prog.set(ad, pr); }
    q = { ver: m.version, pr, bg: null, bk: '', dr: [m.transparent, m.depthTest, m.depthWrite, m.side, m.blending, m.premultipliedAlpha].join() }; this.M.set(m, q); return pr ? q : null;
  }
  boruTanim(m, q, y, im) {
    const [cf, df, n] = im, pr = q.pr, ek = m.blending === THREE.AdditiveBlending, b = !m.transparent || m.blending === THREE.NoBlending ? undefined : { color: { srcFactor: m.premultipliedAlpha ? 'one' : 'src-alpha', dstFactor: ek ? 'one' : 'one-minus-src-alpha' }, alpha: { srcFactor: 'one', dstFactor: ek ? 'one' : 'one-minus-src-alpha' } };
    return { layout: pr.pl, vertex: { module: pr.v, buffers: y.L }, fragment: { module: pr.f, targets: cf ? [{ format: cf, blend: b, writeMask: m.colorWrite ? 15 : 0 }] : [] }, primitive: { topology: 'triangle-list', cullMode: m.side === 2 ? 'none' : m.side === 1 ? 'front' : 'back', frontFace: this.hedef ? 'cw' : 'ccw' }, multisample: { count: n }, ...(df ? { depthStencil: { format: df, depthWriteEnabled: m.depthTest && m.depthWrite, depthCompare: m.depthTest ? 'less-equal' : 'always' } } : {}) };
  }
  boru(m, q, y, im, ik) { const k = q.pr.no + '|' + y.k + '|' + q.dr + '|' + ik; let p = this.pipe.get(k); if (!p || p.then) { p = this.d.createRenderPipeline(this.boruTanim(m, q, y, im)); this.pipe.set(k, p); } return p; }
  boruHazir(m, g, im, ik) { const q = this.program(m); if (!q) return null; const y = this.duzen(g, q.pr), k = q.pr.no + '|' + y.k + '|' + q.dr + '|' + ik; let p = this.pipe.get(k); if (p) return p.then ? p : null; p = this.d.createRenderPipelineAsync(this.boruTanim(m, q, y, im)).then(x => { if (this.pipe.get(k)?.then) this.pipe.set(k, x); }, e => { this.pipe.delete(k); this.hatalar.push(String(e)); console.error('WebGPU: ' + String(e).slice(0, 500)); }); this.pipe.set(k, p); return p; }
  compile(s) { const im = this.imza(), ik = im.join() + !!this.hedef; s.traverse(o => { if (o.isMesh) this.boruHazir(o.material, o.geometry, im, ik); }); }
  async compileAsync(s) { const im = this.imza(), ik = im.join() + !!this.hedef, L = []; s.traverse(o => { if (o.isMesh) L.push(this.boruHazir(o.material, o.geometry, im, ik)); }); await Promise.all(L); return s; }
  bagla(m, q) {
    const pr = q.pr; if (!pr.t.length && !pr.ub) return q.bg ??= this.d.createBindGroup({ layout: pr.g1, entries: [] }); let k = '' + this.hs; const D = pr.t.map(([ad, c]) => { const t = m.uniforms[ad]?.value, r = t ? this.doku(t) : null; k += ',' + (r ? r.n : 0); return [t, r, c]; }); if (q.bk === k) return q.bg; q.bk = k;
    const e = pr.ub ? [{ binding: 0, resource: { buffer: this.hb, size: pr.ub } }] : []; D.forEach(([t, r, c], i) => { e.push({ binding: 1 + i * 2, resource: r ? r.v : this.yok[c] }, { binding: 2 + i * 2, resource: r ? this.ornekci(t) : c === 2 ? (this.yg ??= this.d.createSampler({ compare: 'less-equal' })) : (this.ys ??= this.d.createSampler()) }); }); return q.bg = this.d.createBindGroup({ layout: pr.g1, entries: e });
  }
  yazU(F, o, t, n, v) { if (v == null) return; if (n) { for (let i = 0; i < n; i++) { const e = v[i]; if (typeof e === 'number') F[o + i * 4] = e; else e.toArray(F, o + i * 4); } } else if (typeof v === 'number') F[o] = v; else if (t === 'mat3') { const e = v.elements; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) F[o + i * 4 + j] = e[i * 3 + j]; } else v.toArray(F, o); }
  // ---------- çizim ----------
  render(s, kam) {
    if (this.gitti) return; if (kam.parent === null && kam.matrixWorldAutoUpdate) kam.updateMatrixWorld(); const d = this.d, G = this.gv, U = this.U, im = this.imza(), ik = im.join() + !!this.hedef, sf = [], op = []; if (this.info.autoReset) this.info.reset(); this.info.render.frame++;
    for (const [k, t, n, o] of this.oL) this.yazU(G, o, t, n, k === 'yon_' ? this.hedef ? 1 : -1 : k === 'projectionMatrix' ? kam.projectionMatrix : k === 'viewMatrix' ? kam.matrixWorldInverse : U[k].value); d.queue.writeBuffer(this.gb, 0, G);
    const gez = o => { if (!o.visible) return; if (o.isMesh && o.material.visible && o.layers.test(kam.layers)) { const g = o.geometry; if (!(g.instanceCount === 0)) (o.material.transparent ? sf : op).push(o); } for (const c of o.children) gez(c); }; gez(s);
    op.sort((a, b) => a.renderOrder - b.renderOrder || a.material.id - b.material.id || a.id - b.id); sf.sort((a, b) => a.renderOrder - b.renderOrder || a.id - b.id); const L = op.concat(sf); if (L.length * NOKTA * 2 > this.hn) { this.copluk.push(this.hb); this.halkaKur(Math.max(this.hn * 2, L.length * NOKTA * 4)); }
    let yer = 0; const C = []; for (const o of L) { const m = o.material, g = o.geometry, q = this.program(m); if (!q) continue; o.onBeforeRender(this, s, kam, g, m, null); this.geo(g); const y = this.duzen(g, q.pr), p = this.boru(m, q, y, im, ik), b = this.bagla(m, q); let of = 0; if (q.pr.ub) { of = yer; for (const [k, t, n, u] of q.pr.u) this.yazU(this.hv, yer / 4 + u, t, n, m.uniforms[k]?.value); yer += Math.ceil(q.pr.ub / NOKTA) * NOKTA; }
      const ix = g.index, ib = ix && this.tampon(ix, true), V = y.T.map(x => x ? this.tampon(x) : this.bos), dr = g.drawRange, top = ix ? ix.count : (g.attributes.position || g.attributes.pos4).count, n = Math.min(top - dr.start, dr.count), k = g.isInstancedBufferGeometry ? Math.min(g.instanceCount, g._maxInstanceCount ?? 1e9) : 1; if (!(k > 0) || !(n > 0)) continue; C.push([p, b, q.pr.ub ? of : -1, V, ib, ix && ix.array.BYTES_PER_ELEMENT === 4 ? 'uint32' : 'uint16', n, k, dr.start]); this.info.render.calls++; this.info.render.triangles += n / 3 * k; }
    if (yer) d.queue.writeBuffer(this.hb, 0, this.hv, 0, yer / 4); const e = d.createCommandEncoder(), p = this.gecis(e); p.setBindGroup(0, this.b0); let sp = null; const dy = [0]; for (const [bo, b, of, V, ib, fi, n, k, i0] of C) { if (bo !== sp) p.setPipeline(sp = bo); if (of >= 0) { dy[0] = of; p.setBindGroup(1, b, dy); } else p.setBindGroup(1, b); for (let i = 0; i < V.length; i++) p.setVertexBuffer(i, V[i]); if (ib) { p.setIndexBuffer(ib, fi); p.drawIndexed(n, k, i0); } else p.draw(n, k, i0); } p.end();
    const t = this.hedef; if (t && !t.depthTexture && t.texture.generateMipmaps) { const q = this.H.get(t); if (q.m > 1) this.kucult(q.ct, 'rgba8unorm', q.m, 1, e); } this.bitir(e);
  }
  /** Denemeler için: sonraki kareler tuval yerine okunabilir bir dokuya iner */
  async tuvalOku(ciz) { const c = this.domElement; ciz(); const w = c.width, h = c.height, d = this.d; this.son = d.createTexture({ size: [w, h], format: this.fmt, usage: 17 }); ciz(); const s = Math.ceil(w * 4 / 256) * 256, b = d.createBuffer({ size: s * h, usage: 9 }), e = d.createCommandEncoder(); e.copyTextureToBuffer({ texture: this.son }, { buffer: b, bytesPerRow: s }, [w, h]); d.queue.submit([e.finish()]); this.son = null; await b.mapAsync(1); const A = new Uint8Array(b.getMappedRange()), px = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < h; i++) px.set(A.subarray(i * s, i * s + w * 4), i * w * 4); b.destroy(); if (this.fmt[0] === 'b') for (let i = 0; i < px.length; i += 4) { const t = px[i]; px[i] = px[i + 2]; px[i + 2] = t; } const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0); return k; }
  /** Saklanan gölge haritasını çizilecek olana kopyalar */
  derinlikKopya(a, b) { const e = this.d.createCommandEncoder(); e.copyTextureToTexture({ texture: this.hedefKur(a).dt }, { texture: this.hedefKur(b).dt }, [a.width, a.height]); this.bitir(e); this.sil_ = false; }
  async readRenderTargetPixelsAsync(t, x, y, w, h, px) { const d = this.d, s = Math.ceil(w * 4 / 256) * 256, b = d.createBuffer({ size: s * h, usage: 9 }), e = d.createCommandEncoder(); e.copyTextureToBuffer({ texture: this.hedefKur(t).ct, origin: [x, y] }, { buffer: b, bytesPerRow: s }, [w, h]); this.bitir(e); await b.mapAsync(1); const A = new Uint8Array(b.getMappedRange()); for (let i = 0; i < h; i++) px.set(A.subarray(i * s, i * s + w * 4), i * w * 4); b.unmap(); b.destroy(); return px; }
}
