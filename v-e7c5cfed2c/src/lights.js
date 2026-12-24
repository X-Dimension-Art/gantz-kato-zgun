import*as f from"three";import{POCKET as z,POCKET_TIER as A}from"./phone.js";import{uSpot as I,uSpotK as $,WET_V as O,WET_V2 as N,WET_F as W,WET_MAP as q,WET_R as j}from"./wet.js";import{installWhole as X}from"./whole.js";const l=f.ShaderChunk,Z=new URLSearchParams(location.search).has("shot"),U=d=>`vec3(${d.map(i=>i.toFixed(5)).join(",")})`,x={cool:[.0165,.0188,.0242],warm:[.027,.0158,.0115],density:.01,low:.046,height:4.2,start:8,max:.88};function J(d){l.fog_pars_vertex=`
#ifdef USE_FOG
  varying vec3 vFogRay;
#endif`,l.fog_vertex=`
#ifdef USE_FOG
  vFogRay = mvPosition.xyz * mat3( viewMatrix );
#endif`,l.fog_pars_fragment=`
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vFogRay;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  vec4 streetHaze( vec3 ray ) {
    float len = length( ray ); vec3 rd = ray / max( len, 1e-4 );
    float d = max( 0.0, len - ${x.start.toFixed(2)} );
    float y0 = max( cameraPosition.y, 0.0 ), y1 = max( cameraPosition.y + ray.y, 0.0 );
    float H = ${x.height.toFixed(2)}, dy = y1 - y0;
    float layer = abs( dy ) < 0.02 ? exp( - y0 / H ) : H * ( exp( - y0 / H ) - exp( - y1 / H ) ) / dy;
    #ifdef FOG_EXP2
      float k = fogDensity;
    #else
      float k = ${x.density.toFixed(5)};
    #endif
    float amount = min( 1.0 - exp( - d * ( k + ${x.low.toFixed(4)} * layer ) ), ${x.max.toFixed(2)} );
    float w = max( 0.0, dot( normalize( rd.xz + vec2( 1e-4 ) ), vec2( ${d.x.toFixed(4)}, ${d.z.toFixed(4)} ) ) );
    vec3 c = mix( ${U(x.cool)}, ${U(x.warm)}, pow( w, 14.0 ) * 0.7 );
    c *= 1.0 + 1.7 * exp( - max( rd.y, 0.0 ) * 6.0 );      
    return vec4( c, amount );
  }
#endif`,l.fog_fragment=`
#ifdef USE_FOG
  vec4 hz = streetHaze( vFogRay );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, hz.rgb, hz.a );
#endif`}function Q(){if(l.shadowmap_pars_fragment.includes("getShadowOld"))return;const d=`float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    shadowCoord.xyz /= shadowCoord.w;
    vec2 e = min( shadowCoord.xy, 1.0 - shadowCoord.xy );
    float edge = smoothstep( 0.0, 0.06, min( e.x, e.y ) );
    if ( edge <= 0.0 || shadowCoord.z > 1.0 ) return 1.0;
    float z = shadowCoord.z + shadowBias;
    float a0 = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
    float texel = 1.0 / shadowMapSize.x;
    float search = clamp( shadowRadius * 0.12, texel * 2.5, 0.016 );
    float zb = 0.0, nb = 0.0;
    for ( int i = 0; i < 6; i ++ ) {
      float fi = float( i ), r = sqrt( ( fi + 0.5 ) / 6.0 ) * search, a = fi * 2.3999632 + a0;
      float d = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + r * vec2( cos( a ), sin( a ) ) ) );
      if ( d < z ) { zb += d; nb += 1.0; }
    }
    if ( nb < 0.5 ) return 1.0;
    float pen = clamp( ( z - zb / nb ) * shadowRadius, texel * 1.3, 0.016 );
    float lit = 0.0;
    for ( int i = 0; i < 12; i ++ ) {
      float fi = float( i ), r = sqrt( ( fi + 0.5 ) / 12.0 ) * pen, a = fi * 2.3999632 + a0;
      lit += step( z, unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + r * vec2( cos( a ), sin( a ) ) ) ) );
    }
    return mix( 1.0, lit / 12.0, shadowIntensity * edge );
  }
  vec2 cubeToUV(`,i=`float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    shadowCoord.xyz /= shadowCoord.w;
    vec2 e = min( shadowCoord.xy, 1.0 - shadowCoord.xy );
    float edge = smoothstep( 0.0, 0.06, min( e.x, e.y ) );
    if ( edge <= 0.0 || shadowCoord.z > 1.0 ) return 1.0;
    float z = shadowCoord.z + shadowBias;
    vec2 d = 1.0 / shadowMapSize, t = shadowCoord.xy * shadowMapSize - 0.5, f = fract( t ), c = ( floor( t ) + 0.5 ) * d;
    float a = step( z, unpackRGBAToDepth( texture2D( shadowMap, c ) ) ), b = step( z, unpackRGBAToDepth( texture2D( shadowMap, c + vec2( d.x, 0.0 ) ) ) ), g = step( z, unpackRGBAToDepth( texture2D( shadowMap, c + vec2( 0.0, d.y ) ) ) ), h = step( z, unpackRGBAToDepth( texture2D( shadowMap, c + d ) ) );
    return mix( 1.0, mix( mix( a, b, f.x ), mix( g, h, f.x ), f.y ), shadowIntensity * edge );
  }
  vec2 cubeToUV(`;l.shadowmap_pars_fragment=l.shadowmap_pars_fragment.replace("float getShadow(","float getShadowOld(").replace("vec2 cubeToUV(",z?i:d)}const P=new WeakSet,Y=d=>{d.uniforms.uSpot=I,d.uniforms.uSpotK=$,d.vertexShader=d.vertexShader.replace("#include <common>",O).replace("#include <begin_vertex>",N),d.fragmentShader=d.fragmentShader.replace("#include <common>",W).replace("#include <map_fragment>",q).replace("#include <roughnessmap_fragment>",j)};function ee(){if(l.lights_fragment_begin.includes("FIGHTER"))return;l.lights_pars_begin=l.lights_pars_begin.replace("max( pow( lightDistance, decayExponent ), 0.01 )","max( pow( lightDistance, decayExponent ), 0.9 )"),l.lights_pars_begin+=`
#ifdef FIGHTER
  uniform vec3 fighterDir[ 3 ];
  uniform vec3 fighterCol[ 3 ];
  uniform vec4 fighterK;
  uniform vec4 fighterLamp;
#endif`;const d=i=>`directLight.direction = ( viewMatrix * vec4( fighterDir[ ${i} ], 0.0 ) ).xyz; directLight.color = fighterCol[ ${i} ] * fEdge;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`;l.lights_fragment_begin=l.lights_fragment_begin.replace("#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )",`
#if defined( FIGHTER ) && defined( RE_Direct )
  directLight.visible = true;
  vec3 fSpec = reflectedLight.directSpecular; float fRough = material.roughness;
  material.roughness = max( fRough, fighterK.w );
  vec3 fTo = ( viewMatrix * vec4( fighterLamp.xyz, 1.0 ) ).xyz - geometryPosition;             
  vec3 fUp = viewMatrix[ 1 ].xyz; fTo -= fUp * dot( fTo, fUp ) * 0.72;   
  directLight.direction = normalize( fTo ); float fFall = min( 1.5, fighterLamp.w / ( dot( fTo, fTo ) + 0.12 * fighterLamp.w ) ); directLight.color = fighterCol[ 0 ] * fFall * min( 1.0, fFall * 1.35 );
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  reflectedLight.directSpecular = mix( fSpec, reflectedLight.directSpecular, fighterK.z );
  float fEdge = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ); fEdge = ( 0.12 + 1.6 * fEdge * fEdge ) * ( 1.0 - 0.85 * smoothstep( 0.5, 0.95, dot( geometryNormal, fUp ) ) );   
  material.roughness = max( fRough, 0.42 ); vec3 fDif = reflectedLight.directDiffuse; fSpec = reflectedLight.directSpecular;
  ${d(1)}
  ${d(2)}
  vec3 fD = reflectedLight.directDiffuse - fDif, fS = reflectedLight.directSpecular - fSpec; float fTop = max( max( fD.r + fS.r, fD.g + fS.g ), fD.b + fS.b ), fHold = 1.0 / ( 1.0 + fTop / fighterDir[ 0 ].x );   
  reflectedLight.directDiffuse = fDif + fD * fHold; reflectedLight.directSpecular = fSpec + fS * fHold;
  material.roughness = fRough;
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )`),l.lights_fragment_maps+=`
#if defined( FIGHTER ) && defined( RE_IndirectSpecular )
  radiance *= fighterK.x; iblIrradiance *= fighterK.y;
#endif`}function G(d,i,s){d.traverse(a=>{if(a.material)for(const e of Array.isArray(a.material)?a.material:[a.material]){if(!e.isMeshStandardMaterial||P.has(e))continue;P.add(e);const h=e.onBeforeCompile,n=e.customProgramCacheKey,o=n!==f.Material.prototype.customProgramCacheKey;e.defines={...e.defines||{},FIGHTER:""};const c=s&&a.isSkinnedMesh;e.onBeforeCompile=function(t,r){h.call(this,t,r),c&&Y(t),t.uniforms.fighterDir=i.dir,t.uniforms.fighterCol=i.col,t.uniforms.fighterK=i.k,t.uniforms.fighterLamp=i.lamp},e.customProgramCacheKey=()=>(o?n.call(e):h.toString())+"|fighter"+(c?"|wet":""),e.needsUpdate=!0}})}const B=(...d)=>({k:{value:new f.Vector4(...d)},lamp:{value:new f.Vector4(0,0,0,1)},dir:{value:[0,1,2].map(()=>new f.Vector3(0,1,0))},col:{value:[0,1,2].map(()=>new f.Vector3)}}),_={env:z?.62:.4,hemi:z?.42:.16,key:.95,lamp:70,sign:2,across:30},K={kato:{fill:[1.45,1.65,1.95],reach:2.4,high:2.3,cool:[8.5,12.5,18],edge:[8,8.4,9.5],side:.75,fire:.7},boss:{fill:[6.8,5.6,5.2],reach:2,high:3.6,cool:[3.1,4.7,7],edge:[3,2.4,2.2],side:1.5,fire:1,soft:.55}};class ae{constructor(i){this.scene=i,this.time=0,this._a=new f.Vector3,this._b=new f.Vector3,this._c=new f.Vector3}setup({arena:i,kato:s,boss:a,cam:e,fx:h}){const n=this.scene;Object.assign(this,{arena:i,kato:s,boss:a,cam:e,fx:h}),this.strip(n);const o=i.fireSites&&i.fireSites.length?i.fireSites:[{x:30,y:0,z:-34,s:5}];this.fires=o.map(t=>({p:new f.Vector3(t.x,(t.y||0)+(t.s||3)*.5,t.z),s:t.s||3})),this.fire=this.fires.reduce((t,r)=>r.s>t.s?r:t),this.fireDir=new f.Vector3(this.fire.p.x,0,this.fire.p.z).normalize(),J(this.fireDir),Q(),X(),ee(),n.fog=new f.FogExp2(1844014,x.density),n.environmentIntensity=_.env,this.hemi=new f.HemisphereLight(7041663,1315087,_.hemi),n.add(this.hemi),this.key=this._dir(13422808,_.key,new f.Vector3(.34,.6,-.72),2048,.085);const c=this.fires.reduce((t,r)=>t+r.s/Math.max(12,Math.hypot(r.p.x,r.p.z)),0);this.warm=this._dir(16748592,Math.min(.26,c*3.9),new f.Vector3(this.fireDir.x,.36,this.fireDir.z),1024,.11),this.warmBase=this.warm.intensity,this.pools=(z?[]:this._pickLamps()).map(t=>{const r=new f.PointLight(t.color,t.power,t.range,t.decay);return r.position.set(t.x,t.y,t.z),n.add(r),r}),z&&i.ground&&i.ground.lamps&&i.ground.lamps(this._pickLamps().sort((t,r)=>r.power-t.power)),this.air=this.pools.length?this.pools:this._pickLamps().map(t=>({position:new f.Vector3(t.x,t.y,t.z),color:new f.Color(t.color),intensity:t.power,distance:t.range,decay:t.decay})),this.uK=B(2.6,1,1,.5),this.uB=B(.35,.6,.45,.6),this.adoptFighters(),this.back=.16,this.update(0)}strip(i){const s=[];i.traverse(a=>{a.isLight&&s.push(a)});for(const a of s)a.removeFromParent();return s.length}sizes(i){this.every=i.every;for(const[s,a]of[[this.key,i.key],[this.warm,i.fire]]){const e=s.shadow;e.mapSize.x!==a&&(e.mapSize.set(a,a),s.userData.texel=24/a,e.map&&(e.map.dispose(),e.map=null),e.mapPass&&(e.mapPass.dispose(),e.mapPass=null),e.needsUpdate=!0)}}adoptFighters(){G(this.kato.root,this.uK),G(this.boss.root,this.uB,!0)}_dir(i,s,a,e,h){const n=new f.DirectionalLight(i,s),o=12,c=1,t=60;n.userData.dir=a.normalize(),n.castShadow=!(z&&e===1024);const r=n.shadow;return r.mapSize.set(e,e),Object.assign(r.camera,{left:-o,right:o,top:o,bottom:-o,near:c,far:t}),r.camera.updateProjectionMatrix(),r.radius=h*(t-c)/(o*2),r.bias=-6e-4,r.normalBias=.022,n.userData.texel=o*2/e,this.scene.add(n,n.target),n}_lamps(){const i=this.arena,s=i.city&&i.city.lamps;if(s&&s.length)return s.filter(e=>e.kind!=="fire");const a=i.legacy;return a?[...(a.lampZ||[]).map(e=>({x:-5.55,y:4.25,z:e,color:16762508,power:1,kind:"lamp"})),...(a.billboards||[]).map(e=>({x:e.x,y:e.y,z:e.z,color:e.c,power:e.w*e.h,kind:"sign"})),{x:-8.7,y:6,z:-6,color:14169210,power:40,kind:"sign"},{x:-8.7,y:8.2,z:11,color:2068432,power:40,kind:"sign"}]:[]}_pickLamps(){const i={lamp:[],sign:[]};for(const e of this._lamps()){if(Math.abs(e.z)>34)continue;const h=new f.Color(e.color),n=h.getHSL({});e.kind==="lamp"&&h.lerp(new f.Color(15000806),.6);const o=e.kind==="sign"||n.s>.55&&n.h>.18&&n.h<.97?"sign":"lamp",c=e.power||1;if(o==="sign"&&n.s<.3)continue;const t=i[o].find(r=>Math.hypot(r.x-e.x,r.y-e.y,r.z-e.z)<3.5);if(t){const r=c/(t.w+c);for(const m of["x","y","z"])t[m]+=(e[m]-t[m])*r;t.c.lerp(h,r),t.w+=c}else i[o].push({x:e.x,y:e.y,z:e.z,c:h,w:c})}const s=e=>Math.max(0,e.x-6.6,-7-e.x),a=[];for(const e of["lamp","sign"]){const h=i[e].map(o=>({...o,s:o.w/(30+s(o)**2)})).sort((o,c)=>c.s-o.s).slice(0,4),n=h.reduce((o,c)=>o+c.s,0)/(h.length||1);for(const o of h){const c=Math.min(1.5,Math.max(.6,o.s/n)),t=o.x>9;a.push(e==="lamp"?{x:Math.max(o.x,-7),y:Math.min(o.y,4.3),z:o.z,color:o.c,power:_.lamp*c,range:36,decay:2}:{x:t?12.5:Math.max(o.x,-8.7),y:Math.min(o.y,t?7:6.5),z:o.z*(t?.6:1),color:o.c,power:t?_.across*c*c:_.sign,range:t?22:10,decay:1.7})}}return a.length?a:[-14,0,14].map(e=>({x:-6,y:4.2,z:e,color:16762508,power:_.lamp,range:36,decay:2}))}_aim(i,s){const a=i.userData.dir,e=i.userData.texel,h=this._a.set(0,1,0).cross(a).normalize(),n=this._b.copy(a).cross(h),o=Math.round(s.dot(h)/e)*e,c=Math.round(s.dot(n)/e)*e,t=s.dot(a);i.target.position.set(0,0,0).addScaledVector(h,o).addScaledVector(n,c).addScaledVector(a,t),i.position.copy(i.target.position).addScaledVector(a,30),i.target.updateMatrixWorld(),i.updateMatrixWorld()}update(i){this.time+=i;const s=this.time,a=this.kato.pos,e=this.boss.pos,h=this._c.set(a.x,1.2,a.z);if(this.boss.root.visible){const p=e.x-a.x,u=e.z-a.z,y=Math.hypot(p,u)||1,g=Math.min(y/2,8.5)/y;h.x+=p*g,h.z+=u*g}if(this._aim(this.key,h),this._aim(this.warm,h),z){const p=this.key.shadow;p.autoUpdate=!1,this.drawn=(this.drawn|0)+1,(this.drawn%A.shadowEvery===0||i===0||!p.map)&&(p.needsUpdate=!0)}this.warm.shadow.autoUpdate=!1,this.turn=((this.turn||0)+1)%((this.every||2)*2),((this.every>2?this.turn%this.every===1:this.beat)||i===0||Z)&&(this.warm.shadow.needsUpdate=!0);const n=this.fx&&this.fx.flicker,o=n!==void 0?.82+.3*n:1+.07*Math.sin(s*5.1)+.05*Math.sin(s*11.7+1.3)+.03*Math.sin(s*23+.4);this.flicker=o,this.warm.intensity=this.warmBase*o,this._fighter(this.uK,a,o,K.kato),this.back+=((this.boss.phase===2?.7:.16)-this.back)*Math.min(1,i*2);const c=this.cam.position,t=Math.hypot(c.x-e.x,c.z-e.z)||1,r=this.boss.root.rotation.y,m=(Math.sin(r)*(c.x-e.x)+Math.cos(r)*(c.z-e.z))/t;this._fighter(this.uB,e,o,K.boss,f.MathUtils.lerp(this.back,1,f.MathUtils.smoothstep(m,-.6,.5)))}_fighter(i,s,a,e,h=1){const n=this.cam.position,o=this._a,c=i.dir.value,t=i.col.value,r=s.x-n.x,m=s.z-n.z,p=Math.hypot(r,m)||1,u=r/p,y=m/p,g=-y,v=u,L=this.key.userData.dir,w=Math.max(-1,Math.min(1,(L.x*g+L.z*v)*3)),k=e.reach;o.set(s.x+(-u-g*w*e.side)*k,e.high,s.z+(-y-v*w*e.side)*k),i.lamp.value.set(o.x,o.y,o.z,k*k),c[0].x=e.soft||1e3,t[0].set(...e.fill).multiplyScalar(h),o.set(u*.62+g*w*.95,.5,y*.62+v*w*.95).normalize(),c[1].copy(o),t[1].set(...e.cool),o.set(u*.62-g*w*.95,.38,y*.62-v*w*.95).normalize(),c[2].copy(o),t[2].set(...e.edge).multiplyScalar(.7+.3*a);let S=0,M=0,E=0;for(const D of this.arena.city&&this.arena.city.fireSites||[]){const H=D.x-s.x,V=D.z-s.z,b=Math.hypot(H,V)||1,R=D.s*D.s/(b*b+60);S+=H/b*R,M+=V/b*R,E+=R}const C=Math.hypot(S,M);if(!E||C<1e-5)return;S/=C,M/=C;const T=Math.min(1,E*300)*e.fire,F=(S*g+M*v)*w>0?1:2;o.set(S,.26,M).normalize(),c[F].lerp(o,.45*T).normalize(),t[F].lerp(o.set(29,11,3.2).multiplyScalar(a),.85*T)}}export{K as FIGHT,x as HAZE,ae as Lights,_ as STREET,ee as installFighterLight,J as installHaze,Q as installShadows};
