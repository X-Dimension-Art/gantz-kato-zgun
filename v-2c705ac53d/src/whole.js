import*as r from"three";const n=`
#ifndef HAS_BROKEN
#define HAS_BROKEN
bool broken( vec4 c ){ return any( equal( floatBitsToUint( c ) & uvec4( 0x7f800000u ), uvec4( 0x7f800000u ) ) ); }
#endif
`,e=r.ShaderChunk;function o(){e.dithering_pars_fragment.includes("broken(")||(e.dithering_pars_fragment+=n,e.dithering_fragment+=`
  if ( broken( gl_FragColor ) ) {
    #ifdef OPAQUE
      gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    #else
      gl_FragColor = vec4( 0.0 );
    #endif
  } else gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( 3.0e4 ) );
`)}export{n as BROKEN,o as installWhole};
