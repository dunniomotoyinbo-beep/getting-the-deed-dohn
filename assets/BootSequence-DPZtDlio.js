import{r as y,u as V,C as D,a as re,j as t,b,s as ne}from"./index-DKmmX39_.js";import{g as ie}from"./gsap-Cv7Rbbxj.js";import{W as ve,S as he,O as ye,a as ge,V as Z,P as we,M as be,T as je,b as Re,L as Se}from"./three-D636jWKp.js";const Te="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",ke=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uMouse, uImpactS, uEyeS;
uniform float uTime, uImpact, uZoom, uReveal, uAbsorb, uIris, uHasTex, uDim;

vec2 toImg(vec2 s){
  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  if (rs < ri * 0.62) { float k = (ri * 0.62) / rs; return vec2((s.x - 0.5) * (rs / ri) * k + 0.5, (s.y - 0.5) * k + 0.5); }
  return vec2((s.x - 0.5) * (rs / ri) + 0.5, s.y);
}
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }

void main(){
  float aspect = uRes.x / uRes.y;
  float z = uZoom;
  float Z = exp(z * log(26.0)); // exponential = constant perceived speed; stops at the eye
  vec2 centre = mix(uEyeS, vec2(0.5), smoothstep(0.0, 0.5, z));
  vec2 s = uEyeS + (vUv - centre) / Z;

  // shockwave on impact
  vec2 disp = vec2(0.0); float chroma = 0.0; float rim = 0.0;
  if (uImpact >= 0.0) {
    float t = uImpact;
    vec2 d = (s - uImpactS) * vec2(aspect, 1.0);
    float dist = length(d), r = t * 0.9, w = 0.07 + t * 0.03;
    float ring = smoothstep(w, 0.0, abs(dist - r));
    float amp = 0.04 * exp(-t * 1.3);
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    disp += dir * sin((dist - r) * 46.0) * ring * amp * vec2(1.0 / aspect, 1.0);
    chroma = ring * amp * 0.15;
    rim = smoothstep(0.016, 0.0, abs(dist - r)) * exp(-t * 1.4);
    vec2 de = (s - uEyeS) * vec2(aspect, 1.0);
    disp -= (s - uEyeS) * exp(-dot(de, de) / 0.01) * 0.1 * exp(-t * 0.6) * (0.6 + 0.4 * sin(t * 5.0));
  }

  vec2 base = toImg(s + disp);
  float depth = luma(texture2D(uTex, base).rgb);
  vec2 par = uMouse * (0.004 + 0.012 * depth) * (1.0 - z) * vec2(-1.0, 1.0);
  vec2 iu = toImg(s + disp + par);
  vec2 cs = vec2(chroma, 0.0);
  vec3 col = vec3(texture2D(uTex, iu + cs).r, texture2D(uTex, iu).g, texture2D(uTex, iu - cs).b);
  // optical defocus as we push in, so a small photo never shows its pixels
  float bl = smoothstep(2.5, 14.0, Z);
  if (bl > 0.0) {
    vec2 tx = vec2(uImg.y / uImg.x, 1.0) / uImg.y * (1.0 + 2.5 * bl);
    vec3 acc = col;
    for (int i = 0; i < 8; i++) {
      float an = float(i) * 0.7854;
      acc += texture2D(uTex, iu + vec2(cos(an), sin(an)) * tx * 1.6).rgb;
      acc += texture2D(uTex, iu + vec2(cos(an + 0.39), sin(an + 0.39)) * tx * 3.2).rgb;
    }
    col = mix(col, acc / 17.0, bl);
  }
  col = mix(vec3(0.06), col, uHasTex);
  col *= smoothstep(0.0, 0.09, iu.x) * smoothstep(1.0, 0.91, iu.x);
  col += rim * 0.22;

  // the apple's light sinking from the crown down to the eye
  if (uAbsorb > 0.0) {
    vec2 g = mix(uImpactS, uEyeS, smoothstep(0.0, 1.0, uAbsorb));
    vec2 dg = (s - g) * vec2(aspect, 1.0);
    float k = sin(3.14159 * min(uAbsorb, 1.0));
    col += vec3(0.95, 0.97, 1.0) * exp(-dot(dg, dg) / 0.0018) * 0.55 * k;
    vec2 de = (s - uEyeS) * vec2(aspect, 1.0);
    col += vec3(1.0) * exp(-dot(de, de) / 0.00022) * 0.28 * smoothstep(0.75, 1.0, uAbsorb) * exp(-max(0.0, uAbsorb - 1.0) * 2.5);
  }

  // the photo dims beneath the type so white and blue always read
  col *= 1.0 - uDim * 0.78 * smoothstep(0.62, 0.12, vUv.y);

  vec2 v = vUv - 0.5;
  col *= 1.0 - dot(v, v) * 0.5;
  col = pow(max(col, 0.0), vec3(0.86));
  float n = fract(sin(dot(vUv * uRes + uTime * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) * 0.03;
  col *= 1.0 - smoothstep(0.82, 1.0, z);
  gl_FragColor = vec4(col * uReveal, 1.0);
}`;function ce(p,W,L,X,q){const d=W/L,c=X/q;let M,A;if(d<c*.62){const _=c*.62/d;M=(p.x-.5)/(d/c*_)+.5,A=(1-p.y-.5)/_+.5}else M=(p.x-.5)/(d/c)+.5,A=1-p.y;return{x:M*W,y:(1-A)*L,sx:M,sy:A,scaleY:d<c*.62?c*.62/d:1}}const Ie=["plain","plain","plain","plain"];function Me(){return t.jsxs("svg",{viewBox:"0 0 100 112",className:"apple__svg","aria-hidden":!0,children:[t.jsxs("defs",{children:[t.jsxs("radialGradient",{id:"ab",cx:"38%",cy:"38%",r:"70%",children:[t.jsx("stop",{offset:"0",stopColor:"#fff",stopOpacity:"0.42"}),t.jsx("stop",{offset:"0.45",stopColor:"#dfe7f2",stopOpacity:"0.12"}),t.jsx("stop",{offset:"0.85",stopColor:"#fff",stopOpacity:"0.1"}),t.jsx("stop",{offset:"1",stopColor:"#fff",stopOpacity:"0.55"})]}),t.jsxs("linearGradient",{id:"al",x1:"0",y1:"0",x2:"1",y2:"1",children:[t.jsx("stop",{offset:"0",stopColor:"#fff",stopOpacity:"0.7"}),t.jsx("stop",{offset:"1",stopColor:"#fff",stopOpacity:"0.08"})]}),t.jsx("filter",{id:"ablur",children:t.jsx("feGaussianBlur",{stdDeviation:"2.2"})})]}),t.jsx("path",{d:"M50 30C38 19 12 21 10 50 8 78 28 106 42 104c4-1 6-3 8-3s4 2 8 3c14 2 34-26 32-54C88 21 62 19 50 30Z",fill:"url(#ab)",stroke:"rgba(255,255,255,0.7)",strokeWidth:"1.1"}),t.jsx("path",{d:"M22 44c2-10 10-16 18-16",stroke:"#fff",strokeOpacity:"0.85",strokeWidth:"3",fill:"none",strokeLinecap:"round",filter:"url(#ablur)"}),t.jsx("path",{d:"M74 86c6-8 9-17 9-26",stroke:"#fff",strokeOpacity:"0.35",strokeWidth:"1.5",fill:"none",strokeLinecap:"round"}),t.jsx("path",{d:"M50 30c0-9 3-17 7-23",stroke:"rgba(255,255,255,0.8)",strokeWidth:"1.8",fill:"none",strokeLinecap:"round"}),t.jsx("path",{d:"M54 15c8-10 22-9 27-5-8 9-20 10-27 5Z",fill:"url(#al)",stroke:"rgba(255,255,255,0.6)",strokeWidth:"0.8"})]})}function Ee(){const p=y.useRef(null),W=y.useRef(null),L=y.useRef(null),X=y.useRef(null),q=y.useRef(null),d=y.useRef(null),c=y.useRef(null),[M,A]=y.useState(!1),_=V(n=>n.set),Y=V(n=>n.toast$),g=V(n=>n.reducedMotion);y.useEffect(()=>{const n=W.current;let f=null;try{f=new ve({canvas:n,antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{A(!0)}const j=new he,R=new ye(-1,1,1,-1,0,1),o={uTex:{value:null},uRes:{value:new Z(window.innerWidth,window.innerHeight)},uImg:{value:new Z(1400,1750)},uMouse:{value:new Z},uTime:{value:0},uImpact:{value:-1},uImpactS:{value:new Z(.5,.8)},uEyeS:{value:new Z(.5,.7)},uZoom:{value:0},uReveal:{value:0},uAbsorb:{value:0},uIris:{value:D.portrait.irisRadius},uHasTex:{value:0},uDim:{value:0}},F=new ge({vertexShader:Te,fragmentShader:ke,uniforms:o}),K=new we(2,2);j.add(new be(K,F));const l={x:0,y:0,tx:0,ty:0};let G=-1,H=0,P=!0;const ue=performance.now(),z=()=>{const e=window.innerWidth,a=window.innerHeight;o.uRes.value.set(e,a),f?.setPixelRatio(Math.min(window.devicePixelRatio,window.innerWidth<760?1.25:1.5)),f?.setSize(e,a,!1);const S=o.uImg.value.x,r=o.uImg.value.y,T=ce(D.portrait.eye,e,a,S,r),m=ce(D.portrait.crown,e,a,S,r);return o.uEyeS.value.set(T.sx,T.sy),o.uImpactS.value.set(m.sx,m.sy),o.uIris.value=D.portrait.irisRadius*T.scaleY,{eye:T,crown:m,w:e,h:a}};let u=z();const J=()=>{if(!P)return;l.x+=(l.tx-l.x)*.06,l.y+=(l.ty-l.y)*.06,o.uMouse.value.set(l.x,l.y);const e=performance.now();o.uTime.value=(e-ue)/1e3,o.uImpact.value=G<0?-1:(e-G)/1e3,f?.render(j,R),H=requestAnimationFrame(J)},Q=e=>{l.tx=e.clientX/window.innerWidth*2-1,l.ty=e.clientY/window.innerHeight*2-1;const a=d.current;if(a){const S=Math.hypot(e.clientX-u.eye.x,e.clientY-u.eye.y)<Math.min(u.w,u.h)*.16;a.style.opacity=S&&o.uZoom.value<.05?"1":"0",a.style.transform=`translate(${e.clientX+18}px, ${e.clientY+18}px)`}},ee=()=>{u=z()};window.addEventListener("pointermove",Q),window.addEventListener("resize",ee);const te=Array.from(X.current.querySelectorAll("[data-word]")),w=L.current,E=Math.max(48,Math.min(u.w,u.h)*.095),pe=()=>P&&_({phase:"cortex",journey:"pending"}),oe=()=>{const e=ie.timeline({onComplete:pe});c.current=e,e.call(()=>Y(b.hud.init),[],.2),e.to(o.uReveal,{value:1,duration:g?.4:1.4,ease:"power2.out"},0);let a=.4;if(!g){const i=-E*.15,x=u.crown.y-E*.96,s=Math.sqrt(2*(x-i)/1500);e.call(()=>Y(b.hud.forming),[],.9),e.set(w,{x:u.crown.x-E/2,y:i,opacity:0,rotation:-8,width:E,height:E*1.12},.8),e.to(w,{opacity:1,duration:.4},.8),e.to(w,{rotation:6,duration:.45,ease:"sine.inOut",yoyo:!0,repeat:1},.9);const I=1.9;e.to(w,{y:x,duration:s,ease:"power2.in"},I),e.to(w,{rotation:18,duration:s,ease:"power1.in"},I),a=I+s,e.call(()=>{G=performance.now(),ne.impact(),Y(b.hud.impact)},[],a),e.to(w,{scaleY:.9,scaleX:1.06,duration:.08,ease:"power2.out",transformOrigin:"50% 100%"},a),e.to(w,{filter:"brightness(2.2) blur(2px)",duration:.35,ease:"power2.in"},a+.08),e.to(w,{y:x+E*.5,scale:.35,opacity:0,duration:.55,ease:"power3.in"},a+.25),e.to(o.uAbsorb,{value:1,duration:1.1,ease:"power2.inOut"},a+.3),e.to(o.uAbsorb,{value:1.6,duration:1.4,ease:"none"},a+1.4)}const S=g?.4:a+.6;e.to(o.uDim,{value:1,duration:.8,ease:"power2.out"},S-.3);let r=S;te.forEach((i,x)=>{const v=i.dataset.style,s=Array.from(i.querySelectorAll("[data-c]")),I=x===te.length-1;e.set(i,{opacity:1},r);let h=.5;if(g)e.fromTo(s,{opacity:0},{opacity:1,duration:.3},r);else if(v==="plain")e.fromTo(s,{opacity:0,y:18,filter:"blur(6px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.6,stagger:.08,ease:"power3.out"},r),h=1.1;else if(v==="corp"){const O=s.map($=>$.textContent||""),ae="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#",se={t:0};e.set(s,{opacity:1},r),e.to(se,{t:1,duration:.9,ease:"none",onUpdate:()=>{s.forEach(($,B)=>{const xe=se.t*(s.length+6)>B+6;$.textContent=O[B]===" "?" ":xe?O[B]:ae[Math.random()*ae.length|0]})}},r),h=.9}else v==="fancy"?(e.fromTo(s,{opacity:0,x:-30,skewX:-18,filter:"blur(8px)"},{opacity:1,x:0,skewX:0,filter:"blur(0px)",duration:.7,stagger:.05,ease:"expo.out"},r),h=.7):v==="block"?(e.fromTo(s,{yPercent:-160,opacity:0},{yPercent:0,opacity:1,duration:.42,stagger:.06,ease:"power2.in"},r),e.fromTo(s,{scaleY:.82,scaleX:1.08},{scaleY:1,scaleX:1,duration:.35,stagger:.06,ease:"elastic.out(1, 0.5)",transformOrigin:"50% 100%"},r+.42),h=.42+s.length*.06):(e.fromTo(s,{scale:2.6,opacity:0,filter:"blur(10px)"},{scale:1,opacity:1,filter:"blur(0px)",duration:.5,stagger:.08,ease:"expo.out"},r),e.call(()=>ne.tick(),[],r+.3),e.fromTo(i.querySelector("[data-rule]"),{scaleX:0},{scaleX:1,duration:.7,ease:"expo.inOut"},r+.5),h=.9);if(I)r+=h+.9;else{const O=x===0?.55:.35;e.to(s,{opacity:0,yPercent:-30,filter:"blur(8px)",duration:.24,stagger:.006,ease:"power2.in"},r+h+O),e.set(i,{opacity:0},r+h+O+.4),r+=h+O+.32}});const T=r;e.to(X.current,{opacity:0,y:-30,filter:"blur(12px)",duration:.5,ease:"power2.in"},T);const m=q.current,U=Array.from(m.querySelectorAll("[data-pre] [data-c]")),fe=m.querySelectorAll("[data-nt]"),me=m.querySelector("[data-gap]"),k=T+.3;if(e.set(m,{opacity:1},k),g)e.fromTo(U,{opacity:0},{opacity:1,duration:.3},k);else{const i=U.map(v=>v.textContent||""),x={t:0};e.set(U,{opacity:1},k),e.to(x,{t:1,duration:.9,ease:"none",onUpdate:()=>{U.forEach((v,s)=>{const I=x.t*(U.length+5)>s+5;v.textContent=i[s]===" "?" ":I?i[s]:"ABCDEFGHKMNRSTUVWXYZ"[Math.random()*20|0]})}},k)}e.fromTo(fe,{opacity:0,y:40,skewX:-14,filter:"blur(10px)"},{opacity:1,y:0,skewX:0,filter:"blur(0px)",duration:.9,stagger:.12,ease:"expo.out"},k+.6),e.fromTo(me,{width:0},{width:"0.34em",duration:.9,ease:"expo.inOut"},k+1.4);const N=k+(g?2.4:3.4);e.to(m,{opacity:0,scale:1.06,filter:"blur(10px)",duration:.5,ease:"power2.in"},N-.25),e.to(o.uDim,{value:0,duration:.6,ease:"power2.inOut"},N-.3),e.call(()=>Y(b.hud.execution),[],N),g?e.to(p.current,{opacity:0,duration:.5},N):(e.to(o.uZoom,{value:1,duration:2.4,ease:"power2.in"},N),e.to(p.current,{opacity:0,duration:.35,ease:"power1.in"},N+2.15))},de=new je().load(re(D.portrait.file),e=>{e.colorSpace=Re,e.minFilter=Se,e.generateMipmaps=!1;const a=e.image;o.uImg.value.set(a.width,a.height),o.uTex.value=e,o.uHasTex.value=1,u=z(),P&&oe()},void 0,()=>P&&oe());return H=requestAnimationFrame(J),()=>{P=!1,cancelAnimationFrame(H),c.current?.kill(),window.removeEventListener("pointermove",Q),window.removeEventListener("resize",ee),de.dispose(),K.dispose(),F.dispose(),f?.dispose()}},[_,Y,g]);const le=()=>{c.current?.kill(),ie.to(p.current,{opacity:0,duration:.4,onComplete:()=>_({phase:"cortex",journey:"done"})})},C=b.newton;return t.jsxs("div",{ref:p,className:"boot","aria-label":"Intro sequence",children:[t.jsx("canvas",{ref:W,className:"boot__gl"}),M&&t.jsx("img",{className:"boot__fallback",src:re(D.portrait.file),alt:""}),t.jsx("div",{ref:L,className:"apple","aria-hidden":!0,children:t.jsx(Me,{})}),t.jsx("div",{ref:X,className:"boot__words","aria-live":"polite",children:b.identityMorph.map((n,f)=>{const j=Ie[f]??"corp";return t.jsxs("div",{"data-word":!0,"data-style":j,className:`boot__word t-${j}`,"aria-label":n,children:[j==="plain"?n.split(" ").map((R,o,F)=>t.jsxs("span",{"data-c":!0,className:R==="HIM"?"is-blue":"",children:[R,o<F.length-1?" ":""]},o)):n.split("").map((R,o)=>t.jsx("span",{"data-c":!0,children:R===" "?" ":R},o)),j==="done"&&t.jsx("i",{"data-rule":!0,className:"boot__rule"})]},n)})}),t.jsxs("div",{ref:q,className:"newton","aria-label":`${C.pre} ${C.a} ${C.b}`,children:[t.jsx("p",{className:"newton__l0","data-pre":!0,children:C.pre.toUpperCase().split("").map((n,f)=>t.jsx("span",{"data-c":!0,children:n===" "?" ":n},f))}),t.jsxs("p",{className:"newton__l1",children:[t.jsx("span",{"data-nt":!0,children:C.a}),t.jsx("i",{"data-gap":!0,className:"newton__gap"}),t.jsx("span",{"data-nt":!0,className:"newton__ton",children:C.b})]})]}),t.jsx("div",{ref:d,className:"boot__tip mono","aria-hidden":!0,children:b.portraitTooltip}),t.jsx("button",{className:"boot__skip mono",onClick:le,"data-cursor":"ENTER",children:b.skip})]})}export{Ee as default};
