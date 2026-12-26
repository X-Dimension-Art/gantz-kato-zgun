import*as a from"three";import{POCKET as x}from"./phone.js";import{WIDE as w}from"./scoreText.js";const y=x?256:512,f={shine:1.7,skin:.055,glow:1,back:.55},g=m=>(m-Math.log2(1920/w)).toFixed(3),M="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }",T=`
precision highp float; varying vec2 vUv;
uniform samplerCube tEnv; uniform sampler2D tText; uniform mat3 uTurn; uniform vec2 uHalf, uDrift; uniform float uDist, uText, uFlash, uGlow, uBack, uShine, uSkin, uLift, uCover, uSeed, uPx;
vec3 film( vec3 x ){ x *= 0.92; return clamp( ( x * ( 2.43 * x + 0.03 ) ) / ( x * ( 2.13 * x + 0.62 ) + 0.13 ), 0.0, 1.0 ); }
vec3 srgb( vec3 c ){ return mix( c * 12.92, 1.055 * pow( c, vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) ); }
float hash( vec2 p ){ vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float ign( vec2 p ){ return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
vec3 street( vec3 d, float lod ){ ${x?"lod = max( lod - 1.0, 0.0 ); ":""}d = uTurn * d; return min( textureLod( tEnv, d, lod ).rgb, vec3( 14.0 ) ); }
void main(){
  vec2 q = ( vUv * 2.0 - 1.0 ) * uHalf; q.y -= uLift;
  vec3 ro = vec3( 0.0, 0.0, uDist ), rd = normalize( vec3( q, - 3.2 ) );      
  float b = dot( ro, rd ), c = uDist * uDist - 1.0, h = b * b - c, miss = sqrt( max( uDist * uDist - b * b, 0.0 ) ), px = uPx * uDist / 3.2;
  float in_ = smoothstep( 1.0 + px * 0.75, 1.0 - px * 0.75, miss );
  
  float a = ign( gl_FragCoord.xy ) * 6.283; vec3 bd = rd; bd.xy *= 1.15; vec3 back = vec3( 0.0 );
  for ( int i = 0; i < 5; i ++ ) { float t = a + float( i ) * 1.2566; back += street( normalize( bd + vec3( cos( t ), sin( t ), 0.0 ) * 0.045 ), 3.4 ); } back *= 0.2 * uBack;
  back *= mix( 0.45, 1.0, smoothstep( 1.0, 1.9, miss ) );                    
  vec3 col = back;
  vec4 tx = vec4( 0.0 );
  if ( in_ > 0.0 ) {
    vec3 n = normalize( ro + rd * ( - b - sqrt( max( h, 0.0 ) ) ) ); float up = clamp( - dot( n, rd ), 0.0, 1.0 );
    vec3 r = reflect( rd, normalize( n + vec3( uDrift, 0.0 ) * 0.06 ) );
    float f = uSkin + ( 1.0 - uSkin ) * pow( 1.0 - up, 5.0 );                  
    vec3 e = street( r, 0.6 + 1.6 * ( 1.0 - up ) );
    vec3 haze = street( r, 5.0 );                                              
    col = ( e * 0.88 + haze * 0.12 ) * f * uShine * 1.55 + street( n, 6.0 ) * 0.006;
    
    vec2 u = asin( clamp( n.xy, -0.999, 0.999 ) ) / vec2( 0.715, 0.505 ) * 0.5 + 0.5;
    if ( u.x > -0.3 && u.x < 1.3 && u.y > -0.3 && u.y < 1.3 ) { vec2 k = smoothstep( vec2( -0.3 ), vec2( 0.0 ), u ) * smoothstep( vec2( 1.3 ), vec2( 1.0 ), u );
      vec3 s = texture2D( tText, u ).rgb * step( 0.0, u.x ) * step( u.x, 1.0 ) * step( 0.0, u.y ) * step( u.y, 1.0 ), g = vec3( 0.0 ), w = vec3( 0.0 ); 
      for ( int i = 0; i < 8; i ++ ) { float t = float( i ) * 0.7854 + 0.3, m = mod( float( i ), 2.0 ); vec2 o = vec2( cos( t ), sin( t ) * 1.38 ); g += textureLod( tText, u + o * ( 0.0030 + 0.0030 * m ), ${g(2.4)} ).rgb; w += textureLod( tText, u + o * ( 0.018 + 0.022 * m ), ${g(5)} ).rgb; }
      g /= 8.0; w /= 8.0; tx.rgb = s; tx.a = 1.0;
      col += ( pow( g, vec3( 1.5 ) ) * vec3( 0.16, 0.40, 0.29 ) + pow( w, vec3( 1.3 ) ) * vec3( 0.045, 0.115, 0.085 ) ) * uGlow * uText * uFlash * k.x * k.y; }
    col = mix( back, col, in_ );
  }
  vec3 v = srgb( film( col ) );
  if ( tx.a > 0.0 ) { vec3 s = tx.rgb * uText * ( 0.93 + 0.07 * uFlash ); v = 1.0 - ( 1.0 - v ) * ( 1.0 - s * 0.97 ); }
  vec2 z = ( vUv - 0.5 ) * vec2( 1.0, 0.86 ); v *= 1.0 - 0.30 * smoothstep( 0.12, 0.62, dot( z, z ) * 1.6 );
  float l = dot( v, vec3( 0.2126, 0.7152, 0.0722 ) ), g = hash( gl_FragCoord.xy + uSeed * 61.7 ) + hash( gl_FragCoord.xy * 1.37 + uSeed * 17.3 + 9.0 ) - 1.0;
  v += g * 0.020 * ( 0.35 + 0.65 * smoothstep( 0.0, 0.25, l ) ) * ( 1.0 - 0.6 * l );
  gl_FragColor = vec4( v, max( uCover, in_ ) );
}`;class S{constructor(o,e,r){this.r=o,this.scene=e;const u=(c=0,i=0)=>({value:new a.Vector2(c,i)}),t=c=>({value:c});this.rt=new a.WebGLCubeRenderTarget(y,{type:a.HalfFloatType,generateMipmaps:!0,minFilter:a.LinearMipmapLinearFilter}),this.cube=new a.CubeCamera(.12,500,this.rt),this.cube.position.set(0,1.7,0),this.side=0,this.full=!1,this.at=this.cube.position;const s=this.text=new a.CanvasTexture(r);s.generateMipmaps=!0,s.minFilter=a.LinearMipmapLinearFilter,s.anisotropy=8,s.colorSpace=a.NoColorSpace,this.u={tEnv:t(this.rt.texture),tText:t(s),uTurn:t(new a.Matrix3),uHalf:u(1,1),uDrift:u(),uDist:t(30),uText:t(1),uFlash:t(1),uGlow:t(f.glow),uBack:t(f.back),uShine:t(f.shine),uSkin:t(f.skin),uLift:t(0),uCover:t(0),uSeed:t(0),uPx:t(.002)};const l=this.mat=new a.ShaderMaterial({vertexShader:M,fragmentShader:T,uniforms:this.u,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1}),h=new a.BufferGeometry;h.setAttribute("position",new a.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),h.setAttribute("uv",new a.Float32BufferAttribute([0,0,2,0,0,2],2)),this.tri=new a.Mesh(h,l),this.tri.frustumCulled=!1,this.flat=new a.OrthographicCamera(-1,1,1,-1,0,1)}place(o,e){this.at.copy(o),this.cube.updateMatrixWorld(!0),this.side=0,this.full=!1;const r=new a.Vector3(e.x-o.x,0,e.z-o.z).normalize(),u=new a.Vector3(0,1,0).cross(r);this.u.uTurn.value.set(u.x,0,r.x,u.y,1,r.y,u.z,0,r.z)}look(o=1){const e=this.r,r=this.cube;r.coordinateSystem!==e.coordinateSystem&&(r.coordinateSystem=e.coordinateSystem,r.updateCoordinateSystem()),r.updateMatrixWorld();const u=e.getRenderTarget(),t=e.shadowMap.autoUpdate,s=e.autoClear,l=this.rt.texture;for(e.autoClear=!0,e.setClearColor(329482,1);o>0;o--)e.shadowMap.autoUpdate=this.side===0,l.generateMipmaps=this.side===5,e.setRenderTarget(this.rt,this.side),e.render(this.scene,r.children[this.side]),++this.side===6&&(this.side=0,this.full=!0);l.generateMipmaps=!0,e.setRenderTarget(u),e.shadowMap.autoUpdate=t,e.autoClear=s}under(o,e,r,u){const t=this.u,s=t.uDist.value,l=o*r/u,h=e-t.uLift.value,c=Math.hypot(l,h,3.2),i=-s*3.2/c,n=i*i-(s*s-1);if(n<0)return null;const v=-i-Math.sqrt(n),d=p=>Math.asin(Math.max(-.999,Math.min(.999,p)));return[(d(l/c*v)/.715*.5+.5)*1200,(.5-d(h/c*v)/.505*.5)*866]}draw(o,e,r,{near:u=1,cover:t=1,text:s=1,flash:l=1,drift:h=[0,0],big:c=1.43}={}){const i=this.u,n=this.r,v=Math.min(c,.94*e/r),d=Math.sqrt(1+(3.2/v)**2);i.uHalf.value.set(e/r,1),i.uDist.value=d/Math.max(.02,u),i.uCover.value=t,i.uText.value=s,i.uFlash.value=l,i.uDrift.value.set(...h),i.uLift.value=.03,i.uPx.value=2/r,i.uSeed.value=Math.random(),this.mat.uniformsNeedUpdate=!0;const p=n.getRenderTarget(),b=n.autoClear;n.autoClear=!1,n.setRenderTarget(o),n.render(this.tri,this.flat),n.setRenderTarget(p),n.autoClear=b}}export{S as Ball,f as LOOKS};
