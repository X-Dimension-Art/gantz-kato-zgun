import*as r from"three";import{POCKET as G}from"./phone.js";const _="fx/",C={};async function ee(m,t){const o=await m.json(_+"sheets.json");await Promise.all(t.map(async h=>{const[l,n,c]=await Promise.all(["a","b","m"].map(s=>m.tex(`${_}${h}-${s}.${o[h].ext||"png"}`)));for(const s of[l,n,c])s.generateMipmaps=!1,s.minFilter=s.magFilter=r.LinearFilter,s.anisotropy=1,s.needsUpdate=!0;C[h]={...o[h],a:l,b:n,m:c}}))}let k=null;function Q(){if(k)return k;const m=128,t=new Uint8Array(m*m*4),o=(n,c,s)=>{let v=Math.imul(n*374761393+c*668265263+s*2147483647|0,1274126177);return v^=v>>>13,v=Math.imul(v,1103515245),((v^v>>>16)>>>0)/4294967296},h=n=>n*n*(3-2*n),l=(n,c,s,v)=>{const S=n*s/m,y=c*s/m,i=Math.floor(S),b=Math.floor(y),e=h(S-i),a=h(y-b),f=(M,p)=>o((M+s)%s,(p+s)%s,v);return(f(i,b)*(1-e)+f(i+1,b)*e)*(1-a)+(f(i,b+1)*(1-e)+f(i+1,b+1)*e)*a};for(let n=0;n<m;n++)for(let c=0;c<m;c++){const s=(n*m+c)*4;for(let v=0;v<2;v++)t[s+v]=255*Math.min(1,Math.max(0,(l(c,n,6,1+v*9)*.5+l(c,n,13,2+v*9)*.3+l(c,n,29,3+v*9)*.2-.5)*1.7+.5));t[s+3]=255}return k=new r.DataTexture(t,m,m),k.wrapS=k.wrapT=r.RepeatWrapping,k.minFilter=r.LinearMipmapLinearFilter,k.magFilter=r.LinearFilter,k.generateMipmaps=!0,k.needsUpdate=!0,k}const A={uTime:{value:0},uFlick:{value:.6},uKey:{value:new r.Color(.09,.14,.27)},uKeyDir:{value:new r.Vector3(.34,.6,-.72).normalize()},uLobby:{value:new r.Color(.3,.24,.17)},uFire:{value:new r.Color(.2,.07,.02)},uFireDir:{value:new r.Vector3(.85,.34,-.4).normalize()},uSky:{value:new r.Color(.03,.034,.044)},tDepth:{value:null},uUseDepth:{value:0},uTarget:{value:new r.Vector2(1,1)},uNF:{value:new r.Vector2(.1,200)}},R={list:null};function te(m){if(!m||!m.key){R.list=null;return}const t=1/Math.PI;A.uKey.value.copy(m.key.color).multiplyScalar(m.key.intensity*t),A.uKeyDir.value.copy(m.key.userData.dir),A.uFire.value.copy(m.warm.color).multiplyScalar(m.warm.intensity*t),A.uFireDir.value.copy(m.warm.userData.dir),R.list=m.air||m.pools}function K(m,t,o,h,l,n){let c=0,s=0,v=0,S=0,y=0,i=0;if(R.list)for(const e of R.list){const a=e.position,f=a.x-m,M=a.y-t,p=a.z-o,z=f*f+M*M+p*p,d=Math.sqrt(z);if(e.distance&&d>e.distance)continue;const T=e.distance?Math.max(0,1-(d/e.distance)**4)**2:1,w=e.intensity*T/Math.max(1.5,d**e.decay)/Math.PI;c+=e.color.r*w,s+=e.color.g*w,v+=e.color.b*w;const u=w*(e.color.r+e.color.g+e.color.b)/d;S+=f*u,y+=M*u,i+=p*u}else c=.3,s=.24,v=.17,S=-.8,y=.55,i=.1;const b=Math.hypot(S,y,i)||1;h[n]=c,h[n+1]=s,h[n+2]=v,l[n]=S/b,l[n+1]=y/b,l[n+2]=i/b}const D={cam:new r.Vector3,depth:null,size:null,target:null,look:[0,0,0,0,0,0],trust:1,fresh:!0};function N(m,t,o){const h=D.depth&&D.target&&m.getRenderTarget()===D.target,l=o.matrixWorld.elements,n=D.look;if(h&&D.fresh){D.fresh=!1;const s=Math.hypot(l[8]-n[0],l[9]-n[1],l[10]-n[2])+Math.hypot(l[12]-n[3],l[13]-n[4],l[14]-n[5])*.3;D.trust=1-Math.min(1,Math.max(0,(s-.02)/.05)),n[0]=l[8],n[1]=l[9],n[2]=l[10],n[3]=l[12],n[4]=l[13],n[5]=l[14]}const c=h?D.trust:0;A.tDepth.value=h?D.depth:null,A.uUseDepth.value=c,A.uNF.value.set(o.near,o.far),D.size&&A.uTarget.value.set(D.size[0],D.size[1]),this.material.uniformsNeedUpdate=!0}const j=`
uniform sampler2D tDepth; uniform float uUseDepth; uniform vec2 uTarget, uNF;
float eyeZ(float d) { return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
float softFade(float z, float range) {
  if (uUseDepth < 0.01) return 1.0;
  return mix(1.0, clamp((eyeZ(texture2D(tDepth, gl_FragCoord.xy / uTarget).x) - z) / range, 0.0, 1.0), uUseDepth);
}`,W=`
#include <common>
#include <fog_pars_vertex>
attribute vec4 iPos;    
attribute vec4 iSize;   
attribute vec4 iFrame;  
attribute vec4 iTint;   
uniform float uPull;    
attribute vec4 iLit; attribute vec4 iDir;   
attribute vec4 iVel;    
varying vec4 vTear;     
varying vec2 vUv; varying vec4 vF; varying vec4 vTint; varying vec3 vLit, vDir; varying vec3 vRight, vUp, vTo; varying float vZ, vSoft; varying vec3 vW;
void main() {
  vUv = uv; vF = iFrame; vTint = iTint; vLit = iLit.rgb; vDir = iDir.xyz;
  vec3 to = cameraPosition - iPos.xyz; float up1 = iSize.w;
  vec3 flatTo = normalize(vec3(to.x, 0.0001, to.z));
  vec3 n = normalize(mix(normalize(to), flatTo, up1));
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), n)), u = cross(n, r);
  float c = cos(iPos.w), s = sin(iPos.w);
  vec3 R = r * c + u * s, V = u * c - r * s;
  vec2 q = vec2(uv.x - 0.5 - iLit.w, uv.y - iSize.z);      
  vec2 way = vec2(dot(iVel.xyz, R), dot(iVel.xyz, V)), flown = q * iSize.xy; float sp = length(way); way = sp > 0.05 ? way / sp : vec2(1.0, 0.0);
  #ifndef FLAME
    flown += way * dot(flown, way) * min(sp * 0.075, 0.9);                       
    flown -= way * sp * 0.10 * max(flown.y, 0.0) * up1;                             
  #endif
  vTear = vec4(dot(flown, way), dot(flown, vec2(-way.y, way.x)), iVel.w, iFrame.w * 0.37 + iTint.w * 3.1 + iSize.x * 5.3);
  vec3 w = iPos.xyz + R * flown.x + V * flown.y;
  vRight = R * iFrame.w; vUp = V; vTo = n; vW = w;
  vec4 mvPosition = viewMatrix * vec4(w, 1.0); vZ = -mvPosition.z;
  vSoft = min(1.0, iSize.y * 0.6);      
  gl_Position = projectionMatrix * mvPosition;
  if (uPull > 0.0) { vec4 c = projectionMatrix * vec4(0.0, 0.0, -max(vZ - uPull, 0.5), 1.0); gl_Position.z = c.z / c.w * gl_Position.w; }
  #include <fog_vertex>
}`,I=`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D tA, tB, tM; uniform vec3 uGrid; uniform float uTime, uMv, uLoop, uGlow, uFogK, uSoft, uFlick, uDens, uHeat, uTown, uPull; uniform vec2 uNear;
uniform vec3 uKey, uKeyDir, uFire, uFireDir, uSky;
varying vec2 vUv; varying vec4 vF; varying vec4 vTint; varying vec3 vLit, vDir; varying vec3 vRight, vUp, vTo; varying float vZ, vSoft; varying vec3 vW; varying vec4 vTear; uniform sampler2D tTear; uniform float uTear;
${j}
vec2 cell(float f, vec2 q) {
  q = clamp(q, 0.004, 0.996);
  return vec2(mod(f, uGrid.x) + q.x, uGrid.y - 1.0 - floor(f / uGrid.x) + q.y) / uGrid.xy;
}

float lit(vec3 L, vec3 a, vec3 b) {
  vec3 d = vec3(dot(L, vRight), dot(L, vUp), dot(L, vTo));
  #ifndef FLAME
    d = normalize(d * vec3(1.25, 1.25, mix(1.0, 0.55, uTear)));      
  #endif
  vec3 p = max(d, 0.0) * max(d, 0.0), n = min(d, 0.0) * min(d, 0.0);
  return p.x * a.g + n.x * a.r + p.y * b.r + n.y * 0.3 * (a.r + a.g) + p.z * 0.62 * (a.r + a.g) + n.z * BACK * 1.25;
}
void main() {
  #ifdef EARLY      
    float fade = vF.y * smoothstep(uNear.x, uNear.y, vZ) * softFade(vZ - uPull, uSoft * vSoft);
    #ifndef FLAME
      fade *= mix(1.0, smoothstep(-0.02, 0.5, vW.y + 0.12), vTint.w);
    #endif
    if (fade < 0.003) discard;
  #endif
  vec2 q = vUv; if (vF.w < 0.0) q.x = 1.0 - q.x;
  float f = vF.x, f0 = floor(f), k = f - f0, f1 = f0 + 1.0;
  if (uLoop > 0.5) { f0 = mod(f0, uGrid.z); f1 = mod(f1, uGrid.z); } else { f0 = min(f0, uGrid.z - 1.0); f1 = min(f1, uGrid.z - 1.0); }
  vec2 m0 = (texture2D(tM, cell(f0, q)).xy - 0.502) * 2.0 * uMv, m1 = (texture2D(tM, cell(f1, q)).xy - 0.502) * 2.0 * uMv;
  m0.y = -m0.y; m1.y = -m1.y;
  vec2 c0 = cell(f0, q - m0 * k), c1 = cell(f1, q + m1 * (1.0 - k));
  vec3 a = mix(texture2D(tA, c0).rgb, texture2D(tA, c1).rgb, k);
  #if defined(EARLY) && !defined(FLAME)
    if (a.b * uDens * fade < 0.003) discard;      
  #endif
  vec3 b = mix(texture2D(tB, c0).rgb, texture2D(tB, c1).rgb, k);
  float al = 1.0 - pow(1.0 - min(a.b, 0.999), uDens);
  #ifndef FLAME
    
    al *= mix(1.0, smoothstep(0.0, 0.30, q.y + (a.r - 0.4) * 0.22 + 0.05 * sin(q.x * 23.0 + vF.x * 0.1)), step(0.001, vTint.w));
    a.rg *= sqrt(a.rg); b.rb *= sqrt(b.rb);
    if (uTear > 0.0) {      
      vec2 t1 = texture2D(tTear, vec2(vTear.x * 0.11, vTear.y * 0.50) + vTear.w).rg; float th = t1.r * 0.62 + texture2D(tTear, vec2(vTear.x * 0.36, vTear.y * 1.7) + vTear.w * 1.7 + t1.g * 0.10).g * 0.38;
      float gone = mix(0.30, 0.68, vTear.z); al *= mix(1.0, smoothstep(gone - 0.26, gone + 0.34, th + (a.b - 0.62) * 0.46), uTear); a.rg *= mix(1.0, 0.72 + 0.56 * th, uTear); }
  #endif
  
  if (uPull > 0.0) al *= 1.0 - smoothstep(0.50, 0.92, abs(q.x - 0.36 - 0.38 * q.y + 0.045 * sin(q.y * 11.0 - uTime * 0.21) + 0.022 * sin(q.y * 27.0 - uTime * 0.37)) / (0.15 + 0.27 * q.y) + (0.5 - a.b) * 0.45 + (0.4 - a.r) * 0.50);
  #ifndef EARLY
  float fade = vF.y * smoothstep(uNear.x, uNear.y, vZ) * softFade(vZ - uPull, uSoft * vSoft);
  #ifndef FLAME
    fade *= mix(1.0, smoothstep(-0.02, 0.5, vW.y + 0.12), vTint.w);
  #endif
  #endif
  if (fade < 0.003 || al + b.g < 0.004) discard;
  vec3 lamp = mix(vec3(dot(vLit, vec3(0.3, 0.6, 0.1))), vLit, 0.6);
  vec3 light = uKey * 1.5 * lit(uKeyDir, a, b) + lamp * lit(vDir, a, b) + uFire * lit(uFireDir, a, b) + uSky * (0.9 * b.r + 0.35 * (a.r + a.g));
  vec3 col = vTint.rgb * light;
  float h = b.g * b.g * uHeat;
  #ifdef FLAME
    float foot = mix(1.0, smoothstep(0.0, 0.13, q.y + 0.05 * sin(q.x * 17.0) + 0.04 * sin(q.x * 41.0 + vF.x * 0.2)), step(0.001, vTint.w)); h *= foot; al *= foot;
  #endif
  #ifdef FLAME
    
    col += vTint.rgb * vec3(1.0, 0.33, 0.075) * (b.b * b.b * uGlow * 0.55 + 0.75 * uGlow * exp(-q.y * 8.0) * (0.35 + 0.8 * b.r)) * (0.75 + 0.5 * uFlick);
    col += vTint.rgb * vec3(0.082, 0.080, 0.084) * (0.02 + 2.7 * pow(0.35 * b.r + 0.35 * (a.r + a.g), 1.9)) * uTown;      
    vec3 fl = vec3(1.0, 0.185, 0.015) * h * 4.0 + vec3(1.0, 0.45, 0.095) * h * h * h * 5.6; fl /= 1.0 + 0.28 * fl.r;      
  #else
    vec3 fl = vec3(0.0);
  #endif
  vec3 outc = col * al + fl * vF.z * step(0.0001, vF.z);
  float A = al;
  #ifdef FLAME
    A = max(al * (1.0 - 0.6 * min(1.0, h * 2.0)), 0.0);
  #endif
  outc *= fade; A *= fade;
  
  float A1 = max(A, 0.002); gl_FragColor = vec4(outc / A1, A);
  #ifdef USE_FOG
    vec3 clear = gl_FragColor.rgb;
    #include <fog_fragment>
    gl_FragColor.rgb = mix(clear, gl_FragColor.rgb, uFogK);
  #endif
  gl_FragColor.rgb *= A1;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class U{constructor(t,o,h,{flame:l=!1,glow:n=0,fogK:c=1,soft:s=.6,order:v=12,dens:S=1,heat:y=1,town:i=0,pull:b=0,tear:e=0,near:a=[1.3,4.2]}={}){const f=this.S=C[o];this.max=h,this.n=0;const M=this.geo=new r.InstancedBufferGeometry,p=new r.PlaneGeometry(1,1);M.index=p.index,M.setAttribute("position",p.attributes.position),M.setAttribute("uv",p.attributes.uv),this.at={};for(const w of["iPos","iSize","iFrame","iTint","iLit","iDir","iVel"]){const u=this.at[w]=new r.InstancedBufferAttribute(new Float32Array(h*4),4);u.setUsage(r.DynamicDrawUsage),M.setAttribute(w,u)}this.near=new r.Vector2(...a);const z=new r.ShaderMaterial({uniforms:{...r.UniformsUtils.clone(r.UniformsLib.fog),...A,tA:{value:f.a},tB:{value:f.b},tM:{value:f.m},uTime:A.uTime,uGrid:{value:new r.Vector3(f.cols,f.rows,f.n)},uMv:{value:f.mv},uLoop:{value:f.loop},uGlow:{value:n},uFogK:{value:c},uSoft:{value:s},uDens:{value:S},uHeat:{value:y},uNear:{value:this.near},uTown:{value:i},uPull:{value:b},uTear:{value:e},tTear:{value:Q()}},vertexShader:W,fragmentShader:I,defines:{...l?{FLAME:1,BACK:"0.25"}:{BACK:"b.b"},...G?{EARLY:1}:{}},transparent:!0,depthWrite:!1,side:r.DoubleSide,fog:!0,blending:r.CustomBlending,blendSrc:r.OneFactor,blendDst:r.OneMinusSrcAlphaFactor,blendSrcAlpha:r.OneFactor,blendDstAlpha:r.OneMinusSrcAlphaFactor}),d=this.mesh=new r.Mesh(M,z);d.frustumCulled=!1,d.renderOrder=v,d.userData.fx=d.userData.noReflect=!0,d.castShadow=d.receiveShadow=!1,d.onBeforeRender=N,t.add(d);const T=w=>this[w]=new Float32Array(h);["x","y","z","vx","vy","vz","drag","lift","w","h","grow","anchor","up","rot","spin","age","life","fr","rate","op","heat","flip","r","g","b","floor","fin","fout","dist","side"].forEach(T),this.order=new Uint16Array(h),this.next=0,this.warm=200}spawn(t){let o=-1;for(let h=0;h<this.max;h++){const l=(this.next+h)%this.max;if(this.life[l]<=0){o=l;break}}return o<0&&(o=this.next),this.next=(o+1)%this.max,this.x[o]=t.x,this.y[o]=t.y,this.z[o]=t.z,this.vx[o]=t.vx||0,this.vy[o]=t.vy||0,this.vz[o]=t.vz||0,this.drag[o]=t.drag||0,this.lift[o]=t.lift||0,this.w[o]=t.w,this.h[o]=t.h,this.grow[o]=t.grow||0,this.anchor[o]=t.anchor??.5,this.side[o]=t.side||0,this.up[o]=t.up??0,this.rot[o]=t.rot||0,this.spin[o]=t.spin||0,this.age[o]=0,this.life[o]=t.life,this.fr[o]=t.frame||0,this.rate[o]=t.rate??this.S.fps,this.op[o]=t.op??1,this.heat[o]=t.heat||0,this.flip[o]=t.flip?-1:1,this.r[o]=t.r,this.g[o]=t.g,this.b[o]=t.b,this.floor[o]=t.floor??0,this.fin[o]=t.fin??.02,this.fout[o]=t.fout??.4,o}update(t,o){const h=this.order;let l=0;for(let e=0;e<this.max;e++){if(this.life[e]<=0)continue;if(this.age[e]+=t,this.age[e]>=this.life[e]){this.life[e]=0;continue}const a=Math.exp(-this.drag[e]*t);this.vx[e]*=a,this.vz[e]*=a,this.vy[e]=this.vy[e]*a+this.lift[e]*t,this.x[e]+=this.vx[e]*t,this.y[e]+=this.vy[e]*t,this.z[e]+=this.vz[e]*t,this.fr[e]+=this.rate[e]*t,this.rot[e]+=this.spin[e]*t;const f=1+this.grow[e]*t;this.w[e]*=f,this.h[e]*=f,this.grow[e]*=Math.exp(-1.6*t);const M=this.dist[e]=(this.x[e]-o.x)**2+(this.y[e]-o.y)**2+(this.z[e]-o.z)**2;let p=l++;for(;p>0&&this.dist[h[p-1]]<M;)h[p]=h[p-1],p--;h[p]=e}this.warm>0&&this.warm--,this.n=l;const n=!l&&this.warm>0;if(this.mesh.visible=l>0||n,this.geo.instanceCount=n?1:l,!l)return;const{iPos:c,iSize:s,iFrame:v,iTint:S,iLit:y,iDir:i,iVel:b}=this.at;for(let e=0;e<l;e++){const a=h[e],f=e*4,M=this.age[a],p=this.life[a];let z=Math.min(1,M/this.fin[a])*Math.min(1,(p-M)/Math.max(.001,this.fout[a]*p));z=z*z*(3-2*z);const d=c.array,T=s.array,w=v.array,u=S.array;d[f]=this.x[a],d[f+1]=this.y[a],d[f+2]=this.z[a],d[f+3]=this.rot[a],T[f]=this.w[a],T[f+1]=this.h[a],T[f+2]=this.anchor[a],T[f+3]=this.up[a],w[f]=this.fr[a],w[f+1]=this.op[a]*z,w[f+2]=this.heat[a],w[f+3]=this.flip[a],u[f]=this.r[a],u[f+1]=this.g[a],u[f+2]=this.b[a],u[f+3]=this.floor[a],K(this.x[a],this.y[a]+this.h[a]*.3,this.z[a],y.array,i.array,f),y.array[f+3]=this.side[a];const x=b.array;x[f]=this.vx[a],x[f+1]=this.vy[a],x[f+2]=this.vz[a],x[f+3]=M/p}c.needsUpdate=s.needsUpdate=v.needsUpdate=S.needsUpdate=y.needsUpdate=i.needsUpdate=b.needsUpdate=!0}}const Z=`
attribute vec4 seed; uniform float uTime; uniform vec3 uSite; uniform vec2 uPx;
varying vec2 vQ; varying float vB;
float h1(float n) { return fract(sin(n) * 43758.5453); }
vec3 path(float a, float L, vec4 s, float c) {
  float r1 = h1(c * 7.13 + s.x * 91.7), r2 = h1(c * 3.71 + s.y * 57.3), r3 = h1(c * 5.37 + s.z * 23.9);
  vec3 p, v;
  if (s.w < 0.30) { p = uSite + vec3(r1 * 7.0 - 3.5, r2 * 2.0, r3 * 5.0 - 2.5); v = vec3(-0.7 + r2 * 1.3, 2.6 + r1 * 2.6, 0.9 * r3 - 0.2); }
  else { p = vec3(mix(4.0, 24.0, r1), mix(-1.0, 9.0, r2 * r2), mix(-40.0, 16.0, r3)); v = vec3(-1.5 - 2.0 * r2, 0.35 + 0.8 * r3, 0.5 * r1); }
  float w = 0.9 + s.y * 1.6;
  p += v * a + vec3(sin(a * w + s.x * 40.0) * 0.55, sin(a * w * 1.31 + s.y * 40.0) * 0.38, cos(a * w * 0.87 + s.z * 40.0) * 0.6)
     + 0.16 * vec3(sin(a * 5.1 + s.z * 60.0), cos(a * 4.3 + s.x * 60.0), sin(a * 4.7 + s.y * 60.0));
  return p;
}
void main() {
  float L = 6.0 + seed.x * 8.0, T = uTime + seed.y * 100.0, c = floor(T / L), a = T - c * L;
  vec3 p = path(a, L, seed, c), p0 = path(a - 0.035, L, seed, c);
  vec4 A = viewMatrix * vec4(p, 1.0), B = viewMatrix * vec4(p0, 1.0);
  float z = max(0.05, -A.z), size = mix(0.010, 0.024, seed.z * seed.z);
  float px = size * projectionMatrix[1][1] * uPx.y / z * 0.5, big = max(1.0, 0.75 / px);   
  vec2 d = A.xy - B.xy; float len = length(d); d = len > 1e-5 ? d / len : vec2(1.0, 0.0);
  float s = size * big; vec2 q = uv * 2.0 - 1.0;
  vec3 v = mix(B.xyz, A.xyz, uv.x) + vec3(d * q.x * s + vec2(-d.y, d.x) * q.y * s, 0.0);
  float fl = 0.55 + 0.45 * sin(uTime * (5.0 + seed.x * 9.0) + seed.z * 50.0);
  vB = smoothstep(0.0, 0.6, a) * (1.0 - smoothstep(L * 0.55, L, a)) * fl / (big * big) * smoothstep(0.7, 2.5, z) * step(p.y > -2.0 ? 0.0 : 1.0, 0.5);
  vB *= max(smoothstep(6.4, 8.0, p.x), smoothstep(3.4, 5.0, p.y));      
  vQ = q; gl_Position = projectionMatrix * vec4(v, 1.0);
}`,O=`
varying vec2 vQ; varying float vB;
void main() {
  float d = length(vQ * vec2(0.9, 1.0)), k = smoothstep(1.0, 0.2, d) * vB; if (k < 0.004) discard;
  gl_FragColor = vec4(mix(vec3(7.0, 1.5, 0.16), vec3(14.0, 6.0, 1.6), smoothstep(0.55, 0.0, d)) * k, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function Y(m){const t=[],o=[],h=[];m.forEach(([c,s,v,S],y)=>{const i=t.length/3;for(const[b,e]of[[0,0],[1,0],[1,1],[0,1]])t.push(c+.56,s+e*1.6,v+(b-.5)*1.6),o.push(b,e,y,S);h.push(i,i+1,i+2,i,i+2,i+3)});const l=new r.BufferGeometry;l.setAttribute("position",new r.Float32BufferAttribute(t,3)),l.setAttribute("q",new r.Float32BufferAttribute(o,4)),l.setIndex(h);const n=new r.Mesh(l,new r.ShaderMaterial({side:r.DoubleSide,uniforms:{uTime:A.uTime},vertexShader:"attribute vec4 q; varying vec4 vQ; void main(){ vQ = q; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }",fragmentShader:`uniform float uTime; varying vec4 vQ;
void main(){ float s = vQ.z * 3.7, f = 0.72 + 0.16 * sin( uTime * 7.0 + s ) + 0.12 * sin( uTime * 17.0 + s * 2.3 ), x = vQ.x - 0.5 - 0.2 * sin( s );
  float low = exp( - vQ.y * 1.7 ) * ( 1.0 - 0.8 * x * x ), beam = 1.0 - 0.75 * smoothstep( 0.05, 0.02, abs( vQ.y - 0.55 - 0.25 * sin( s * 1.9 ) - ( vQ.x - 0.5 ) * 0.35 * cos( s ) ) );      
  gl_FragColor = vec4( mix( vec3( 1.0, 0.20, 0.03 ), vec3( 1.0, 0.46, 0.13 ), low ) * low * f * vQ.w * 2.6 * beam, 1.0 ); }`}));return n.frustumCulled=!1,n.castShadow=n.receiveShadow=!1,n}const q={x:.9,z:.436,half:8.2,wide:2.3};function H(m){const t=q.half,o=q.wide,h=[],l=[],n=[],c=54,s=u=>{const x=Math.floor(u*23),g=Math.sin(x*127.1)*43758.5453,F=g-Math.floor(g);return Math.abs(u)>.86?0:F<.22?-.75:F<.4?-.35:F>.86?.55:F*.12},v=u=>o*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),u>0?2.6:7)),.62)+.05,S=u=>.75+.55*Math.max(0,u)**2+s(u);for(let u=0;u<=c;u++){const x=u/c*2-1,g=v(x),F=S(x),E=[[-.72*g,-3.2,.1],[-g,F-.55,.55],[-g-.07,F-.5,.3],[-g-.05,F,1],[-g+.16,F,.8],[-g+.18,-.35,.25],[g-.18,-.35,.25],[g-.16,F,.8],[g+.05,F,1],[g+.07,F-.5,.3],[g,F-.55,.55],[.72*g,-3.2,.1]];for(const[L,P,B]of E){h.push(x*t,P,L);const V=.6+.4*Math.sin(x*41+P*9)*Math.sin(x*13+L);l.push(.03*B*(1+.9*V),.024*B*(1+.35*V),.022*B)}if(u<c)for(let L=0;L<11;L++){const P=u*12+L,B=P+12;n.push(P,B,P+1,B,B+1,P+1)}}const y=new r.BufferGeometry;y.setAttribute("position",new r.Float32BufferAttribute(h,3)),y.setAttribute("color",new r.Float32BufferAttribute(l,3)),y.setIndex(n),y.computeVertexNormals();const i=new r.Group;i.add(new r.Mesh(y,new r.MeshStandardMaterial({vertexColors:!0,roughness:.62,metalness:.25,side:r.DoubleSide})));const b=[],e=(u,x,g=.1,F=g)=>b.push([u,x,g,F]);for(let u=0;u<9;u++){const x=-5.2+u*1.25,g=[1.9,1.5,2.3,2.2,.9,2.1,1.3,1.8,1.1][u],F=v(x/t)-.2;e([x,0,-F],[x+.05,g,-F+.15+g*.12],.09),u%3!==1&&e([x,0,F],[x-.06,g*.8,F-.1-g*.1],.09),(u===2||u===3)&&e([x+.05,g,-F+.45],[x-.06,g*.8,F-.3],.08)}const a=-6;for(const[u,x,g]of[[a,-1.1,3.3],[a,1.1,3.2],[a+2.3,-1.1,3.3],[a+2.3,1.1,1.4]])e([u,-.2,x],[u+(g<2?.3:.04),g,x],.15);e([a-.3,3.4,0],[a+2.7,2.95,.1],.12,2.7),e([a,1.3,-1.15],[a+2.3,1.3,-1.15],.9,.07),e([a,.5,1.15],[a+1.2,.5,1.15],1,.07),e([a-.05,.7,-1.1],[a-.05,.7,1.1],1.4,.07),e([a+1,3.2,-.5],[a+.8,6.3,-.75],.08),e([a+.87,5.3,-1.4],[a+.87,5.2,.1],.05),e([4.6,.8,.2],[5.6,4.6,-.5],.1),e([1,-.1,-1.6],[3.8,1.6,1.3],.16),e([-1.6,-.1,1.5],[-.2,1.2,-1.7],.13);const f=new r.InstancedMesh(new r.BoxGeometry(1,1,1),new r.MeshStandardMaterial({color:394501,roughness:.8,metalness:.1}),b.length),M=new r.Matrix4,p=new r.Vector3,z=new r.Vector3,d=new r.Vector3,T=new r.Vector3,w=new r.Vector3;return b.forEach(([u,x,g,F],E)=>{p.set(...u),z.set(...x),d.subVectors(z,p);const L=d.length();d.normalize(),w.set(0,0,1),Math.abs(d.z)>.9&&w.set(1,0,0),T.crossVectors(w,d).normalize(),w.crossVectors(d,T),M.makeBasis(d.multiplyScalar(L),T.multiplyScalar(g),w.multiplyScalar(F)).setPosition(p.add(z).multiplyScalar(.5)),f.setMatrixAt(E,M)}),i.add(f),i.position.set(m.x,-.15,m.z),i.rotation.set(.07,-Math.atan2(q.z,q.x),.055,"YXZ"),i.traverse(u=>{u.castShadow=!1,u.frustumCulled=!0}),i}const $=30;function X(m,t){const o=[],h=[],l=[];m.forEach((s,v)=>{const S=s.w*.82,y=s.w*t.h/t.w*1.15*s.tall,i=Math.atan2(-s.x,4-s.z),b=Math.cos(i)*S/2,e=-Math.sin(i)*S/2,a=o.length/3;for(const[f,M]of[[0,0],[1,0],[1,1],[0,1]])o.push(s.x+(f*2-1)*b,s.y+M*y,s.z+(f*2-1)*e),h.push(f,M,v);l.push(a,a+1,a+2,a,a+2,a+3)});const n=new r.BufferGeometry;n.setAttribute("position",new r.Float32BufferAttribute(o,3)),n.setAttribute("q",new r.Float32BufferAttribute(h,3)),n.setIndex(l);const c=new r.Mesh(n,new r.ShaderMaterial({side:r.DoubleSide,uniforms:{uTime:A.uTime,uFlick:A.uFlick},vertexShader:"attribute vec3 q; varying vec3 vQ; void main(){ vQ = q; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }",fragmentShader:`uniform float uTime, uFlick; varying vec3 vQ;
void main(){ float t = uTime * 2.3 + vQ.z * 7.0, x = vQ.x + 0.07 * sin( vQ.y * 9.0 - t * 3.0 ) + 0.04 * sin( vQ.y * 21.0 - t * 5.0 );
  float top = 0.42 + 0.26 * sin( x * 11.0 + t ) * sin( x * 5.0 - t * 0.7 ) + 0.16 * sin( x * 23.0 - t * 1.9 ), side = smoothstep( 0.0, 0.42, x ) * smoothstep( 1.0, 0.58, x );
  float k = smoothstep( top + 0.10, top - 0.30, vQ.y ) * side; if ( k < 0.03 ) discard;
  gl_FragColor = vec4( mix( vec3( 1.0, 0.18, 0.03 ), vec3( 1.0, 0.36, 0.08 ), k ) * k * ( 4.0 + 3.0 * uFlick ), 1.0 ); }`}));return c.layers.set($),c.frustumCulled=!1,c.castShadow=c.receiveShadow=!1,c}class ie{constructor(t,o,h){this.t=0,this.flicker=.6,this.sites=o,this.slots=[],this.plume=new U(t,"plume",Math.max(1,o.length*2),{flame:!0,glow:1.7,town:2.3,dens:3.6,fogK:.5,soft:1.2,pull:6,order:10,near:[3,8]}),this.fire=new U(t,"fire",64,{flame:!0,glow:1.2,fogK:.35,soft:.8,order:11,near:[3,8]}),this.inside=new U(t,"fire",32,{flame:!0,glow:1.2,fogK:.35,soft:.8,order:9,near:[3,8]}),o.forEach((i,b)=>{const e=i.s||1,a=i.y??(h?1.1:0),f=this.plume.S,M=(z,d,T,w,u,x)=>this.plume.spawn({x:z,y:d,z:T,w:f.w*w,h:f.h*w,anchor:0,up:1,life:1e9,frame:x,rate:4.2/Math.sqrt(w),r:.25,g:.25,b:.26,heat:1,flip:u,side:u?.14:-.14,fin:.01,fout:0}),p=(z,d,T,w,u=1,x=0,g=1)=>this.slots.push({x:z,y:d,z:T,w,heat:u,foot:x,tall:g,t:-Math.random()*3,side:1,sheet:this.fire});if(h&&b===0){M(i.x+1.2,.6,i.z,1,1,0),p(i.x+3.2,14.6,i.z-2.6,8.2,1),p(i.x+3,14.8,i.z+3,6.4,.95);const z=(T,w)=>[i.x+2,4.6+w*3.1,i.z-3.8+T*2.55],d=[[0,3,2.3,1.5],[1,3,3.1,1.9],[3,2,2.6,2.2],[1,2,1.9,1.3],[2,1,3.2,1.9],[0,1,1.8,1.7],[3,0,2.9,1.7]];for(const[T,w,u,x]of d){const[g,F,E]=z(T,w);p(g,F+.05,E,u,.9,.3,x),this.slots.at(-1).sheet=this.inside}t.add(this.rooms=Y([...d,[3,3],[2,3],[0,2],[3,1],[1,0],[2,0]].map(([T,w,u])=>[...z(T,w),u?1:.35+.35*Math.random()]))),p(i.x+.9,-.3,i.z-1.6,8,1),p(i.x+.5,-.3,i.z+2.2,6,1),p(i.x+.1,-.3,i.z-.2,3.6,.9)}else if(i.wreck){t.add(this.wreck=H(i));const z=(d,T,w,u,x)=>p(i.x+q.x*d-q.z*T,-.4+d*.05,i.z+q.z*d+q.x*T,w,u,.5,x);M(i.x+4,-.4,i.z,.85*e,0,31),z(-2.4,-.3,6.4,1,1.05),z(1.4,-.5,8,1,1.75),z(4.9,-.2,5.2,.95,.9),z(-5.4,-.4,3.6,.95,1.3),z(2.6,.5,4,.9,.7)}else M(i.x+.6*e,a-.4,i.z,.85*e,1,31),p(i.x,a-.3,i.z-1.8*e,6.4*e),p(i.x-.4,a-.3,i.z+2*e,5*e,.95),p(i.x-.9,a-.3,i.z+.3,3.4*e)}),t.add(this.inWater=X(this.slots,this.fire.S));const l=620,n=new r.InstancedBufferGeometry,c=new r.PlaneGeometry(1,1),s=new Float32Array(l*4);for(let i=0;i<s.length;i++)s[i]=Math.random();n.index=c.index,n.setAttribute("position",c.attributes.position),n.setAttribute("uv",c.attributes.uv),n.setAttribute("seed",new r.InstancedBufferAttribute(s,4)),n.instanceCount=l;const v=o[0]||{x:31,y:6,z:-41},S=h?14:(v.y??0)+1;this.px={value:new r.Vector2(1920,1080)};const y=this.embers=new r.Mesh(n,new r.ShaderMaterial({uniforms:{uTime:A.uTime,uSite:{value:new r.Vector3(v.x,S,v.z)},uPx:this.px},vertexShader:Z,fragmentShader:O,transparent:!0,depthWrite:!1,blending:r.AdditiveBlending,side:r.DoubleSide}));y.frustumCulled=!1,y.renderOrder=14,y.userData.fx=y.userData.noReflect=!0,y.onBeforeRender=i=>{const b=i.getRenderTarget();b?this.px.value.set(b.width,b.height):i.getDrawingBufferSize(this.px.value)},t.add(y)}update(t,o,h){this.t+=t;const l=this.t;A.uTime.value=l;const n=.6+.13*Math.sin(l*2.3+Math.sin(l*.9)*2)+.1*Math.sin(l*5.9+1.7*Math.sin(l*1.7))+.09*Math.sin(l*13.7+2*Math.sin(l*3.1))+.05*Math.sin(l*27.1);this.flicker=A.uFlick.value=Math.min(1,Math.max(0,n));const c=this.fire.S;for(const s of this.slots){if(s.t-=t,s.t>0)continue;const v=3.4+Math.random()*1.6;s.t+=v-1.1,s.t<0&&(s.t=v-1.1),s.side=-s.side;const S=s.w*(.88+Math.random()*.26),y=24*Math.min(1.1,.55+1.1/Math.sqrt(s.w));s.sheet.spawn({x:s.x,y:s.y,z:s.z+(Math.random()-.5)*.1*s.w,w:S,h:S*c.h/c.w*(.88+Math.random()*.3)*s.tall,anchor:.02,up:1,life:v,frame:Math.random()*64,rate:y,r:.16,g:.14,b:.13,heat:s.heat,floor:s.foot,flip:Math.random()<.5,rot:.03+Math.random()*.1,fin:1.1,fout:1.1/v})}this.plume.update(t,h),this.fire.update(t,h),this.inside.update(t,h)}}export{D as FRAME,ie as Fire,$ as MIRROR_ONLY,j as SOFT,U as Sheet,A as U,q as WRECK,N as beforeDraw,K as lampsAt,ee as loadSheets,te as useLights};
