// Son geçiş: ışık taşması, sabah ve akşam ışık demetleri, hafif keskinlik ve renk düzeni. Sahne önce dokuya çizilir; zayıf cihazda bu geçiş hiç kullanılmaz, kare doğrudan ekrana iner.
import { THREE, U, topla } from './temel.js?v=cb87f697';
const V = `varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(uv*2.-1.,0.,1.); }`;
// dörtte bire küçült: rgb parlak yerler, a gök perdesi (cisimler a=1 yazar, gök 0)
const PAR = `varying vec2 vU; uniform sampler2D uG; uniform vec4 uP; void main(){ vec2 q=uP.z>0.?vU:vec2(vU.x,1.-vU.y), p=uP.xy; vec4 s=vec4(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*p; vec4 t=texture2D(uG,q+o); float l=max(t.r,max(t.g,t.b)); s+=vec4(t.rgb*smoothstep(.80,1.,l)*(l*l),(1.-t.a)*(.25+.75*smoothstep(.35,1.,l))); } gl_FragColor=s*.25; }`;
const BLUR = `varying vec2 vU; uniform sampler2D uG; uniform vec4 uP; void main(){ vec2 p=uP.xy; vec4 s=texture2D(uG,vU)*4.; s+=texture2D(uG,vU+p); s+=texture2D(uG,vU-p); s+=texture2D(uG,vU+vec2(p.x,-p.y)); s+=texture2D(uG,vU+vec2(-p.x,p.y)); gl_FragColor=s*.125; }`;
const YUK = `varying vec2 vU; uniform sampler2D uG,uH; uniform vec4 uP; void main(){ vec2 p=uP.xy; vec4 s=texture2D(uG,vU+vec2(p.x*2.,0.))+texture2D(uG,vU-vec2(p.x*2.,0.))+texture2D(uG,vU+vec2(0.,p.y*2.))+texture2D(uG,vU-vec2(0.,p.y*2.)); s+=2.*(texture2D(uG,vU+p)+texture2D(uG,vU-p)+texture2D(uG,vU+vec2(p.x,-p.y))+texture2D(uG,vU+vec2(-p.x,p.y))); gl_FragColor=mix(texture2D(uH,vU),s*.0833333,uP.z); }`;
// güneşe doğru yürü: aradan görünen gök ışık bırakır
const DEM = `varying vec2 vU; uniform sampler2D uG; uniform vec4 uP; void main(){ vec2 d=(uP.xy-vU)*uP.z; float s=0., w=1., t=0., j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); for(int i=0;i<10;i++){ vec2 q=vU+d*((float(i)+j)*.1); float a=q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.?1.:0.; s+=(uP.w>0.?texture2D(uG,q).a:texture2D(uG,q).r)*a*w; t+=w; w*=.93; } s/=t; gl_FragColor=vec4(s,s,s,1.); }`;
const SON_ = `varying vec2 vU; uniform sampler2D uG,uH,uD; uniform vec4 uP,uS; uniform vec3 uR_; void main(){ vec2 q=uP.z>0.?vU:vec2(vU.x,1.-vU.y); vec3 c=texture2D(uG,q).rgb;
  if(uS.w>0.){ vec2 p=uP.xy; vec3 a=texture2D(uG,q+vec2(p.x,0.)).rgb, b=texture2D(uG,q-vec2(p.x,0.)).rgb, d=texture2D(uG,q+vec2(0.,p.y)).rgb, e=texture2D(uG,q-vec2(0.,p.y)).rgb, en=max(c,max(max(a,b),max(d,e))), az=min(c,min(min(a,b),min(d,e))); vec3 k=sqrt(clamp(min(az,1.-en)/max(en,.02),0.,1.))*uS.w; c=clamp((c-(a+b+d+e)*k)/(1.-4.*k),0.,1.); } // komşusundan çok ayrılan yerde kısılan keskinlik: hale yapmaz
  vec3 h=texture2D(uH,vU).rgb; c=1.-(1.-c)*(1.-min(h*uS.x,vec3(1.))); if(uS.y>0.){ float d=texture2D(uD,vU).r; c+=uR_*(d*uS.y)*(1.-c*.55); }
  float l=dot(c,vec3(.25,.60,.15)); c=mix(vec3(l),c,1.05); vec2 v=vU-.5; c*=1.-dot(v,v)*uS.z; c=mix(c,c*c*(3.-2.*c),.10); gl_FragColor=vec4(c+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.004,1.); }`;
export class Son {
  constructor(R) {
    this.R = R; this.k = new THREE.Camera(); this.s = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const m = (f, ek = {}) => topla(new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: { uG: { value: null }, uP: { value: new THREE.Vector4() }, ...ek }, depthTest: false, depthWrite: false })), h = { uH: { value: null } };
    this.M = { par: m(PAR), bl: m(BLUR), yuk: m(YUK, { ...h }), dem: m(DEM), son: m(SON_, { ...h, uD: { value: null }, uS: { value: new THREE.Vector4() }, uR_: { value: new THREE.Vector3(1, .85, .6) } }) }; this.o = new THREE.Mesh(g, this.M.par); this.o.frustumCulled = false; this.s.add(this.o); this.w = this.h = 0; this.gl = !R.gpu;
  }
  boy(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.sil(); const rt = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, ...o });
    if (this.gl) this.ana = rt(w, h, { depthBuffer: true, samples: 4 }); this.q = [rt(w >> 2, h >> 2), rt(w >> 3, h >> 3), rt(w >> 4, h >> 4), rt(w >> 5, h >> 5)]; this.y = [rt(w >> 2, h >> 2), rt(w >> 3, h >> 3), rt(w >> 4, h >> 4)]; this.d = [rt(w >> 2, h >> 2), rt(w >> 2, h >> 2)];
  }
  sil() { for (const t of [this.ana, ...(this.q || []), ...(this.y || []), ...(this.d || [])]) t?.dispose(); this.ana = this.q = this.y = this.d = null; }
  gec(m, G, hedef, p, H) { const R = this.R; this.o.material = m; m.uniforms.uG.value = G; m.uniforms.uP.value.set(...p); if (H) m.uniforms.uH.value = H; R.setRenderTarget(hedef); R.render(this.s, this.k); }
  /** a: { kam, demet: ışık demetinin gücü, parla: ışık taşması, keskin, renk } */
  ciz(sahne, kam, a) {
    const R = this.R, M = this.M, c = R.domElement; this.boy(c.width, c.height); const w = this.w, h = this.h, gpu = !this.gl;
    if (gpu) { R.araya(true); R.setRenderTarget(null); R.clear(); R.render(sahne, kam); R.araya(false); } else { R.setRenderTarget(this.ana); R.clear(); R.render(sahne, kam); const g = R.getContext(); void g; } const G = gpu ? R.araT : this.ana.texture, yon = gpu ? -1 : 1, q = this.q, y = this.y;
    this.gec(M.par, G, q[0], [1 / w, 1 / h, yon, yon]); for (let i = 1; i < 4; i++) this.gec(M.bl, q[i - 1].texture, q[i], [.5 / q[i].width, .5 / q[i].height, 0, 0]); let u = q[3]; for (let i = 2; i >= 0; i--) { this.gec(M.yuk, u.texture, y[i], [.5 / u.width, .5 / u.height, .62, 0], q[i].texture); u = y[i]; }
    let dm = 0; if (a.demet > .004) { const s = this._v ??= new THREE.Vector4(), L = U.uGs.value; s.set(L.x, L.y, L.z, 0).applyMatrix4(kam.matrixWorldInverse); if (s.z < -.05) { s.applyMatrix4(kam.projectionMatrix); const x = s.x / s.w * .5 + .5, z = s.y / s.w * .5 + .5, dis = Math.max(0, Math.abs(x - .5) - .5, Math.abs(z - .5) - .5); dm = a.demet * Math.max(0, 1 - dis / .55); if (dm > .004) { this.gec(M.dem, q[0].texture, this.d[0], [x, z, .55, 1]); this.gec(M.dem, this.d[0].texture, this.d[1], [x, z, .20, -1]); } } }
    const S = M.son.uniforms; S.uS.value.set(a.parla, dm, .16, a.keskin); S.uR_.value.copy(a.renk); S.uD.value = this.d[1].texture; if (!gpu) R.setRenderTarget(null); this.gec(M.son, G, null, [1 / w, 1 / h, yon, 0], y[0].texture);
  }
  /** Gölgelendiriciler yüklenirken derlenir */
  isit() { this.boy(this.w || 64, this.h || 64); const R = this.R; for (const k of ['par', 'bl', 'yuk', 'dem']) { this.o.material = this.M[k]; R.setRenderTarget(this.q[1]); R.compile(this.s, this.k); } this.o.material = this.M.son; R.setRenderTarget(null); R.compile(this.s, this.k); }
}
