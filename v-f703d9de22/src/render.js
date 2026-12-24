import*as o from"three";import{Lights as K}from"./lights.js";import{MODELS as E}from"./models.js";import{BROKEN as U}from"./whole.js";import{PHONE as O}from"./assets.js";import{MOVER_PARS as G,Movers as N,DOF as L,Focus as V}from"./blur.js";import{PHONEISH as j,POCKET as _,POCKET_TIER as W,Pace as H,pocketScene as I,pocketFrame as Z}from"./phone.js";import{hold as Y,prepare as $,lateStep as X,lateAdd as J}from"./phoneLoad.js";const z=new URLSearchParams(location.search).has("shot"),M={low:{q:0,scene:1120*630,out:1600*900,samples:0,floor:.6,key:1024,fire:512,every:6,mirror:[.24,300],aoDirs:2},auto:{q:1,scene:1792*1008,out:2560*1500,samples:4,floor:.65,key:2048,fire:1024,every:2,mirror:[.38,720],aoDirs:3},high:{q:2,scene:2560*1440,out:3840*2160,samples:4,floor:.8,key:3072,fire:1536,every:2,mirror:[.6,1280],aoDirs:3}},Q=!/[?&]light=0/.test(location.search);let b=null;const ee=[36096];function te(v,s){if(b!==null)return b;if(b=Q&&v.extensions.has("EXT_color_buffer_float"),!b)return!1;const t=v.getContext(),e=v.getRenderTarget();for(const a of[s,0]){const r=new o.WebGLRenderTarget(4,4,{type:o.HalfFloatType,samples:a,depthBuffer:!1});r.texture.format=o.RGBFormat,r.texture.internalFormat="R11F_G11F_B10F",v.setRenderTarget(r),b=b&&t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE,v.setRenderTarget(e),r.dispose()}return b}let R=!1;const q=v=>j&&v!=="high"?W:v==="auto"||!M[v]?O||R?M.low:M.auto:M[v],B={exposure:1.08,ao:1,contact:.6,bloom:.065,bloomStart:1.5,shadows:[1,1,1.01],lights:[1.02,1,.98],saturation:.97,black:[.002,.003,.006],sharpen:.35,grain:.022,vignette:.16},ae="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }",se=`
precision highp float; varying vec2 vUv;
float ign( vec2 p ){ return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
float luma( vec3 c ){ return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }
`,ie="vec2 at( vec2 u, vec2 s, vec2 t ){ return clamp( u * s, t * 0.5, s - t * 0.5 ); }",w=(v,s,t={})=>new o.ShaderMaterial({vertexShader:ae,fragmentShader:se+ie+v,uniforms:s,depthTest:!1,depthWrite:!1,toneMapped:!1,...t}),h=v=>({value:v}),re="uniform sampler2D tDepth; void main(){ gl_FragColor = vec4( texelFetch( tDepth, ivec2( gl_FragCoord.xy ) * 2, 0 ).r, 0.0, 0.0, 1.0 ); }",oe=`
uniform sampler2D tDepth; uniform vec2 uS, uT, uProj; uniform vec2 uNF; uniform vec3 uKey; uniform float uFrame;
float linZ( float d ){ return uNF.x * uNF.y / ( uNF.y - d * ( uNF.y - uNF.x ) ); }
vec3 posAt( vec2 u ){ float z = linZ( texture2D( tDepth, at( u, uS, uT ) ).r ); return vec3( ( u * 2.0 - 1.0 ) * uProj * z, - z ); }
void main(){
  float d0 = texture2D( tDepth, at( vUv, uS, uT ) ).r;
  float z = linZ( d0 );
  if ( z > 70.0 ) { gl_FragColor = vec4( 1.0, 1.0, 1.0, 1.0 ); return; }
  vec3 p = posAt( vUv ); vec2 px = uT / uS;
  vec3 r = posAt( vUv + vec2( px.x, 0.0 ) ), l = posAt( vUv - vec2( px.x, 0.0 ) ), t = posAt( vUv + vec2( 0.0, px.y ) ), b = posAt( vUv - vec2( 0.0, px.y ) );
  vec3 dx = abs( r.z - p.z ) < abs( p.z - l.z ) ? r - p : p - l, dy = abs( t.z - p.z ) < abs( p.z - b.z ) ? t - p : p - b;
  vec3 n = normalize( cross( dx, dy ) ), V = normalize( - p );
  p += n * z * 0.0016;
  float a0 = ign( gl_FragCoord.xy ), j = fract( a0 * 7.31 + 0.37 ), occ = 0.0;
  const float R = 0.95;
  vec2 rad = R / ( uProj * z ) * 0.5; float cap = min( 1.0, 0.16 / rad.y ); rad *= cap;
  for ( int i = 0; i < DIRS; i ++ ) {
    float a = ( float( i ) + a0 ) * 3.1415927 / float( DIRS ); vec2 dir = vec2( cos( a ), sin( a ) ) * rad;
    for ( int s = 0; s < 2; s ++ ) {
      float h = 0.0, side = s == 0 ? 1.0 : -1.0;
      for ( int k = 0; k < 4; k ++ ) {
        float q = ( float( k ) + 0.25 + j * 0.75 ) / 4.0; q *= q;
        vec3 v = posAt( vUv + dir * side * q ) - p; float L = length( v );
        float w = clamp( 1.0 - L * L / ( R * R ), 0.0, 1.0 );
        h = max( h, dot( v, n ) / max( L, 1e-4 ) * w );
      }
      occ += h * ( 1.35 - 0.35 * h );
    }
  }
  float ao = clamp( 1.0 - occ / float( 2 * DIRS ), 0.0, 1.0 ); ao = pow( ao, 1.7 );
  
  float c = 0.0;
  if ( z < 26.0 && dot( n, uKey ) > 0.05 ) {
    float reach = 0.32;
    for ( int k = 0; k < 8; k ++ ) {
      vec3 q = p + uKey * reach * ( float( k ) + 0.3 + j * 0.7 ) / 8.0;
      vec2 u = ( q.xy / ( uProj * - q.z ) ) * 0.5 + 0.5;
      if ( u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ) break;
      float dz = - q.z - linZ( texture2D( tDepth, at( u, uS, uT ) ).r );
      if ( dz > 0.012 + z * 0.0012 && dz < 0.30 ) { c = 1.0 - float( k ) / 10.0; break; }
    }
    c *= smoothstep( 26.0, 14.0, z );
  }
  float far = smoothstep( 34.0, 70.0, z );
  gl_FragColor = vec4( mix( ao, 1.0, far ), 1.0 - c, clamp( z / 70.0, 0.0, 1.0 ), 1.0 );
}`,ue=`
uniform sampler2D tMap; uniform vec2 uS, uT, uDir;
void main(){
  vec3 c = texture2D( tMap, at( vUv, uS, uT ) ).rgb; vec2 s = c.rg; float w = 1.0, z = c.b;
  for ( int i = -3; i <= 3; i ++ ) { if ( i == 0 ) continue;
    vec3 v = texture2D( tMap, at( vUv + uDir * float( i ) * uT / uS, uS, uT ) ).rgb;
    float k = exp( - abs( v.b - z ) * 70.0 / ( 0.03 + z * 1.2 ) ) * ( 1.0 - abs( float( i ) ) * 0.16 ); s += v.rg * k; w += k; }
  gl_FragColor = vec4( s / w, z, 1.0 );
}`,ne=`
uniform sampler2D tMap; uniform vec2 uS, uT; uniform float uStart;
${U}
vec3 tap( vec2 o ){ vec4 p = vec4( texture2D( tMap, at( vUv + o * uT / uS, uS, uT ) ).rgb, 0.0 ); vec3 c = broken( p ) ? vec3( 0.0 ) : min( p.rgb, vec3( 24.0 ) ); float l = luma( c ), k = max( 0.0, l - uStart ); k = k * k / ( k + 0.8 ); return c * k / max( l, 1e-3 ) ; }
void main(){ vec3 s = vec3( 0.0 ); float w = 0.0;
  for ( int i = 0; i < 4; i ++ ) { vec2 o = vec2( i < 2 ? -1.0 : 1.0, ( i == 0 || i == 2 ) ? -1.0 : 1.0 ) * 1.5; vec3 c = tap( o ); float k = 1.0 / ( 1.0 + luma( c ) ); s += c * k; w += k; }
  vec3 c = tap( vec2( 0.0 ) ); float k = 1.0 / ( 1.0 + luma( c ) ); s += c * k; w += k;
  gl_FragColor = vec4( s / w, 1.0 ); }`,le=`
uniform sampler2D tMap; uniform vec2 uS, uT;
vec3 t( float x, float y ){ return texture2D( tMap, at( vUv + vec2( x, y ) * uT / uS, uS, uT ) ).rgb; }
void main(){ gl_FragColor = vec4( t( 0.0, 0.0 ) * 0.25 + ( t( -1.0, -1.0 ) + t( 1.0, -1.0 ) + t( -1.0, 1.0 ) + t( 1.0, 1.0 ) ) * 0.125 + ( t( -2.0, 0.0 ) + t( 2.0, 0.0 ) + t( 0.0, -2.0 ) + t( 0.0, 2.0 ) ) * 0.0625, 1.0 ); }`,ce=`
uniform sampler2D tMap; uniform vec2 uS, uT; uniform float uGain;
vec3 t( float x, float y ){ return texture2D( tMap, at( vUv + vec2( x, y ) * uT / uS, uS, uT ) ).rgb; }
void main(){ gl_FragColor = vec4( uGain * ( t( 0.0, 0.0 ) * 0.25 + ( t( -1.0, 0.0 ) + t( 1.0, 0.0 ) + t( 0.0, -1.0 ) + t( 0.0, 1.0 ) ) * 0.125 + ( t( -1.0, -1.0 ) + t( 1.0, -1.0 ) + t( -1.0, 1.0 ) + t( 1.0, 1.0 ) ) * 0.0625 ), 1.0 ); }`,A=`
uniform sampler2D tMap, tAO, tBloom, tDepth; uniform vec2 uS, uT, uSA, uTA, uSB, uTB, uProj, uNF; uniform mat4 uCam;
uniform vec4 uWave[ 2 ], uPress[ 2 ], uPressK[ 2 ], uKeepN, uKeepC; uniform vec2 uWaveK; uniform float uExp, uAO, uContact, uBloom, uSat; uniform vec3 uLo, uHi, uBlack; uniform vec4 uGlowP[ 3 ]; uniform vec3 uGlowC[ 3 ]; uniform int uDebug;
uniform sampler2D tDof; uniform vec4 uFoc;
#ifdef POCKET
uniform float uGrain, uVig, uSeed, uKeen; uniform vec2 uBare;
float hash( vec2 p ){ vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
#endif
float linZ( float d ){ return uNF.x * uNF.y / ( uNF.y - d * ( uNF.y - uNF.x ) ); }
${G}
#ifdef POCKET
vec3 tap( vec2 u ){ vec3 s = texture2D( tMap, at( clamp( u, 0.001, 0.999 ), uS, uT ) ).rgb; return s / ( 1.0 + luma( s ) ); }
#endif

vec3 film( vec3 x ){ x *= 0.86; return clamp( ( x * ( 2.43 * x + 0.03 ) ) / ( x * ( 2.13 * x + 0.62 ) + 0.13 ), 0.0, 1.0 ); }
vec3 srgb( vec3 c ){ return mix( c * 12.92, 1.055 * pow( c, vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) ); }
float h1( float p ){ p = fract( p * 0.1031 ); p *= p + 33.33; return fract( p * ( p + p ) ); }
float n1( float p ){ float i = floor( p ), f = p - i; return mix( h1( i ), h1( i + 1.0 ), f * f * ( 3.0 - 2.0 * f ) ); }
float n2( vec2 p ){ float i = floor( p.y ), f = p.y - i; return mix( n1( p.x + i * 17.13 ), n1( p.x + i * 17.13 + 17.13 ), f * f * ( 3.0 - 2.0 * f ) ); }




float pressed( inout vec3 c, vec3 ray, vec3 rd, float T ){
  float all = 0.0, len = length( ray ); vec3 up = vec3( uCam[ 0 ].y, uCam[ 1 ].y, uCam[ 2 ].y ), at0 = uCam[ 3 ].xyz + rd * T;
  if ( uKeepC.w > 0.0 && abs( dot( at0.xz, uKeepN.xz ) - uKeepN.w ) < 0.2 && distance( at0, uKeepC.xyz ) < uKeepC.w ) return 0.0;      
  for ( int i = 0; i < 2; i ++ ) { vec4 K = uPressK[ i ]; if ( K.x <= 0.0 ) continue; vec4 P = uPress[ i ];
    float t = K.z, live = K.x * ( 1.0 - smoothstep( 0.20, 0.50, t ) ), flatY = 1.0 - smoothstep( 0.25, 0.6, abs( at0.y - P.y ) ), d = distance( at0.xz, P.xz );
    
    if ( flatY > 0.0 && P.y > -1.0 && T < 60.0 ) {
      float a = atan( at0.z - P.z, at0.x - P.x ) * 3.0, go = max( t - 0.12, 0.0 ), R1 = 1.9 + 8.5 * ( 1.0 - exp( -3.4 * go ) ) + 0.5 * ( n1( a * 1.7 + 30.0 ) - 0.5 ), q = ( d - R1 ) / ( 0.30 + 0.9 * go ), k = K.x * flatY * smoothstep( 0.10, 0.15, t ) * exp( -4.6 * go );
      c *= 1.0 - 0.62 * k * exp( - q * q * 1.6 ) * ( 0.55 + 0.45 * n1( a * 5.0 ) ); c += ( c * 0.75 + vec3( 0.010 ) ) * k * exp( - ( q + 1.5 ) * ( q + 1.5 ) );
      c *= 1.0 - 0.60 * K.x * flatY * smoothstep( 2.6, 0.4, d ) * smoothstep( 0.0, 0.11, t ) * ( 1.0 - smoothstep( 0.16, 0.30, t ) ); }
    if ( live <= 0.004 ) continue;
    float r = P.w; vec2 o = uCam[ 3 ].xz - P.xz; float A = max( dot( rd.xz, rd.xz ), 1e-4 ), rA = sqrt( A ), B = dot( o, rd.xz ) / A, side = ( o.x * rd.z - o.y * rd.x ) / rA, q = abs( side ) / r; if ( q >= 1.0 ) continue;
    float e = 1.0 - q * q, hf = sqrt( e * r * r / A ), t0 = max( - B - hf, 0.0 ), t1 = - B + hf; if ( t1 <= 0.05 || T <= t0 ) continue;
    float tm = min( - B, T ), y = uCam[ 3 ].y + rd.y * max( tm, 0.1 ), fine = max( fwidth( side ), 1e-4 ), sd = side + float( i ) * 13.7;
    
    float la = n1( sd * 3.1 + 40.0 ), lb = mix( 0.5, n1( sd * 10.0 + 7.0 ), smoothstep( 0.10, 0.03, fine ) ), lc = mix( 0.5, n1( sd * 31.0 ), smoothstep( 0.032, 0.010, fine ) ), lane = la * 0.40 + lb * 0.36 + lc * 0.24, mid = e * e;
    float w = live * smoothstep( 0.0, 0.62, e ) * smoothstep( 0.34, 0.95, ( min( T, t1 ) - t0 ) / max( t1 - t0, 0.01 ) ) * smoothstep( -0.1, 1.1, y - P.y ) * smoothstep( -1.5, 3.0, y - K.y + 5.0 * ( lane - 0.5 ) ) * ( 1.0 - 0.75 * all ); if ( w <= 0.004 ) continue;
    float zm = max( tm / len, 0.4 ), reach = min( zm * 0.34, 3.4 ) * mix( 0.12, 1.75, lane ) * ( 0.10 + 0.90 * mid ) * smoothstep( 0.0, 0.10, t ), j = ign( gl_FragCoord.xy ), rim = exp( - pow( ( q - 0.80 ) / 0.15, 2.0 ) );
    vec3 hv = vec3( rd.z, 0.0, - rd.x ) / rA; hv = vec3( dot( hv, uCam[ 0 ].xyz ), dot( hv, uCam[ 1 ].xyz ), dot( hv, uCam[ 2 ].xyz ) ); vec3 base = ray * zm - hv * sign( side ) * rim * live * min( zm * 0.09, 0.9 );
    vec3 sum = vec3( 0.0 ); float n = 0.0;
    for ( int s = 0; s < 20; s ++ ) { float f = ( float( s ) + j ) / 20.0; vec3 p = base + up * reach * ( f - 0.12 ); vec2 u = clamp( p.xy / ( max( - p.z, 0.05 ) * uProj ) * 0.5 + 0.5, 0.002, 0.998 );
      if ( linZ( texture2D( tDepth, at( u, uS, uT ) ).r ) * len < t0 ) continue; float k = 1.0 - 0.75 * f; vec3 v = texture2D( tMap, at( u, uS, uT ) ).rgb; k /= 1.0 + 4.0 * luma( v ); sum += v * k; n += k; }
    if ( n <= 0.0 ) continue; vec3 s = sum / n; float l = luma( s ); s = mix( vec3( l ), s, mix( 0.75, 0.30, smoothstep( 0.12, 0.7, l ) ) ) / ( 1.0 + 1.5 * l );      
    s *= mix( 1.0, 0.60 + 0.42 * lane, mid ) * ( 1.0 - 0.22 * rim ); c = mix( c, s, w ); all = max( all, w ); }
  return all; }
void main(){
#if defined( POCKET ) && defined( CALM )
  float z = 50.0;
#else
  float z = linZ( texture2D( tDepth, at( vUv, uS, uT ) ).r );
#endif
  vec3 ray = vec3( ( vUv * 2.0 - 1.0 ) * uProj, - 1.0 ); float len = length( ray ); vec3 rd = mat3( uCam ) * ( ray / len );
  
  vec2 bend = vec2( 0.0 );
#ifndef CALM
  if ( uWaveK.x + uWaveK.y > 0.0 ) { vec3 wp = uCam[ 3 ].xyz + rd * min( z * len, 120.0 ); for ( int i = 0; i < 2; i ++ ) { float d = distance( wp, uWave[ i ].xyz ), q = ( d - uWave[ i ].w ) / 0.55; vec2 g = vec2( dFdx( d ), dFdy( d ) ); bend += g / ( length( g ) + 1e-5 ) * q * exp( - q * q ) * uWaveK[ i ] * min( 0.11 / max( z, 1.0 ), 0.022 ); } }
#endif
  vec3 c = texture2D( tMap, at( clamp( vUv + bend, 0.001, 0.999 ), uS, uT ) ).rgb;
#ifdef POCKET
  { 
    vec2 px = uT / uS, u0 = vUv + bend; vec3 k0 = c / ( 1.0 + luma( c ) ), a0 = tap( u0 - 0.5 * px ), a1 = tap( u0 + vec2( 0.5, -0.5 ) * px ), a2 = tap( u0 + vec2( -0.5, 0.5 ) * px ), a3 = tap( u0 + 0.5 * px );
    float l = sqrt( luma( k0 ) ), l0 = sqrt( luma( a0 ) ), l1 = sqrt( luma( a1 ) ), l2 = sqrt( luma( a2 ) ), l3 = sqrt( luma( a3 ) ), lo = min( l, min( min( l0, l1 ), min( l2, l3 ) ) ), hi = max( l, max( max( l0, l1 ), max( l2, l3 ) ) ); vec3 m4 = ( a0 + a1 + a2 + a3 ) * 0.25;
    if ( hi - lo > max( 0.030, hi * 0.15 ) ) {
      vec2 way = vec2( ( l2 + l3 ) - ( l0 + l1 ), ( l0 + l2 ) - ( l1 + l3 ) ); way = clamp( way / ( min( abs( way.x ), abs( way.y ) ) + max( ( l0 + l1 + l2 + l3 ) * 0.03, 0.008 ) ), - 6.0, 6.0 ) * px;
      vec3 A = 0.5 * ( tap( u0 - way * 0.1667 ) + tap( u0 + way * 0.1667 ) ), B = A * 0.5 + 0.25 * ( tap( u0 - way * 0.5 ) + tap( u0 + way * 0.5 ) ); float lb = sqrt( luma( B ) ); k0 = lb < lo || lb > hi ? A : B; }
    else k0 = clamp( k0 + ( k0 - m4 ) * uKeen * 3.0, 0.0, 0.98 );
    c = k0 / max( 1.0 - luma( k0 ), 0.02 ); }
#endif
#ifndef CALM
  if ( uMvN > 0 ) c = smear( c, vUv + bend, z );
#endif
#ifndef CALM
  if ( uFoc.w > 0.0 ) { vec4 f = texture2D( tDof, at( vUv, uSA, uTA ) ); float k = clamp( z > uFoc.x ? ( z - uFoc.x - uFoc.y ) / ( uFoc.x * 1.6 + 2.0 ) : ( uFoc.x - uFoc.y - z ) / ( uFoc.x * 0.7 ) * 0.8, 0.0, 1.0 ) * uFoc.w; c = mix( c, f.rgb, smoothstep( 0.02, 0.22, max( k, z > uFoc.x ? 0.0 : f.a ) ) ); }
#endif
#ifdef POCKET
  vec3 ao = vec3( 1.0 );
#else
  vec3 ao = texture2D( tAO, at( vUv, uSA, uTA ) ).rgb;
#endif
#ifndef CALM
  if ( uPressK[ 0 ].x + uPressK[ 1 ].x > 0.0 ) ao = mix( ao, vec3( 1.0 ), pressed( c, ray, rd, z * len ) );
#endif
  float l = luma( c );
  
  float keep = smoothstep( 0.35, 1.4, l );
  float open = mix( 1.0, ao.r, uAO ), touch = mix( 1.0, ao.g, uContact );
  vec3 tint = clamp( c / max( l, 1e-3 ), 0.0, 1.6 );
  vec3 dark = mix( vec3( open ), vec3( open ) + ( 1.0 - open ) * open * 0.35 * tint, 0.7 ) * touch;
  c *= mix( dark, vec3( 1.0 ), keep );
  
  float t = min( z * len, 160.0 );
#ifndef POCKET
  for ( int i = 0; i < 3; i ++ ) { if ( uGlowP[ i ].w <= 0.0 ) continue;
    vec3 q = uCam[ 3 ].xyz - uGlowP[ i ].xyz; float b = dot( rd, q ), h = sqrt( max( dot( q, q ) - b * b, 0.0 ) + uGlowP[ i ].w * uGlowP[ i ].w );
    c += uGlowC[ i ] * ( atan( ( t + b ) / h ) - atan( b / h ) ) / h * uGlowP[ i ].w * uGlowP[ i ].w / ( h * h ); }
#endif
  c += texture2D( tBloom, at( vUv, uSB, uTB ) ).rgb * uBloom;
  c *= uExp;
  l = luma( c ); c = max( mix( vec3( l ), c, uSat ), 0.0 );
  c *= mix( uLo, uHi, smoothstep( 0.0, 0.5, l ) );
  c = srgb( film( c ) );
  c = uBlack + c * ( 1.0 - uBlack );
  if ( uDebug == 1 ) c = vec3( ao.r * ao.g );
  if ( uDebug == 2 ) c = texture2D( tBloom, at( vUv, uSB, uTB ) ).rgb;
  c += ( ign( gl_FragCoord.xy ) - 0.5 ) / 255.0;
  gl_FragColor = vec4( c, luma( c ) );
#ifdef POCKET
  vec2 v = ( vUv - 0.5 ) * vec2( 1.0, 0.86 ); c *= 1.0 - uVig * smoothstep( 0.12, 0.62, dot( v, v ) * 1.6 );
  if ( uBare.x > 0.0 ) { float e = smoothstep( 0.10, 0.44, dot( v, v ) * 1.6 ) * uBare.x; c = mix( c, vec3( luma( c ) ) * vec3( 0.94, 0.98, 1.03 ), e * 0.80 ) * ( 1.0 - 0.34 * e - 0.28 * e * uBare.y ); }
  float lg = luma( c ), gr = hash( gl_FragCoord.xy + uSeed * 61.7 ) + hash( gl_FragCoord.xy * 1.37 + uSeed * 17.3 + 9.0 ) - 1.0;
  gl_FragColor = vec4( c + gr * uGrain * ( 0.35 + 0.65 * smoothstep( 0.0, 0.25, lg ) ) * ( 1.0 - 0.6 * lg ), 1.0 );
#endif
}`,he=`
uniform sampler2D tMap; uniform vec2 uS, uT;
vec4 g( vec2 o ){ return texture2D( tMap, at( vUv, uS, uT ) + o * uT ); }
void main(){
  vec4 m = g( vec2( 0.0 ) ); float nw = g( vec2( -1.0, -1.0 ) ).a, ne = g( vec2( 1.0, -1.0 ) ).a, sw = g( vec2( -1.0, 1.0 ) ).a, se = g( vec2( 1.0, 1.0 ) ).a;
  float lo = min( m.a, min( min( nw, ne ), min( sw, se ) ) ), hi = max( m.a, max( max( nw, ne ), max( sw, se ) ) );
  if ( hi - lo < max( 0.045, hi * 0.13 ) ) { gl_FragColor = m; return; }
  vec2 d = vec2( - ( ( nw + ne ) - ( sw + se ) ), ( nw + sw ) - ( ne + se ) );
  float red = max( ( nw + ne + sw + se ) * 0.03125, 0.0078 );
  d = clamp( d / ( min( abs( d.x ), abs( d.y ) ) + red ), - 6.0, 6.0 );
  vec4 a = 0.5 * ( g( d * ( 1.0 / 3.0 - 0.5 ) ) + g( d * ( 2.0 / 3.0 - 0.5 ) ) );
  vec4 b = a * 0.5 + 0.25 * ( g( d * -0.5 ) + g( d * 0.5 ) );
  gl_FragColor = ( b.a < lo || b.a > hi ) ? a : b;
}`,fe=`
uniform sampler2D tMap; uniform vec2 uS, uT, uOut; uniform float uSharp, uGrain, uVig, uSeed, uFade; uniform vec2 uBare;
vec3 s( vec2 u ){ return texture2D( tMap, clamp( u, uT * 0.5, uS - uT * 0.5 ) ).rgb; }

vec3 cubic( vec2 u ){ vec2 p = u / uT, c = floor( p - 0.5 ) + 0.5, f = p - c, f2 = f * f, f3 = f2 * f;
  vec2 w0 = - 0.5 * f3 + f2 - 0.5 * f, w1 = 1.5 * f3 - 2.5 * f2 + 1.0, w2 = - 1.5 * f3 + 2.0 * f2 + 0.5 * f, w3 = 0.5 * ( f3 - f2 ), w = w1 + w2;
  vec2 a = ( c - 1.0 ) * uT, m = ( c + w2 / w ) * uT, b = ( c + 2.0 ) * uT;
  vec4 r = vec4( s( vec2( m.x, a.y ) ), 1.0 ) * ( w.x * w0.y ) + vec4( s( vec2( a.x, m.y ) ), 1.0 ) * ( w0.x * w.y ) + vec4( s( m ), 1.0 ) * ( w.x * w.y ) + vec4( s( vec2( b.x, m.y ) ), 1.0 ) * ( w3.x * w.y ) + vec4( s( vec2( m.x, b.y ) ), 1.0 ) * ( w.x * w3.y );
  return max( r.rgb / r.a, 0.0 ); }
float hash( vec2 p ){ vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
void main(){
  vec2 u = vUv * uS; vec3 c = cubic( u );
  vec3 n = s( u + vec2( 0.0, uT.y ) ), e = s( u + vec2( uT.x, 0.0 ) ), w = s( u - vec2( uT.x, 0.0 ) ), o = s( u - vec2( 0.0, uT.y ) );
  vec3 lo = min( c, min( min( n, e ), min( w, o ) ) ), hi = max( c, max( max( n, e ), max( w, o ) ) );
  vec3 amp = sqrt( clamp( min( lo, 1.0 - hi ) / max( hi, 1e-3 ), 0.0, 1.0 ) ) * - ( uSharp * 0.2 );
  c = clamp( ( ( n + e + w + o ) * amp + c ) / ( 1.0 + 4.0 * amp ), lo * 0.92, min( hi * 1.06, 1.0 ) );
  vec2 v = ( vUv - 0.5 ) * vec2( 1.0, 0.86 ); c *= 1.0 - uVig * smoothstep( 0.12, 0.62, dot( v, v ) * 1.6 );
  if ( uBare.x > 0.0 ) { float e = smoothstep( 0.10, 0.44, dot( v, v ) * 1.6 ) * uBare.x; c = mix( c, vec3( luma( c ) ) * vec3( 0.94, 0.98, 1.03 ), e * 0.80 ) * ( 1.0 - 0.34 * e - 0.28 * e * uBare.y ); }      
  float l = luma( c ), g = hash( gl_FragCoord.xy + uSeed * 61.7 ) + hash( gl_FragCoord.xy * 1.37 + uSeed * 17.3 + 9.0 ) - 1.0;
  c += g * uGrain * ( 0.35 + 0.65 * smoothstep( 0.0, 0.25, l ) ) * ( 1.0 - 0.6 * l );
  gl_FragColor = vec4( c, 1.0 );
}`;class be{static async load(s){!z&&!document.getElementById("first-picture")&&document.head.append(Object.assign(document.createElement("style"),{id:"first-picture",textContent:"#click-to-play::after { background: linear-gradient(rgba(3,4,7,0.50), rgba(3,4,7,0.30) 28%, rgba(3,4,7,0.46) 50%, rgba(3,4,7,0.44) 66%, rgba(3,4,7,0.86)), #05060a url(./v-f703d9de22/assets/first.jpg) center / cover; }"}));for(const t of["kato","boss","boss2"])E[t]&&s&&s.glb(`models/${t}.glb`).catch(()=>{})}constructor(s){const t=this.renderer=new o.WebGLRenderer({canvas:s,antialias:!1,depth:!1,stencil:!1,alpha:!1,powerPreference:"high-performance"});t.toneMapping=o.NoToneMapping,t.outputColorSpace=o.SRGBColorSpace,t.shadowMap.enabled=!0,t.shadowMap.type=o.PCFShadowMap,t.info.autoReset=!1,this._calls=0,this._tris=0,this.scale=1,this.wanted=1,this.calm=0,this.limit=2,this.limitAge=0,this.last=0,this.avg=16.7,this.frame=0,this.dynamic=!z,this.hard=this.deep=0,this.tier=q(new URLSearchParams(location.search).get("quality")),this.movers=new N,this.sceneDepth=null,this.sceneDepthSize=[1,1];const e=()=>h(new o.Vector2),a=()=>h(null);this.tri=new o.Mesh(new o.BufferGeometry,null),this.tri.geometry.setAttribute("position",new o.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),this.tri.geometry.setAttribute("uv",new o.Float32BufferAttribute([0,0,2,0,0,2],2)),this.tri.frustumCulled=!1,this.flat=new o.OrthographicCamera(-1,1,1,-1,0,1),this.m={depth:w(re,{tDepth:a()}),dof:w(L,{tMap:a(),tDepth:a(),uS:e(),uT:e(),uNF:e(),uFoc:h(new o.Vector4),uAsp:h(1)}),ao:w(oe,{tDepth:a(),uS:e(),uT:e(),uProj:e(),uNF:e(),uKey:h(new o.Vector3),uFrame:h(0)},{defines:{DIRS:this.tier.aoDirs}}),aoBlur:w(ue,{tMap:a(),uS:e(),uT:e(),uDir:e()}),bright:w(ne,{tMap:a(),uS:e(),uT:e(),uStart:h(1)}),down:w(le,{tMap:a(),uS:e(),uT:e()}),up:w(ce,{tMap:a(),uS:e(),uT:e(),uGain:h(1)},{blending:o.AdditiveBlending,transparent:!0}),grade:w(A,{...this.movers.u,tDof:a(),uFoc:h(new o.Vector4),uWave:{value:this.wave=[new o.Vector4,new o.Vector4]},uWaveK:{value:this.waveK=new o.Vector2},uPress:{value:this.press=[new o.Vector4,new o.Vector4]},uPressK:{value:this.pressK=[new o.Vector4,new o.Vector4]},uKeepN:{value:this.keepN=new o.Vector4},uKeepC:{value:this.keepC=new o.Vector4},tMap:a(),tAO:a(),tBloom:a(),tDepth:a(),uS:e(),uT:e(),uSA:e(),uTA:e(),uSB:e(),uTB:e(),uProj:e(),uNF:e(),uCam:h(new o.Matrix4),uExp:h(1),uAO:h(1),uContact:h(1),uBloom:h(1),uSat:h(1),uLo:h(new o.Vector3),uHi:h(new o.Vector3),uBlack:h(new o.Vector3),uGlowP:h([0,1,2].map(()=>new o.Vector4)),uGlowC:h([0,1,2].map(()=>new o.Vector3)),uDebug:h(0),uGrain:h(0),uVig:h(0),uSeed:h(0),uKeen:h(0),uBare:{value:null}}),fxaa:w(he,{tMap:a(),uS:e(),uT:e()}),final:w(fe,{tMap:a(),uS:e(),uT:e(),uOut:e(),uSharp:h(0),uGrain:h(0),uVig:h(0),uSeed:h(0),uFade:h(0),uBare:{value:this.bare=new o.Vector2}})},this.m.calm=w(A,this.m.grade.uniforms,{defines:{CALM:1}}),this.m.grade.uniforms.uBare.value=this.bare,this.pace=new H,this.tier.pocket&&(this.scale=this.wanted=this.tier.start);for(const[r,u]of[["pout",{POCKET:1}],["pcalm",{POCKET:1,CALM:1}]])this.m[r]=w(A,this.m.grade.uniforms,{defines:u});this.resize(innerWidth,innerHeight)}resize(s,t,e=!1){const a=this.tier,r=Math.min(devicePixelRatio||1,2,Math.sqrt(a.out/(s*t))),u=this.renderer;u.setPixelRatio(r),u.setSize(s,t,!1);const m=u.getDrawingBufferSize(new o.Vector2),d=Math.min(1,Math.sqrt(a.scene/(m.x*m.y))),n=Math.round(m.x*d),l=Math.round(m.y*d);if(this.W===n&&this.H===l&&!e)return;this.W=n,this.H=l,this.free();const p=o.HalfFloatType,c=(x,y,S,T={})=>{const k=new o.WebGLRenderTarget(Math.max(1,x|0),Math.max(1,y|0),{type:S,depthBuffer:!1,minFilter:o.LinearFilter,magFilter:o.LinearFilter,...T});return k.texture.generateMipmaps=!1,k},f=[Math.ceil(n/2),Math.ceil(l/2)],i=new o.DepthTexture(n,l,o.UnsignedIntType);i.minFilter=i.magFilter=o.NearestFilter,this.t={scene:c(n,l,p,{depthBuffer:!0,depthTexture:i,samples:a.samples}),depth:c(...f,u.extensions.has("EXT_color_buffer_float")?o.FloatType:p,{format:o.RedFormat,minFilter:o.NearestFilter,magFilter:o.NearestFilter}),dof:c(...f,p),ao:c(...f,o.UnsignedByteType),aoB:c(...f,o.UnsignedByteType),ldr:c(n,l,o.UnsignedByteType),ldrB:c(n,l,o.UnsignedByteType),bloom:[]};for(let x=1;x<=6;x++)this.t.bloom.push(c(n>>x,l>>x,p));if(this.sceneDepth=this.t.depth.texture,this.sceneDepthSize=[n,l],a.pocket&&(this.sceneDepth=null,this.t.scene.resolveDepthBuffer=!1),a.pocket&&te(u,a.samples))for(const x of[this.t.scene,...this.t.bloom])x.texture.format=o.RGBFormat,x.texture.internalFormat="R11F_G11F_B10F"}free(){if(!this.t)return;const{bloom:s,...t}=this.t;t.scene.depthTexture&&t.scene.depthTexture.dispose();for(const e of[...Object.values(t),...s])e.dispose();this.t=null}quality(s){const t=this.tier=q(s),e=this.lights;this.ctx&&(this.ctx.q=t.q),this.m.ao.defines.DIRS!==t.aoDirs&&(this.m.ao.defines.DIRS=t.aoDirs,this.m.ao.needsUpdate=!0),e&&e.sizes(t),this.scale=this.wanted=t.start||1,this.calm=0,this.limit=2,this.avg=16.7,this.pace.reset(),this.resize(innerWidth,innerHeight,!0)}setup(s){this.g=s,this.scene=s.scene,this.cam=s.cam;const t=this.ctx=s.fx&&s.fx.ctx||s.arena.ctx||{};t.q=this.tier.q,this.focus=new V(t);const e=t.opt?.quality;if(M[e]&&q(e)!==this.tier&&this.quality(e),t.on?.("option",r=>{r.key==="quality"&&this.quality(r.value)}),this.lights=new K(s.scene),this.lights.setup(s),this.lights.sizes(this.tier),_){const r=performance.now();try{I(s)}catch(u){console.warn("pocketScene:",u)}this.marks={setup:Math.round(r),thinning:Math.round(performance.now()-r)},Y(this)}else this.compile();const a=this.m.grade.uniforms;this.lights.fires.slice(0,3).forEach((r,u)=>{a.uGlowP.value[u].set(r.p.x,r.p.y+r.s*.5,r.p.z,2.5+r.s*.6)});for(let r=0;r<90;r++)s.arena.update(1/60,r/60,s.cam),s.fx&&s.fx.update(1/60,r/60,s.cam.position);this.holding||(this.captureStreet(),this.warm())}async prepare(s){this.holding&&await $(this,s)}lateAdd(s){_&&J(this,s)}compile(){const s=this.renderer,t=this.scene,e=new o.PMREMGenerator(s);this.env=e.fromScene(new o.Scene),t.environment=this.env.texture,e.dispose(),s.setRenderTarget(this.t.scene);const a=[];t.traverse(u=>{u.visible||(a.push(u),u.visible=!0)}),s.compile(t,this.cam);for(const u of a)u.visible=!1;const r=this.tier.pocket?/^(pout|pcalm|depth|bright|down|up|dof)$/:/^(?!p(out|calm)$)/;for(const u in this.m)r.test(u)&&(this.tri.material=this.m[u],s.setRenderTarget(u==="final"||u==="pout"||u==="pcalm"?null:this.t.ldr),s.compile(this.tri,this.flat));s.setRenderTarget(null)}captureStreet(){const s=this.renderer,t=this.scene,e=[this.g.kato.root,this.g.boss.root],a=e.map(n=>n.visible);e.forEach(n=>{n.visible=!1});const r=new o.WebGLCubeRenderTarget(256,{type:o.HalfFloatType,generateMipmaps:!0,minFilter:o.LinearMipmapLinearFilter}),u=new o.CubeCamera(.1,500,r);u.position.set(0,1.9,-1);const m=new o.PMREMGenerator(s),d=this.env;for(let n=0;n<2;n++){u.update(s,t);const l=m.fromCubemap(r.texture);t.environment=l.texture,this.env&&this.env!==d&&this.env.dispose(),this.env=l}d&&d.dispose(),m.dispose(),r.dispose(),e.forEach((n,l)=>{n.visible=a[l]})}warm(){const s=[];this.scene.traverse(t=>{s.push([t,t.visible,t.frustumCulled]),t.visible=!0,t.frustumCulled=!1}),this.focus.k=.5,this.render(0),this.focus.k=0;for(const[t,e,a]of s)t.visible=e,t.frustumCulled=a;this.render(0),this.last=0}quad(s,t,e,a){this.tri.material=s;const r=this.renderer;t&&(t.viewport.set(0,0,e,a),t.scissor.set(0,0,e,a)),r.setRenderTarget(t),r.render(this.tri,this.flat)}used(s,t,e,a,r="uS",u="uT"){s[r].value.set(e/t.width,a/t.height),s[u].value.set(1/t.width,1/t.height)}render(s){if(this.holding)return;const t=this.renderer,e=this.t,a=this.m,r=this.cam,u=B;this._clock(s),r.updateMatrixWorld(),this.lights.beat=this.frame&1,this.lights.update(s),t.autoClear=!1;const m=Math.max(2,Math.round(this.W*this.scale/2)*2),d=Math.max(2,Math.round(this.H*this.scale/2)*2),n=Math.min(m,this.W),l=Math.min(d,this.H);if(this.size=[n,l],e.scene.viewport.set(0,0,n,l),e.scene.scissor.set(0,0,n,l),e.scene.scissorTest=!0,t.setRenderTarget(e.scene),t.setClearColor(329482,1),t.clear(!0,!0,!1),this.tier.pocket&&(X(this),e.scene.viewport.set(0,0,n,l),e.scene.scissor.set(0,0,n,l),e.scene.scissorTest=!0,t.setRenderTarget(e.scene),t.clear(!0,!0,!1),e.scene.resolveDepthBuffer=this._busy(0)),this.still||this.scene.updateMatrixWorld(),this.still=!1,this.scene.matrixWorldAutoUpdate=!1,t.render(this.scene,r),this.scene.matrixWorldAutoUpdate=!0,this.tier.pocket&&!this.tier.samples&&!this._busy(0)){const g=t.getContext();g.invalidateFramebuffer(g.FRAMEBUFFER,ee)}if(this.tier.pocket)return this._pocket(s,n,l);const p=[1/r.projectionMatrix.elements[0],1/r.projectionMatrix.elements[5]],c=Math.floor(n/2),f=Math.floor(l/2);a.depth.uniforms.tDepth.value=e.scene.depthTexture,this.quad(a.depth,e.depth,c,f);let i=a.ao.uniforms;i.tDepth.value=e.depth.texture,this.used(i,e.depth,c,f),i.uProj.value.set(...p),i.uNF.value.set(r.near,r.far),i.uKey.value.copy(this.lights.key.userData.dir).transformDirection(r.matrixWorldInverse),this.quad(a.ao,e.ao,c,f),i=a.aoBlur.uniforms,this.used(i,e.ao,c,f),i.tMap.value=e.ao.texture,i.uDir.value.set(1,0),this.quad(a.aoBlur,e.aoB,c,f),i.tMap.value=e.aoB.texture,i.uDir.value.set(0,1),this.quad(a.aoBlur,e.ao,c,f);let x=e.scene,y=n,S=l;const T=[];e.bloom.forEach((g,F)=>{const P=F?a.down:a.bright,D=Math.max(1,n>>F+1),C=Math.max(1,l>>F+1);i=P.uniforms,i.tMap.value=x.texture,this.used(i,x,y,S),F||(i.uStart.value=u.bloomStart),this.quad(P,g,D,C),x=g,y=D,S=C,T.push([D,C])});for(let g=e.bloom.length-1;g>0;g--)i=a.up.uniforms,i.tMap.value=e.bloom[g].texture,this.used(i,e.bloom[g],...T[g]),i.uGain.value=.85,this.quad(a.up,e.bloom[g-1],...T[g-1]);const k=this._blurs(s,n,l,c,f);this._grade(n,l,k,e.ao,c,f,e.bloom[0],T[0],u.bloom,p),this.quad(this._busy(k)?a.grade:a.calm,e.ldr,n,l),i=a.fxaa.uniforms,i.tMap.value=e.ldr.texture,this.used(i,e.ldr,n,l),this.quad(a.fxaa,e.ldrB,n,l),i=a.final.uniforms,i.tMap.value=e.ldrB.texture,this.used(i,e.ldrB,n,l),i.uSharp.value=u.sharpen,i.uGrain.value=u.grain,i.uVig.value=u.vignette,i.uSeed.value=z?.37:this.frame%64/64,this.quad(a.final,null),this._done()}_done(){const s=this.renderer;s.autoClear=!0;const t=s.info;this._base===void 0&&(this._base=[0,0]);const e=t.render.calls-this._base[0],a=t.render.triangles-this._base[1];t.render.calls=e,t.render.triangles=a,this._base=[e,a],t.render.frame++,this.frame++}_blurs(s,t,e,a,r){const u=this.m,m=this.t,d=this.cam;this.movers.update(s,this.g,d);const n=this.focus.update(s,this.g,d);if(n>0){const l=u.dof.uniforms;l.tMap.value=m.scene.texture,l.tDepth.value=m.scene.depthTexture,this.used(l,m.scene,t,e),l.uNF.value.set(d.near,d.far),l.uAsp.value=d.aspect,l.uFoc.value.set(this.focus.d,this.focus.room,this.focus.radius,n),this.quad(u.dof,m.dof,a,r)}return u.grade.uniforms.uFoc.value.set(this.focus.d,this.focus.room,this.focus.radius,n),u.grade.uniforms.tDof.value=m.dof.texture,n}_busy(s){return this.m.grade.uniforms.uMvN.value>0||s>0||this.waveK.x+this.waveK.y>0||this.pressK[0].x+this.pressK[1].x>0}_grade(s,t,e,a,r,u,m,d,n,l){const p=this.t,c=this.cam,f=B,i=this.m.grade.uniforms;i.tMap.value=p.scene.texture,i.tAO.value=a.texture,i.tBloom.value=m.texture,i.tDepth.value=p.scene.depthTexture,this.used(i,p.scene,s,t),this.used(i,a,r,u,"uSA","uTA"),this.used(i,m,...d,"uSB","uTB"),i.uProj.value.set(...l),i.uNF.value.set(c.near,c.far),i.uCam.value.copy(c.matrixWorld),i.uExp.value=f.exposure,i.uAO.value=f.ao,i.uContact.value=f.contact,i.uBloom.value=n,i.uSat.value=f.saturation,i.uLo.value.set(...f.shadows),i.uHi.value.set(...f.lights),i.uBlack.value.set(...f.black),this.lights.fires.slice(0,3).forEach((x,y)=>i.uGlowC.value[y].set(1,.36,.1).multiplyScalar(.085*x.s*this.lights.flicker))}_pocket(s,t,e){const a=this.t,r=this.m,u=B,m=this.cam,d=Math.floor(t/2),n=Math.floor(e/2),l=[1/m.projectionMatrix.elements[0],1/m.projectionMatrix.elements[5]];Z(this.g);const p=i=>[Math.max(1,t>>i+1),Math.max(1,e>>i+1)];let c=r.bright.uniforms;c.tMap.value=a.scene.texture,this.used(c,a.scene,t,e),c.uStart.value=u.bloomStart,this.quad(r.bright,a.bloom[1],...p(1));for(let i=2;i<=3;i++)c=r.down.uniforms,c.tMap.value=a.bloom[i-1].texture,this.used(c,a.bloom[i-1],...p(i-1)),this.quad(r.down,a.bloom[i],...p(i));for(let i=3;i>1;i--)c=r.up.uniforms,c.tMap.value=a.bloom[i].texture,this.used(c,a.bloom[i],...p(i)),c.uGain.value=.9,this.quad(r.up,a.bloom[i-1],...p(i-1));const f=0;r.grade.uniforms.uMvN.value=0,r.grade.uniforms.uFoc.value.set(1,1,0,0),r.grade.uniforms.tDof.value=a.bloom[3].texture,this._grade(t,e,f,a.bloom[3],...p(3),a.bloom[1],p(1),u.bloom*1.45,l),c=r.grade.uniforms,c.uGrain.value=u.grain,c.uVig.value=u.vignette,c.uSeed.value=z?.37:this.frame%64/64,c.uKeen.value=this.tier.keen||0,this.quad(this._busy(f)?r.pout:r.pcalm,null),this._done(),this.pace.worked()}picture(){return this.tier.pocket&&(this.quad(this.m.pcalm,this.t.ldrB,...this.size),this.renderer.setRenderTarget(null)),this.t.ldrB}rest(s){return!!this.tier.pocket&&this.dynamic&&this.pace.rest(s,this)}_clock(){if(!this.dynamic){this.scale=this.wanted=1;return}if(this.tier.pocket)return this.pace.clock();const s=performance.now(),t=this.last?s-this.last:16.7;if(this.last=s,t<=120)this.hard=0;else if(document.hidden||++this.hard<4)return;this.avg+=(t-this.avg)*.07,this.calm+=t,this.limitAge+=t,this.avg>18.4&&this.calm>350?(this.limit=this.scale,this.limitAge=0,this.calm=0,this.wanted=Math.max(this.tier.floor,this.scale*Math.max(.82,Math.sqrt(16/this.avg)))):this.avg<17.3&&this.calm>2500&&(this.limitAge>45e3&&(this.limit=2),this.wanted=Math.min(1,Math.max(this.wanted,Math.min(this.scale+.04,this.limit-.05))),this.calm=1200),this.scale+=Math.max(-.02,Math.min(.003,this.wanted-this.scale)),this.deep=this.tier===M.auto&&this.scale<this.tier.floor+.02&&this.avg>25?this.deep+t:0,this.deep>3e3&&(R=!0,this.deep=0,this.quality("auto"))}}export{B as LOOK,be as Render,M as TIERS};
