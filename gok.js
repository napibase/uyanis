// Gök: hesaplanmış hava renkleri (gok.wasm), güneşin ve ayın ışığı, kabarık bulutlar. Bütün ışık renkleri tek kaynaktan, güneşin yüksekliğinden çıkar.
import { THREE, U, mal, ikili, indir } from './temel.js?v=f6205b47';
const kar = (a, b, t) => a + (b - a) * t, kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
let n = 0, W = 16, H = 32, B = 17, T = null, L = null, son = [99, 99, 99, 0], bulT = null; const S = new Float32Array(16 * 32 * 3), px = new Uint16Array(16 * 32 * 4), yarim = THREE.DataUtils.toHalfFloat;
/** Göğün tablosu ve bulut resmi. Tablo: 24 güneş yüksekliği, her birinde 16 (güneşe açı) x 32 (yükseklik) renk ve 17 ışık sayısı */
export async function gokYukle() {
  const [b, im] = await Promise.all([ikili('./gok.wasm'), indir('./bulut.webp').then(v => { const q = new Blob([v], { type: 'image/webp' }); return createImageBitmap(q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(q)); })]); const h = new Uint32Array(b, 0, 4); [n, H, W, B] = h; T = new Float32Array(b, 16, n * B); const Y = new Uint16Array(b, 16 + n * B * 4, n * H * W * 4), a = THREE.DataUtils.fromHalfFloat; L = new Float32Array(n * H * W * 3); for (let i = 0, j = 0; i < Y.length; i += 4) { L[j++] = a(Y[i]); L[j++] = a(Y[i + 1]); L[j++] = a(Y[i + 2]); }
  const t = new THREE.DataTexture(px, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uGokT.value = t;
  bulT = new THREE.Texture(im); bulT.flipY = false; bulT.premultiplyAlpha = false; bulT.wrapS = THREE.RepeatWrapping; bulT.magFilter = bulT.minFilter = THREE.LinearFilter; bulT.generateMipmaps = false; bulT.needsUpdate = true; U.uBulT.value = bulT;
}
// gece: ay ışığı ve yıldızlı gök. [ay, gök, yer, ufuk, üst]
/** Kül: göğü ve ışığı boğar. v: 0-1 */
let kulV = 0; const KULR = [1.09, .99, .88]; export const gokKul = v => { kulV = v; };
const GECE = [[.34, .43, .92], [.14, .22, .64], [.035, .05, .11], [.021, .043, .122], [.0024, .0060, .024]], AY_EN = 2.0, POZ = 1.12, GT = [1.05, .97, .84], KT_ = [.90, .92, .92], YT = [1.30, 1.10, .88]; // POZ: pozlama, renk düzeninin orta grisine göre
/** Saat (0-24) ve bulutluluk -> ışığın yönü, bütün renkler, göğün dokusu. Dönen: güneşin yüksekliği (sinüs) */
/** yer: { c, s: enlemin payı (köyde 1), ex, ez: doğunun göz düzenindeki yönü } */
export function gunIsigi(saat, bulut = 0, yer = null) {
  const a = (saat - 6) / 12 * Math.PI, y = Math.sin(a) * .92 * (yer ? yer.c : 1), x = Math.cos(a), z = (.42 + .1 * Math.abs(x)) * (yer ? yer.s : 1), G = U.uGs.value.set(x, y, z).normalize(), e = Math.asin(G.y) * 57.29578, D = U.uL.value; // doğudan doğar, güneyden dolaşır, batıdan batar
  const ay = yum(-3.2, -8, e), gun = yum(-1.1, .6, e); if (e > -1.7) D.set(x, Math.max(y, .018), z).normalize(); else { const b = (((saat + 24) % 24) - (saat < 6 ? -6 : 18)) / 12 * Math.PI; D.set(Math.cos(b) * .8, Math.max(.16, Math.sin(b) * .75), .55 * (yer ? Math.sign(yer.s) || 1 : 1)).normalize(); }
  if (yer) for (const v of [G, D]) { const p = v.x, q = v.z; v.x = p * yer.ex - q * yer.ez; v.z = p * yer.ez + q * yer.ex; } // doğu ile güney göz düzenine döner
  let i = 0; while (i < n - 2 && e > T[(i + 1) * B]) i++; const p = i * B, q = p + B, t = kis((e - T[p]) / (T[q] - T[p]), 0, 1), v = k => kar(T[p + k], T[q + k], t), kap = yum(.25, 1, bulut), acik = 1 - .80 * kap, koy = (u, k, f) => u.value.set(f(v(k), 0), f(v(k + 1), 1), f(v(k + 2), 2));
  koy(U.uGunR, 1, (c, k) => c * GT[k] * gun * acik + GECE[0][k] * AY_EN * ay * (1 - bulut * .72)); const o = (v(4) + v(5) + v(6)) / 3, gs = (v(1) + v(2) + v(3)) / 3 * Math.max(0, G.y) * gun; koy(U.uGokR, 4, (c, k) => KT_[k] * kar(c, o * 1.05, kap * .85) * (1 + kap * .25) + gs * kap * .20 + GECE[1][k] * ay); { const mv = yum(1.5, -2.6, e) * yum(-9, -5.4, e) * .8; if (mv > 0) U.uGokR.value.set(kar(U.uGokR.value.x, .29, mv), kar(U.uGokR.value.y, .385, mv), kar(U.uGokR.value.z, .66, mv)); } /* mavi saat: güneş batınca yer kararmadan önce göğün mavisiyle aydınlanır */ koy(U.uYerR, 7, (c, k) => YT[k] * c * (1 - .55 * kap) + GECE[2][k] * ay); koy(U.uHale, 10, c => c * acik * gun); koy(U.uBulR, 13, (c, k) => c * (1 - .6 * kap) + GECE[0][k] * .55 * ay); U.uPoz.value = kar(v(16), .87, ay) * POZ;
  const m = (e < -4 ? .12 : .06) * (e > 25 ? 3 : 1); if (Math.abs(e - son[0]) > m || Math.abs(bulut - son[1]) > .015 || Math.abs(kulV - son[3]) > .012 || son[2] !== (e > son[0]) && Math.abs(e - son[0]) > m * .5) { // göğün dokusu yalnız güneş yer değiştirdikçe yenilenir
    son = [e, bulut, e > son[0], kulV]; const g = i * W * H * 3, N = W * H * 3; for (let k = 0; k < N; k++) S[k] = kar(L[g + k], L[g + N + k], t); let gr = 0; for (let j = 4; j < 28; j++) for (let k = 0; k < W; k++) { const c = (j * W + k) * 3; gr += S[c] * .3 + S[c + 1] * .5 + S[c + 2] * .2; } gr /= 24 * W;
    for (let j = 0; j < H; j++) { const h = (j + .5) / H, gy = Math.pow(1 - h, 1.6); for (let k = 0; k < W; k++) { const c = j * W + k, d = c * 3, l = (S[d] + S[d + 1] + S[d + 2]) / 3; for (let r = 0; r < 3; r++) { const nk = kar(GECE[4][r], GECE[3][r], gy) * ay, kp = kar(l, gr, .65) * [.93, 1, 1.10][r] * .92; S[d + r] = kar(S[d + r], kp, kap * .92) + nk; } if (kulV > 0) { const m = (S[d] * .3 + S[d + 1] * .5 + S[d + 2] * .2) * .40 + gr * .22; for (let r = 0; r < 3; r++) S[d + r] = kar(S[d + r], m * KULR[r] * (.72 + .5 * gy), kulV * .94); } for (let r = 0; r < 3; r++) px[c * 4 + r] = yarim(S[d + r]); px[c * 4 + 3] = 15360; } }
    U.uGokT.value.needsUpdate = true; const ort = (u, j) => { let r = 0, g = 0, b = 0; for (let k = 0; k < W; k++) { const c = (j * W + k) * 3; r += S[c]; g += S[c + 1]; b += S[c + 2]; } u.value.set(r / W, g / W, b / W); }; ort(U.uUfuk, 5); ort(U.uUst, 27);
  }
  if (kulV > 0) { const k = kulV, G = U.uGunR.value, Q = U.uGokR.value, l = (Q.x + Q.y + Q.z) / 3; G.x *= 1 - .60 * k; G.y *= 1 - .655 * k; G.z *= 1 - .72 * k; Q.set(kar(Q.x, l * .80 * KULR[0], k), kar(Q.y, l * .80 * KULR[1], k), kar(Q.z, l * .80 * KULR[2], k)); U.uHale.value.multiplyScalar(1 - .85 * k); U.uBulR.value.multiplyScalar(1 - .75 * k); }
  const u = U.uUfuk.value, g = U.uGunR.value; U.uSis.value.set(u.x * .9 + .015 * g.x, u.y * .9 + .016 * g.y, u.z * .92 + .017 * g.z); { const kz = yum(9, 1, e) * yum(-8, -2, e) * .38, Q = U.uGokR.value; if (kz > 0) U.uSis.value.lerp(Q, kz); } /* alacakaranlıkta sis bütün yeri turuncuya boyamasın */ U.uN.value = kis((.10 - y) / .22, 0, 1); return y;
}
/** Gök perdesi: hesaplanmış renk, güneş ya da ay, yıldızlar, kabarık bulutlar ve ince tüy bulutlar */
export function gokKur() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const o = new THREE.Mesh(g, mal(`varying vec3 vD; uniform mat4 uIV; void main(){ vec4 a=uIV*vec4(position.xy,1.,1.); vD=a.xyz/a.w-uKam; gl_Position=vec4(position.xy,1.,1.); }`, `
varying vec3 vD; uniform sampler2D uBulT; uniform mediump vec3 uBulR; float yildiz(vec3 d){ vec3 a=abs(d); vec2 p=a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z; p*=34.; vec2 id=floor(p); float r=fract(sin(dot(id,vec2(41.3,289.1))+a.x*0.)*43758.5); vec2 q=fract(p)-.5-vec2(fract(r*13.)-.5,fract(r*29.)-.5)*.7; return (1.-smoothstep(.0,.075,length(q)*(1.+r)))*step(.60,r)*(.55+.45*sin(uT*1.3+r*60.)); }
void main(){ vec3 d=normalize(vD); vec3 M=vec3(0.,-uR,0.)-uKam; float b=dot(M,d), en=sqrt(max(dot(M,M)-b*b,0.)); // ışının gezegen merkezine en yakın geçişi
  float y=d.y; vec3 c=gokR(d); float sd=max(dot(d,uGs),0.), s2=sd*sd, s8=s2*s2*s2*s2, s32=s8*s8*s8*s8; c+=uHale*(s8*s2*.16+s32*.20+s32*s32*s32*s32*.45);
  float gz=smoothstep(.62,.30,uN), ld=max(dot(d,uL),0.), yl=0.; vec3 dk=vec3(0.); if(uL.y>.0){ dk=uGunR*(smoothstep(.99962,.99985,ld)*16.*gz+(smoothstep(.99930,.99950,ld)*6.+pow(ld,900.)*.10)*(1.-gz))*smoothstep(-.012,.004,y); }
  if(uN>0.||uUzay>0.){ yl=yildiz(d); c+=vec3(.9,.92,1.)*yl*smoothstep(.45,1.,uN)*smoothstep(0.,.25,y)*.9; }
  if(y>.004&&uUzay<.98){ float v=(-.28+sqrt(.0784+2.88*max((y-.008)/.992,0.)))/1.44, u=atan(d.z,d.x)*.159155+uT*.00016, cv=.30+.62*uHava.x; vec2 q=d.xz/(y+.10);
    float g1=texture(uRenk,vec3(q*.62+uT*.0011,21.)).g, g2=texture(uRenk,vec3(q*1.9-uT*.0009,21.)).b; vec2 uv=vec2(u+(g1-.5)*.0010,clamp(1.-v,.002,.998)*.5); // yarım: üstte doğu, batı, üst ve örtücülük, altta güney, kuzey, alt ve doğum
    vec4 A=textureLod(uBulT,uv,0.), Bz=textureLod(uBulT,uv+vec2(0.,.5),0.); float al=A.a*smoothstep(Bz.a-.10,Bz.a+.10,cv); al=clamp(al+(g2-.5)*1.1*al*(1.-al),0.,1.)*smoothstep(.004,.05,y);
    // ince tüy bulut: yüksekte, akşam ışığını en son o bırakır
    float ci=texture(uRenk,vec3(vec2(q.x*.055+q.y*.02,q.y*.22)+uT*.0004,21.)).r*.6+texture(uRenk,vec3(vec2(q.x*.16,q.y*.55)-uT*.0006,21.)).g*.4; ci=smoothstep(.50-uHava.x*.16,.86-uHava.x*.1,ci)*(.42+.3*uHava.x)*smoothstep(.02,.22,y); c=mix(c,uBulR*(.115+.10*s8)+uGokR*.52,ci);
    if(al>.003){ float cr=cos(uT*.001005),sr=sin(uT*.001005); vec2 lx=vec2(cr*uL.x-sr*uL.z,cr*uL.z+sr*uL.x); vec3 w=vec3(lx.x,uL.y,lx.y); w*=w; vec3 l1=A.rgb*A.rgb, l2=Bz.rgb*Bz.rgb; float is=(lx.x>0.?l1.r:l1.g)*w.x+l1.b*w.y+(lx.y>0.?l2.r:l2.g)*w.z; is=is*is*.55+is*.62;
      vec3 bc=uBulR*is*(.40+1.05*s8*s2*(1.-al*.75))+uGokR*(.62*l1.b+.34*l2.b+.10)+uYerR*l2.b*.14; bc=mix(c,bc,exp(-.0085/max(y,.004))); al*=(1.-.45*uHava.x*uHava.x)*(1.-smoothstep(.62,.95,uHava.x)); c=mix(c,bc,al); dk*=1.-al; } dk*=1.-ci*.6;
    if(uHava.x>.62){ float kr=smoothstep(.62,1.,uHava.x); vec2 q1=d.xz/(y+.22); float b1=textureLod(uRenk,vec3(q1*.030+uT*.0005,21.),3.2).r, b2=textureLod(uRenk,vec3(q1.yx*.085+.3+uT*.0009,21.),2.4).g, b3=textureLod(uRenk,vec3(q1*.24+uT*.0016,21.),1.6).b, b4=textureLod(uRenk,vec3(q1.yx*.66-uT*.0022,21.),1.).r, o=b1*.40+b2*.30+b3*.19+b4*.11; /* kat kat: büyük kabarmadan ince saçağa */
      vec3 ort=mix(c,uGokR*vec3(.60,.61,.63),.62); ort*=mix(.60,1.26,smoothstep(.36,.64,o)); ort*=1.-.16*smoothstep(.50,.36,b3)*smoothstep(.0,.35,y); c=mix(c,ort,kr*smoothstep(.015,.17,y)); dk*=1.-kr; } }
  c+=dk; if(y<.0){ c=mix(c,uUfuk,min(1.,-y*14.)); }
  if(uUzay>0.){ vec3 s=vec3(.0025,.004,.010)+vec3(.85,.9,1.)*yl*.75; float a=en-uR, k=exp(-max(a,0.)/(uR*.026)), gn=smoothstep(-.35,.5,dot(normalize(uKam+d*max(b,0.)-vec3(0.,-uR,0.)),uL)); s+=mix(uUst,vec3(.45,.68,1.),.45)*k*(.12+1.05*gn)*step(0.,b); s+=uGunR*smoothstep(.9994,.9998,ld)*6.; c=mix(c,s,uUzay); }
  gl_FragColor=vec4(ton(c)+(esik()-.5)*.0022,0.); }`, { uIV: { value: new THREE.Matrix4() } }, { depthWrite: false }));
  o.frustumCulled = false; o.renderOrder = 10; return o;
}
