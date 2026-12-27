// Procedural textures and the shaders that give Dhaka its look.
import * as THREE from 'three';
import { canvasTex, rng } from './core.js';
import { COLORS as C0 } from './config.js';

// tileable value noise in four octave channels
function noiseTex() { const N = 256, d = new Uint8Array(N * N * 4), r = rng(11); for (let ch = 0; ch < 4; ch++) { const out = new Float32Array(N * N); let amp = 1, tot = 0; for (let g = [8, 16, 32, 64][ch]; g <= 128; g *= 2) { const v = Float32Array.from({ length: g * g }, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N * g, fy = y / N * g, i = fx | 0, j = fy | 0, u = fx - i, w = fy - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), i1 = (i + 1) % g, j1 = (j + 1) % g; out[y * N + x] += amp * ((v[j * g + i] * (1 - a) + v[j * g + i1] * a) * (1 - b) + (v[j1 * g + i] * (1 - a) + v[j1 * g + i1] * a) * b); } tot += amp; amp *= .55; } for (let i = 0; i < N * N; i++) d[i * 4 + ch] = out[i] / tot * 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t; }
export const U = { noise: { value: noiseTex() }, night: { value: 0 }, time: { value: 0 }, dens: { value: null }, densBox: { value: new THREE.Vector4(0, 0, 1, 1) } };

// Ground layers share one plane. The top layer is drawn first and each lower one is pushed back in depth,
// so every pixel is shaded once and layers cannot flicker.
// All flat ground lies at the same height, so depth cannot tell the layers apart (they would blink). They are painted in a fixed order instead,
// after everything solid: ground first (20), then grass (19) ... road (13), rails (10). They test depth but never write it.
export const paint = order => order > 20 ? order : 30 - order;
function layer(m, order, frag) { m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 40; m.userData.order = paint(order); m.onBeforeCompile = s => { s.uniforms.uN = U.noise; s.uniforms.uT = U.time; s.uniforms.uD = U.dens; s.uniforms.uDB = U.densBox; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D uN,uD;uniform vec4 uDB;uniform float uT;').replace('#include <color_fragment>', '#include <color_fragment>\n' + frag); }; m.customProgramCacheKey = () => frag; return m; }
const L = (color, order, frag) => layer(new THREE.MeshLambertMaterial({ color }), order, frag);
export const ASPHALT = `vec2 q=vW.xz;float a=texture2D(uN,q*.9).a;vec4 nb=texture2D(uN,q*.021),nd=texture2D(uN,q*.05);float b=nb.r,c=texture2D(uN,q*.13).g,d=nd.b;float cr=smoothstep(.012,.0,abs(nd.g-.5))*smoothstep(.45,.6,b);diffuseColor.rgb*=.72+.4*a+.35*(b-.5)+.25*(c-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.28,.22),smoothstep(.6,.85,d)*.35);diffuseColor.rgb*=1.-.45*cr;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6,smoothstep(.66,.68,nb.g)*.35);`;
export const mats = {
  ground: L(C0.ground, 20, `vec2 q=vW.xz;float a=texture2D(uN,q*.35).a,b=texture2D(uN,q*.011).r,c=texture2D(uN,q*.07).g;diffuseColor.rgb*=.62+.45*a+.4*(b-.5)+.4*(c-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.19,.07)*(.6+a),smoothstep(.62,.70,texture2D(uN,q*.033).b)*.6);
    float dn=texture2D(uD,(q-uDB.xy)/uDB.zw).r;vec2 w=q+(texture2D(uN,q*.0021).rg-.5)*90.;vec2 pc=vec2(w.x/46.,w.y/31.);pc.x+=.5*mod(floor(pc.y),2.);vec2 id=floor(pc),pf=abs(fract(pc)-.5);float hs=fract(sin(dot(id,vec2(12.99,78.23)))*4375.5),hv=fract(hs*17.3);vec3 fc=hs<.42?vec3(.16,.27,.05):hs<.62?vec3(.27,.33,.08):hs<.78?vec3(.36,.30,.15):hs<.9?vec3(.42,.36,.10):vec3(.22,.19,.13);fc*=.62+.45*a+.25*hv+.3*(b-.5);float fw=fwidth(pc.x)+fwidth(pc.y);float bund=(1.-smoothstep(.0,.03+fw,.5-max(pf.x,pf.y)))*(1.-smoothstep(.1,.6,fw));fc=mix(fc,vec3(.30,.27,.14)*(.6+.6*a),bund*.8);diffuseColor.rgb=mix(fc,diffuseColor.rgb,smoothstep(.10,.34,dn+.16*(c-.5)));`),
  grass: L(C0.grass, 19, `vec2 q=vW.xz;float a=texture2D(uN,q*.6).a,b=texture2D(uN,q*.02).r,c=texture2D(uN,q*.11).g;diffuseColor.rgb*=.5+.7*a+.5*(b-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.27,.15),smoothstep(.52,.72,c)*.6);`),
  pitch: L(C0.pitch, 18, `vec2 q=vW.xz;float a=texture2D(uN,q*.5).a,c=texture2D(uN,q*.05).g;diffuseColor.rgb*=.65+.5*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.2,.06),smoothstep(.4,.65,c)*.7);`),
  sand: L(C0.sand, 18, `diffuseColor.rgb*=.7+.5*texture2D(uN,vW.xz*.4).a;`),
  walk: L(C0.walk, 16, `vec2 q=vW.xz;vec2 g=abs(fract(q*1.8)-.5);float e=fwidth(q.x)+fwidth(q.y);float ln=(1.-smoothstep(.0,.07+e*2.,min(.5-g.x,.5-g.y)))*(1.-smoothstep(.1,.5,e));float a=texture2D(uN,q*.5).a,b=texture2D(uN,q*.04).r;diffuseColor.rgb*=.6+.6*a+.5*(b-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.17,.12)*(.6+.7*a),smoothstep(.45,.5,texture2D(uN,q*.006).r)*.6);diffuseColor.rgb*=1.-.35*ln;`),
  kerb: L('#b9b2a2', 15, `float s=step(.5,fract((vW.x+vW.z)*.35));diffuseColor.rgb*=.55+.6*texture2D(uN,vW.xz*.4).a;diffuseColor.rgb*=mix(.32,1.,mix(s,.6,smoothstep(.1,.6,fwidth(vW.x)+fwidth(vW.z))));`),
  lane: L(C0.lane, 14, ASPHALT + `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.25,.19)*(.6+.7*a),.45);`),
  road: L(C0.road, 13, ASPHALT),
  ballast: L('#6f6458', 12, `diffuseColor.rgb*=.35+1.1*texture2D(uN,vW.xz*1.7).a;`),
  mark: L('#e4dfcf', 23, `float w=texture2D(uN,vW.xz*.55).a*.6+texture2D(uN,vW.xz*.09).g*.5;diffuseColor.a=.88-.6*smoothstep(.5,.72,w);`),
};
mats.water = layer(new THREE.MeshStandardMaterial({ color: C0.water, roughness: .16, metalness: 0, envMapIntensity: .8 }), 17, `diffuseColor.rgb*=.7+.7*texture2D(uN,vW.xz*.01).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.17,.05),smoothstep(.60,.70,texture2D(uN,vW.xz*.0045).r)*smoothstep(.45,.6,texture2D(uN,vW.xz*.09).b)*.7);`);
{ const b = mats.water.onBeforeCompile; mats.water.onBeforeCompile = s => { b(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `vec2 wq=vW.xz;vec2 w1=texture2D(uN,wq*.06+uT*vec2(.012,.007)).rg-.5,w2=texture2D(uN,wq*.23-uT*vec2(.02,.013)).ba-.5;float wf=1./(1.+length(vViewPosition)*.02);normal=normalize((viewMatrix*vec4(normalize(vec3((w1.x*.35+w2.x*.22)*wf,1.,(w1.y*.35+w2.y*.22)*wf)),0.)).xyz);`); }; }
Object.assign(mats.mark, { depthWrite: false, polygonOffsetFactor: 0, polygonOffsetUnits: 0, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); { const b = mats.mark.onBeforeCompile; mats.mark.onBeforeCompile = s => { b(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);'); }; }

// soft contact shade around walls: multiplies what is already painted
mats.shade = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: {}, vertexShader: 'attribute float a;varying float v;varying float f;void main(){v=a;vec4 p=modelViewMatrix*vec4(position,1.);f=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float v;varying float f;void main(){float k=v*v*.62*(1.-smoothstep(150.,420.,f));gl_FragColor=vec4(vec3(1.-k)+vec3(0.,.01,.02)*k,1.);}' }); Object.assign(mats.shade, { depthTest: true }); mats.shade.userData.order = 21;
mats.pool = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { n: U.night }, vertexShader: 'varying vec2 v;varying float f;void main(){v=uv*2.-1.;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);f=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;uniform float n;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.66,.30)*d*d*n*exp(-f*.006),1.);}' }); Object.assign(mats.pool, { depthTest: true }); mats.pool.userData.order = 22;

const std = (o, extra) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o }); if (extra) { m.onBeforeCompile = extra; m.customProgramCacheKey = () => extra.toString(); } return m; };
const worldGrime = s => { s.uniforms.uN = U.noise; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vG=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vG;uniform sampler2D uN;').replace('#include <color_fragment>', `#include <color_fragment>\nvec2 q=abs(vG.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y*.6);float a=texture2D(uN,q*.4).a,b=texture2D(uN,q*.05).g;diffuseColor.rgb*=.62+.5*a+.4*(b-.5);`); };
mats.concrete = std({ roughness: .95 }, worldGrime);
mats.deck = new THREE.MeshLambertMaterial({ color: C0.deck, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); mats.deck.onBeforeCompile = s => { s.uniforms.uN = U.noise; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D uN;').replace('#include <color_fragment>', '#include <color_fragment>\n' + ASPHALT); };
mats.deckMark = new THREE.MeshLambertMaterial({ color: '#cfcabb', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
mats.prop = std({ roughness: .7 }); mats.metal = std({ roughness: .35, metalness: .5 });
mats.wire = new THREE.LineBasicMaterial({ color: '#16161a' });
mats.lamp = new THREE.MeshBasicMaterial({ color: '#ffdca0' });

// ---- shop signs ----
const SG = ['মায়ের দোয়া স্টোর', 'ঢাকা ফার্মেসি', 'বিসমিল্লাহ রেস্তোরাঁ', 'মদিনা ইলেকট্রনিক্স', 'নিউ স্টাইল টেইলার্স', 'জনতা মোবাইল সার্ভিসিং', 'চা ঘর', 'ভাই ভাই হার্ডওয়্যার', 'আল আমিন জেনারেল স্টোর', 'বিরিয়ানি হাউস', 'সোনার বাংলা জুয়েলার্স', 'মিষ্টি মুখ', 'পদ্মা কম্পিউটার', 'রূপসী বিউটি পার্লার', 'বই বিতান', 'শাপলা স্টুডিও', 'মেঘনা ট্রেডার্স', 'তাজা ফলের দোকান', 'সবুজ বাংলা লন্ড্রি', 'যমুনা সাইকেল স্টোর', 'হাজী বিরিয়ানি ও কাবাব', 'আদর্শ লাইব্রেরি', 'নকশী কাঁথা ঘর', 'রাজধানী সেলুন', 'FASHION HOUSE', 'CITY DENTAL CARE', 'DHAKA COMPUTERS', 'NEW TASTE CAFE', 'MOBILE POINT', 'STUDY ABROAD CENTRE', 'ভাড়া হবে · TO-LET', 'কোচিং সেন্টার'];
const PAL = [['#c4161c', '#fff'], ['#0b6b3a', '#ffe94a'], ['#123c8c', '#fff'], ['#f4c20d', '#b3121d'], ['#ffffff', '#c4161c'], ['#ffffff', '#0b5c34'], ['#1a1a1a', '#ffd21f'], ['#7b1fa2', '#fff'], ['#e65100', '#fff'], ['#00838f', '#fff']];
export const SIGNS = 64;
const signTex = canvasTex(2048, 1024, (g, W, H) => { const r = rng(5), w = W / 4, h = H / 16; for (let i = 0; i < SIGNS; i++) { const x = (i % 4) * w, y = (i >> 2) * h, p = PAL[Math.floor(r() * PAL.length)], t = SG[i % SG.length]; g.fillStyle = p[0]; g.fillRect(x, y, w, h); if (r() < .5) { g.fillStyle = p[1]; g.globalAlpha = .9; g.fillRect(x, y + h - 9, w, 9); g.globalAlpha = 1; } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = p[1]; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 42; do g.font = `700 ${s--}px "Baloo Da 2","Noto Sans Bengali","Nirmala UI","Hind Siliguri",sans-serif`; while (g.measureText(t).width > w - 40 && s > 12); g.fillText(t, x + w / 2, y + h / 2 - 1); } }, true, false);
mats.sign = new THREE.MeshStandardMaterial({ map: signTex, roughness: .6, emissiveMap: signTex, emissive: '#fff', emissiveIntensity: 0, vertexColors: true });
export const signUV = i => { const x = (i % 4) / 4, y = 1 - ((i >> 2) + 1) / 16; return [x, y, x + .25, y, x + .25, y + 1 / 16, x, y + 1 / 16]; };

// ---- leaves ----
const leaf = canvasTex(256, 256, (g, W) => { const r = rng(3); g.clearRect(0, 0, W, W); for (let i = 0; i < 230; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, l = 78 + r() * 70 + (128 - y) * .16; g.fillStyle = `rgb(${l * .72 | 0},${l | 0},${l * .34 | 0})`; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 13 + r() * 5, 5 + r() * 2, 0, 0, 7); g.fill(); g.restore(); } }, true, false);
const sway = s => { s.uniforms.uT = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat sw=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;transformed.x+=sin(uT*1.1+sw+position.y)*.022*position.y;transformed.z+=cos(uT*.9+sw)*.016*position.y;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
mats.leaf = new THREE.MeshLambertMaterial({ map: leaf, alphaTest: .35, side: THREE.DoubleSide, vertexColors: true }); mats.leaf.onBeforeCompile = sway; mats.leaf.alphaToCoverage = true;
// solid tree crowns: no see-through leaf cards, so phones draw each pixel once
mats.crown = new THREE.MeshLambertMaterial({ vertexColors: true }); mats.crown.onBeforeCompile = sway;
mats.trunk = new THREE.MeshLambertMaterial({ vertexColors: true });

// ---- buildings ----
mats.building = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide });
mats.building.onBeforeCompile = s => {
  s.uniforms.uN = U.noise; s.uniforms.uNight = U.night;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS;attribute vec2 aD;varying vec2 vU;varying vec4 vS;varying vec2 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=uv;vS=aS*255.;vD=aD;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vU;varying vec4 vS;varying vec2 vD;uniform sampler2D uN;uniform float uNight;float gR=.92;float gM=0.;vec3 gE=vec3(0.);
float h2(vec2 p){p=fract(p*vec2(.1031,.1130)+.17);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
float bx(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)-clamp((x-b)/w+.5,0.,1.);}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
{ float seed=floor(vS.x+.5),type=floor(vS.y+.5),bal=floor(vS.z+.5),face=floor(vS.w+.5);vec3 base=diffuseColor.rgb;float u=vU.x,v=vU.y,L=vD.x,H=vD.y;vec2 px=max(fwidth(vU),vec2(.004));
 float n1=texture2D(uN,vU*vec2(.09,.012)+seed*.137).g,n2=texture2D(uN,vU*.35+seed*.31).a,n3=texture2D(uN,vU*.031+seed*.71).r;
 if(face>2.5){ base=mix(vec3(.30,.285,.26),base,.25)*(.55+.6*n2+.5*(n3-.5)); if(type==5.)base=mix(vec3(.30,.20,.14),vec3(.36,.37,.38),step(.5,fract(seed*.37)))*(.8+.25*sin(u*18.)*(1.-smoothstep(.05,.2,px.x)))*(.6+.6*n2); }
 else { float k=smoothstep(.3,1.5,max(px.x,px.y));float fs=max(1.,floor(H/3.15)),fh=H/fs,nb=max(1.,floor(L/(2.7+mod(seed,5.)*.22))),bw=L/nb,c=floor(clamp(u/bw,0.,nb-.01)),x=u-(c+.5)*bw,f=floor(v/fh),y=v-f*fh,h=h2(vec2(c+seed*3.,f+seed)),hc=h2(vec2(c,seed*7.)),wall=1.;
  bool top=v>H-.02;bool glass=(type==2.&&mod(seed,3.)<2.)||(H>40.&&mod(seed,2.)<1.);
  vec3 col=base*(.80+.28*n2);col*=1.-.42*smoothstep(.42,.72,n1)*(.4+.6*smoothstep(0.,H,v));col*=mix(1.,.80+.4*n3,.8);
  float brick=0.; if(type!=2.&&mod(seed,7.)<1.5){brick=1.;float by=v/.085,rw=floor(by),bxx=u/.25+.5*mod(rw,2.);float mort=max(1.-smoothstep(.06,.16,fract(by)),1.-smoothstep(.02,.07,fract(bxx)));float hb=h2(vec2(floor(bxx),rw));vec3 bc=mix(vec3(.33,.115,.07),vec3(.45,.19,.11),hb);float bk=smoothstep(.008,.028,px.y);col=mix(mix(bc,vec3(.42,.36,.31),mort),vec3(.385,.165,.10),bk)*(.62+.5*n2);}
  if(top){col=mix(col,vec3(.55,.52,.47),.4)*(.75+.4*n2);}
  else if(type==5.){ col=mix(vec3(.34,.35,.36),vec3(.32,.19,.12),smoothstep(.4,.65,n3+.2*n2))*(.82+.22*sin(u*22.)*(1.-smoothstep(.04,.15,px.x)))*(.7+.4*n2);float w=bx(x,-.6,.6,px.x)*bx(y,1.1,2.1,px.y)*step(.6,h);col=mix(col,vec3(.04),w); }
  else if(type==6.){ float w=bw*.32,r=length(vec2(x,max(0.,y-1.9)))-w;float o=(1.-smoothstep(-px.x,px.x,r))*step(.5,y);float rim=(1.-smoothstep(0.,.16+px.x,abs(r-.12)));col=mix(vec3(.72,.73,.66),vec3(.10,.32,.21),max(rim*step(.5,y),bx(y,0.,.25,px.y))*.9)*(.75+.35*n2);col=mix(col,vec3(.05,.10,.09),o);gE+=o*vec3(1.,.85,.5)*uNight*.5; }
  else if(type==7.){ float slab=bx(y,0.,.32,px.y),colm=1.-bx(x,-bw*.5+.22,bw*.5-.22,px.x);float o=1.-max(slab,colm);vec3 inn=mix(vec3(.035),vec3(.38,.17,.10)*(.5+.5*n2),step(.55,h)*.9);col=mix(vec3(.42,.40,.37)*(.7+.5*n2),inn,o); }
  else if(glass&&f>.5){ float pw=1.45,gx=fract(u/pw)*pw,m=max(1.-bx(gx,.05,pw-.05,px.x),bx(y,0.,.75,px.y)*.75);vec3 gc=mix(vec3(.035,.075,.095),vec3(.05,.10,.085),step(3.,mod(seed,6.)));gc*=.6+.8*h2(vec2(floor(u/pw)+seed,f*3.));vec3 mc=mix(base*.7,vec3(.35),.4);float g=1.-m;g=mix(g,.55,k);col=mix(mc,gc,g);gR=mix(.8,.12,g);gM=.35*g;gE+=g*step(.62,h)*vec3(.95,.92,.78)*uNight*.55; }
  else if(f<.5&&face>.5&&L>2.2){ float open=step(.38,h),w=bx(x,-bw*.5+.16,bw*.5-.16,px.x)*bx(y,.12,min(2.75,fh-.35),px.y);float rib=.75+.3*sin(y*46.)*(1.-smoothstep(.02,.09,px.y));vec3 sh=(hc<.3?vec3(.10,.22,.33):hc<.55?vec3(.33,.32,.30):hc<.75?vec3(.12,.27,.17):vec3(.36,.13,.09))*rib*(.7+.4*n2);
    vec2 g=floor(vec2(x*5.2+.5*mod(floor(y*3.),2.),y*3.));float hs=h2(g+seed+c*13.);vec3 it=mix(vec3(.42,.36,.28),.5+.5*cos(6.28*(hs+vec3(0.,.33,.67))),.38)*(.5+.8*h2(g*1.7+c));vec3 ins=mix(vec3(.05,.04,.03),it*.30,step(.35,hs)*smoothstep(.3,.9,y))*(1.-.55*smoothstep(0.,bw*.5,abs(x)))*mix(1.,.5,smoothstep(1.2,2.6,y));ins=mix(ins,vec3(.10,.085,.065),smoothstep(.08,.3,px.x));
    col=mix(col*.8,mix(sh,ins,open),w);gE+=w*open*(ins*2.+vec3(.10,.08,.05))*uNight*1.6; }
  else { float isB=(bal>.5&&mod(c,3.)==bal-1.)?1.:0.;float ww=min(bw*.36,.5+mod(seed,4.)*.13);float W,sill=.92,hd=2.2;
    col*=1.-.22*bx(y,fh-.14,fh,px.y)+.12*bx(y,0.,.10,px.y);
    if(isB>.5){ float o=bx(x,-bw*.44,bw*.44,px.x)*bx(y,.06,2.55,px.y);vec3 in1=base*.24*(.5+.5*smoothstep(2.6,.6,y));in1=mix(in1,vec3(.035),bx(x,-.1,bw*.32,px.x)*bx(y,.06,2.1,px.y)*.8);vec2 lc=vec2(floor(x*2.6),1.);float lh=h2(lc+f*5.+c*11.+seed);in1=mix(in1,mix(vec3(.55,.50,.44),.5+.5*cos(6.28*(lh*3.+vec3(0.,.33,.67))),.42)*.55,step(.72,lh)*bx(y,.95,1.85,px.y));col=mix(col,in1,o);
      float gr=max(1.-smoothstep(.0,.018+px.x,abs(fract(x*7.)-.5)/7.),1.-smoothstep(0.,.018+px.y,abs(y-1.7)));col=mix(col,vec3(.10),o*gr*.7*(1.-smoothstep(.02,.07,px.x))*step(1.,y)*step(mod(seed,3.),1.5));gE+=o*step(.5,h)*vec3(1.,.75,.42)*uNight*.32; W=o; }
    else { float has=step(.16,hc);W=bx(x,-ww,ww,px.x)*bx(y,sill,hd,px.y)*has;float fr=(bx(x,-ww-.07,ww+.07,px.x)*bx(y,sill-.07,hd+.07,px.y))*has-W;float mid=1.-smoothstep(.02,.045+px.x,abs(x));vec3 gl=mix(vec3(.035,.045,.05),vec3(.16,.15,.13),step(.62,h)*.8);if(h>.8)gl=mix(vec3(.30,.27,.22),.5+.5*cos(6.28*(h*9.+vec3(0.,.3,.6))),.3)*.34;gl+=vec3(.05,.07,.08)*smoothstep(sill,hd,y)*(.5+x);
      float bars=(1.-smoothstep(.0,.011+px.x,abs(fract(x*8.)-.5)/8.))*(1.-smoothstep(.015,.05,px.x));gl=mix(gl,vec3(.22,.21,.19),max(bars*.75,mid*.8));col=mix(col,vec3(.60,.57,.52)*(.7+.3*n2),fr*.7);col=mix(col,gl,W);gR=mix(gR,.25,W*(1.-bars));
      float cj=bx(x,-ww-.22,ww+.22,px.x)*has;col=mix(col,base*1.05,cj*bx(y,hd+.13,hd+.24,px.y));col*=1.-.5*cj*bx(y,hd-.22,hd+.12,px.y);float st=cj*bx(y,sill-.95,sill-.07,px.y)*smoothstep(.45,.7,n1+.12);col*=1.-.32*st;
      gE+=W*step(.55,h)*mix(vec3(1.,.72,.40),vec3(.75,.9,1.),step(.82,h))*uNight*.75; }
    vec3 avg=base*(brick>.5?vec3(.62,.40,.34):vec3(.70))*(.8+.3*n3);col=mix(col,avg,k*.75); }
  col*=mix(.62,1.,smoothstep(0.,6.,v)); base=col; }
 diffuseColor.rgb=base; }`)
  .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE;');
};
