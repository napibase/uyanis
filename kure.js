// Gezegenin bütünü: pencerenin dışında kalan altı yüz. Yer yer parçalara ayrılır, uzaklaştıkça seyrek ağ çizilir; ufkun arkası hiç çizilmez.
import { THREE, U, KR, YC, mal } from './temel.js?v=f6205b47';
import { GN, GR, YUZ_EKSEN, yon, yuzBul } from './gezegen.js?v=f6205b47';
export const KN = 128, PAR = 8; // keşif ızgarası (yüz kenarı), yüz başına parça
/** Yüksekliğin bayta yazılışı: deniz altı 0-63, kara 64-255 */
export const kodAc = b => b < 64 ? -60 * (1 - b / 64) ** 2 : 270 * ((b - 64) / 191) ** 2, kodla = h => h <= 0 ? Math.max(0, Math.round(63 - 63 * Math.sqrt(Math.min(1, -h / 60)))) : Math.min(255, 65 + Math.round(190 * Math.sqrt(Math.min(1, h / 270))));
const SRL = { uGR: { value: null }, uGY: { value: null }, uGE: { value: null }, uWb: { value: new THREE.Matrix4() }, uKg: { value: new THREE.Matrix4() } };
export const KURE_U = SRL;
/** Yönden yüze: yüz numarası ile dokudaki yer. Kenarda iki yüz aynı noktayı okur */
export const YUZ_G = `
uniform sampler2DArray uGR,uGY,uGE; uniform mat4 uWb,uKg;
vec3 yuzUV(vec3 n){ vec3 a=abs(n); vec2 q; float f; if(a.x>=a.y&&a.x>=a.z){ f=n.x>0.?0.:1.; q=vec2(n.x>0.?-n.z:n.z,-n.y)/a.x; } else if(a.y>=a.z){ f=n.y>0.?2.:3.; q=vec2(n.x,n.y>0.?n.z:-n.z)/a.y; } else { f=n.z>0.?4.:5.; q=vec2(n.z>0.?n.x:-n.x,-n.y)/a.z; } return vec3(((atan(q)*1.273240+1.)*.5*511.+.5)/512.,f); }
/* Uzaktan deniz: pencerenin denizi ile kürenin denizi aynı hesaptan çıkar, aralarında çizgi kalmaz */
vec2 ikiY2(vec3 G){ vec3 a=abs(G), P=G*2831.; return a.x>a.y&&a.x>a.z?P.zy:a.y>a.z?P.xz:P.xy; }
float kodH(float a){ float b=a*255.; float d=1.-b/64., k=(b-64.)/191.; return b<64.?-60.*d*d:270.*k*k; }
`;
export const UZAK_DENIZ = `
vec3 uzakDeniz(float der,vec3 up,vec3 v,vec3 G){ vec2 dq=ikiY2(G); vec3 g=texture(uRenk,vec3(dq*.0031+uT*.002,21.)).rgb, g2=texture(uRenk,vec3(dq*.0007-uT*.0004,21.)).rgb; float gd=gunduz(vP), a=1.-exp(-der*.42), dr=1.-exp(-der*.16), nv=max(dot(up,v),.001), F=min(.02+.98*pow(1.-nv,5.),.50); vec3 su=mix(vec3(.040,.235,.225),vec3(.0045,.038,.075),dr); su=mix(su,su*mix(.55,1.30,g2.g),smoothstep(12.,26.,der)*.8); su*=.86+.28*g.r; float nl=max(dot(up,uL),0.); vec3 is=(uGunR*nl*.9+uGokR*.85)*gd; vec3 n=normalize(up+vec3(g.r-.5,0.,g.b-.5)*.09), r=reflect(-v,n); vec3 y=gokR(normalize(vec3(r.x,abs(r.y)+.02,r.z)))*gd; float nh=max(dot(n,normalize(uL+v)),0.); y+=uGunR*(pow(nh,90.)*.75+pow(nh,18.)*.10)*smoothstep(-.02,.1,dot(up,uL)); vec3 c=su*is*(1.-F)+y*F; c=mix(c,(uGunR*nl*.30+uGokR*.55)*.92*gd,smoothstep(1.1,.15,der)*.50); return c; }
`;
const V_ = `attribute vec4 iN,iS,iT; varying vec3 vP,vU,vL,vG; varying float vH,vI; ${YUZ_G}
void main(){ vec2 g=position.xy, uv=vec2(iS.w,iT.w)+g*iN.w, q=tan((uv*2.-1.)*.785398); vec3 n=normalize(iN.xyz+iS.xyz*q.x+iT.xyz*q.y); float f=iN.x>.5?0.:iN.x<-.5?1.:iN.y>.5?2.:iN.y<-.5?3.:iN.z>.5?4.:5.; vU=vec3((uv*${GN - 1}.+.5)/${GN}.,f); float h=kodH(textureLod(uGY,vU,0.).a); vH=h; vG=n;
  vL=(uWb*vec4(n,0.)).xyz; float w=1.-vL.y, k=1.+w*(.33333+w*(.13333+w*(.05714+w*.0254))); vec2 p=vL.xz*k*${GR}.; vI=vL.y>.25?max(abs(p.x),abs(p.y)):9e3;
  vec3 D=(uKg*vec4(n,0.)).xyz-vec3(0.,1.,0.); float y=max(h,-4.); y*=y>0.?uAb:1.; y-=position.z*(26.+uZ*.02); if(vI<2030.) y-=min(24.,(2030.-vI)*.12+1.5); if(uEg<.5&&D.y<-.52) D=vec3(0.,-9.,0.);
  vP=egD(D,y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const F_ = `varying vec3 vP,vU,vL,vG; varying float vH,vI; ${YUZ_G}
void main(){ if(vI<2030.) { vec3 L=normalize(vL); float w=1.-L.y, k=1.+w*(.33333+w*(.13333+w*(.05714+w*.0254))); vec2 p=abs(L.xz*k*${GR}.); if(max(p.x,p.y)<2030.) discard; }
  vec3 G=normalize(vG), up=(uKg*vec4(G,0.)).xyz, v=normalize(uKam-vP), P=G*${GR}.; vec4 kY=texture(uGY,vU); vec3 al=texture(uGR,vU).rgb; al*=al; float h=kodH(kY.a), e=smoothstep(.12,.6,texture(uGE,vec3(vU.xy,vU.z)).r);
  vec3 a3=abs(G); vec2 dq=a3.x>a3.y&&a3.x>a3.z?P.zy:a3.y>a3.z?P.xz:P.xy; vec3 g=texture(uRenk,vec3(dq*.0127,21.)).rgb, g2=texture(uRenk,vec3(dq*.0019,21.)).rgb; float uzk=smoothstep(180.,620.,uZ);
  vec3 c; if(h<-3.) discard; { al=mix(al,vec3(.30,.27,.19),smoothstep(.3,-.2,h)); al*=1.-.5*smoothstep(0.,-3.,h); vec3 n=normalize((uKg*vec4(kY.rgb*2.-1.,0.)).xyz); al*=(.72+.56*mix(g.g,g.b,.4))*(.80+.40*g2.r); c=isik(al,n,vP,1.,.94); }
  vec3 si=uSis*(.86+.22*g.r)*gunduz(vP); float zr=smoothstep(8.,52.,h)*.80; if(h>0.) c=mix(mix(si,c,max(max(e,zr),.86*smoothstep(700.,1900.,uZ))),c,e); c=pus(c,vP); gl_FragColor=vec4(ton(c),1.); }`;
/** Uzaktan renk: altı yüz yan yana duran resimden katmanlı dokuya */
export async function kureRenk(b) { const im = await createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(new Blob([b]))), c = document.createElement('canvas'); c.width = c.height = GN; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(6 * GN * GN * 4); for (let f = 0; f < 6; f++) { x.drawImage(im, f * GN, 0, GN, GN, 0, 0, GN, GN); d.set(x.getImageData(0, 0, GN, GN).data, f * GN * GN * 4); await new Promise(r => setTimeout(r)); } im.close?.(); return d; }
const KY = new THREE.Frustum(), KS = new THREE.Sphere();
export class Kure {
  constructor(sahne, d) {
    const dz = (a, n, f, m) => { const T = new THREE.DataArrayTexture(a, n, n, 6); T.format = f; T.type = THREE.UnsignedByteType; T.magFilter = THREE.LinearFilter; T.minFilter = m ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; T.generateMipmaps = !!m; T.unpackAlignment = 1; T.anisotropy = m ? 4 : 1; T.needsUpdate = true; return T; };
    this.kod = new Uint8Array(6 * GN * GN); for (let i = 0; i < this.kod.length; i++) this.kod[i] = d.GY[i * 4 + 3]; this.E = new Uint8Array(6 * KN * KN); SRL.uGR.value = dz(d.GR, GN, THREE.RGBAFormat, 1); SRL.uGY.value = dz(d.GY, GN, THREE.RGBAFormat, 1); SRL.uGE.value = this.eD = dz(this.E, KN, THREE.RedFormat, 0);
    const { FN, FS, FT } = YUZ_EKSEN; this.P = []; for (let f = 0; f < 6; f++) for (let j = 0; j < PAR; j++) for (let i = 0; i < PAR; i++) { let y = -60; for (let b = 0; b < GN / PAR; b += 3) for (let a = 0; a < GN / PAR; a += 3) y = Math.max(y, kodAc(this.kod[(f * GN + j * GN / PAR + b) * GN + i * GN / PAR + a])); this.P.push({ n: yon(f, (i + .5) / PAR, (j + .5) / PAR), y: Math.max(0, y), a: [...FN[f], 1 / PAR], b: [...FS[f], i / PAR], c: [...FT[f], j / PAR] }); }
    const m = mal(V_, F_, SRL, {}); this.K = [32, 16, 8].map(n => { // etekli kare ağ
      const p = [], ix = [], M = n + 3; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const a = Math.min(n, Math.max(0, i - 1)), b = Math.min(n, Math.max(0, j - 1)); p.push(a / n, b / n, a !== i - 1 || b !== j - 1 ? 1 : 0); } for (let j = 0; j < M - 1; j++) for (let i = 0; i < M - 1; i++) { const k = j * M + i; ix.push(k, k + M, k + 1, k + 1, k + M, k + M + 1); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const A = ['iN', 'iS', 'iT'].map(q => { const t = new THREE.InstancedBufferAttribute(new Float32Array(384 * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(q, t); return t; }); g.instanceCount = 0; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; sahne.add(o); return { g, A, o, n: 0 }; }); this.goster = true;
  }
  /** Kürenin renk resmi (6 x 512 x 512 x 4): düz haritayı çizerken okunur */
  renk() { return SRL.uGR.value.image.data; }
  /** Bir yönün altındaki yaklaşık yükseklik */
  yuk(n) { const q = yuzBul(n[0], n[1], n[2]), i = Math.min(GN - 1, q.u * GN | 0), j = Math.min(GN - 1, q.v * GN | 0); return kodAc(this.kod[(q.f * GN + j) * GN + i]); }
  /** Bakış: K3 odak ekseninin gezegen düzenindeki satırları. kam: göz yeri (göz düzeni) */
  adim(z, kam, mat) {
    const P = KR.P, K = KR.K, e = SRL.uKg.value.elements, w = SRL.uWb.value.elements, S = [P.X, P.A, P.Z]; for (let c = 0; c < 3; c++) { for (let r = 0; r < 3; r++) { e[c * 4 + r] = K[r * 3] * S[0][c] + K[r * 3 + 1] * S[1][c] + K[r * 3 + 2] * S[2][c]; w[c * 4 + r] = S[r][c]; } e[c * 4 + 3] = w[c * 4 + 3] = 0; } e[12] = e[13] = e[14] = w[12] = w[13] = w[14] = 0; e[15] = w[15] = 1;
    for (const k of this.K) k.n = 0; const yk = YC.R > GR + .5, R = YC.R, kx = kam.x, ky = kam.y + R, kz = kam.z, kd = Math.hypot(kx, ky, kz), ux = kx / kd, uy = ky / kd, uz = kz / kd, uf = Math.acos(Math.min(1, R / kd)), yar = .26; // ufuk açısı
    // görünmeyen parça çizilmez: pencerenin içinde kalan, kameranın arkasında kalan
    const kd_ = mat && KY.setFromProjectionMatrix(mat), IC = 2030 - 410;
    for (const p of this.P) { const n = p.n, wy = w[1] * n[0] + w[5] * n[1] + w[9] * n[2]; if (wy > .6) { const wx = w[0] * n[0] + w[4] * n[1] + w[8] * n[2], wz = w[2] * n[0] + w[6] * n[1] + w[10] * n[2], g = Math.acos(Math.min(1, wy)), s = g > 1e-6 ? g / Math.sin(g) * GR : GR; if (Math.max(Math.abs(wx), Math.abs(wz)) * s < IC) continue; } const x = e[0] * n[0] + e[4] * n[1] + e[8] * n[2], y = e[1] * n[0] + e[5] * n[1] + e[9] * n[2], c = e[2] * n[0] + e[6] * n[1] + e[10] * n[2]; let b; if (yk) { const a = Math.acos(Math.min(1, Math.max(-1, y))); if (a > 1.12 + yar) continue; b = Math.max(0, a - yar) * GR / R; if (b > uf + Math.acos(R / (R + p.y * 1.6 + 1)) + .02) continue; b = Math.max(0, a - yar) * GR; } else { const a = Math.acos(Math.min(1, Math.max(-1, x * ux + y * uy + c * uz))); if (a > uf + Math.acos(R / (R + p.y * 1.6 + 1)) + yar) continue; b = Math.max(0, a - yar) * GR; }
      if (kd_) { const a = Math.acos(Math.min(1, Math.max(-1, y))), t = yk ? a * GR / R : a, s = a > 1e-6 ? Math.sin(t) / Math.sin(a) * R : R; KS.center.set(x * s, Math.cos(t) * R - R, c * s); KS.radius = 430 + p.y; if (!kd_.intersectsSphere(KS)) continue; }
      const u = Math.hypot(b, z * .8), k = this.K[u < 1500 ? 0 : u < 3600 ? 1 : 2], i = k.n++ * 4; k.A[0].array.set(p.a, i); k.A[1].array.set(p.b, i); k.A[2].array.set(p.c, i); }
    for (const k of this.K) { k.g.instanceCount = k.n; k.o.visible = this.goster && k.n > 0; if (k.n) for (const a of k.A) { a.clearUpdateRanges(); a.addUpdateRange(0, k.n * 4); a.needsUpdate = true; } }
  }
  /** Keşif: yönün çevresinde r metre açılır. Dönen: yeni açılan var mı */
  ac(n, r, v = 255) { const d = Math.PI / 2 * GR / KN, m = Math.ceil(r / d) + 1; let y = false; const e = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], X = [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]], l = Math.hypot(...X); for (let i = 0; i < 3; i++) X[i] /= l; const Z = [X[1] * n[2] - X[2] * n[1], X[2] * n[0] - X[0] * n[2], X[0] * n[1] - X[1] * n[0]]; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const a = i * d * .7 / GR, b = j * d * .7 / GR; if (Math.hypot(i, j) * d * .7 > r) continue; const q = yuzBul(n[0] + X[0] * a + Z[0] * b, n[1] + X[1] * a + Z[1] * b, n[2] + X[2] * a + Z[2] * b), k = (q.f * KN + Math.min(KN - 1, q.v * KN | 0)) * KN + Math.min(KN - 1, q.u * KN | 0); if (this.E[k] < v) { this.E[k] = v; y = true; } } if (y) this.eD.needsUpdate = true; return y; }
  acikMi(n) { const q = yuzBul(n[0], n[1], n[2]); return this.E[(q.f * KN + Math.min(KN - 1, q.v * KN | 0)) * KN + Math.min(KN - 1, q.u * KN | 0)] / 255; }
}
