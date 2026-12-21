import{c as ha,N as It,S as pi,C as qe,F as Or,V as Fe,R as ma,a as gt,w as Qn,M as un,W as Ri,b as Jt,d as st,L as an,H as Ln,U as zt,D as Ct,B as At,e as dn,f as Dn,p as _a,g as pn,h as jt,i as wt,O as Fr,P as xn,j as en,k as yt,E as ga,l as dt,A as va,m as Bn,n as Dt,o as bn,q as hi,r as hn,s as mn,t as Br,u as Ea,v as Wt,x as kt,y as In,z as mi,G as sn,I as Kt,J as qt,K as Cn,Q as Sa,T as Ma,X as rn,Y as Ta,Z as xa,_ as Aa,$ as Ra,a0 as ba,a1 as Ca,a2 as Pa,a3 as wa,a4 as Ua,a5 as La,a6 as Da,a7 as Ia,a8 as ya,a9 as Na,aa as Oa,ab as Fa,ac as Ba,ad as Ga,ae as Gn,af as En,ag as Ha,ah as cn,ai as Va,aj as ka,ak as za,al as Wa,am as Gr,an as Xa,ao as Ya,ap as qa,aq as Ka,ar as He,as as $a,at as Za,au as Qa,av as _i,aw as Lt,ax as Pn,ay as Hr,az as Vr,aA as kr,aB as _n,aC as Ja,aD as ja,aE as eo,aF as to,aG as zr,aH as Vt,aI as no,aJ as io,aK as ro,aL as Wr,aM as ao,aN as Xr,aO as Yr,aP as Hn,aQ as Vn,aR as kn,aS as zn,aT as $e,aU as bi,aV as Ci,aW as Pi,aX as wi,aY as Ui,aZ as Li,a_ as Di,a$ as Ii,b0 as yi,b1 as Ni,b2 as Oi,b3 as Fi,b4 as Bi,b5 as Gi,b6 as Hi,b7 as Vi,b8 as ki,b9 as zi,ba as Wi,bb as Xi,bc as Yi,bd as qi,be as Ki,bf as $i,bg as Zi,bh as Qi,bi as Ji,bj as ji,bk as Jn,bl as jn,bm as ei,bn as ti,bo as ni,bp as ii,bq as ri,br as oo,bs as er,bt as so,bu as An,bv as co,bw as tr,bx as nr,by as ir,bz as ai,bA as oi,bB as lo,bC as qr,bD as fo,bE as uo,bF as po,bG as Kr,bH as rr,bI as $r,bJ as ar,bK as Zr,bL as ho,bM as mo,bN as _o,bO as or,bP as _t,bQ as go,bR as vo,bS as Eo,bT as So,bU as Mo,bV as To,bW as xo,bX as Ao,bY as Ro,bZ as bo,b_ as Co,b$ as Qr,c0 as Po,c1 as wo,c2 as Uo,c3 as Lo,c4 as Do,c5 as Io,c6 as sr,c7 as cr,c8 as yo,c9 as No,ca as Oo,cb as Fo,cc as lr,cd as si,ce as wn,cf as Bo,cg as gi,ch as Jr,ci as Go,cj as jr,ck as Ho,cl as ea,cm as Vo,cn as ko}from"./Displays-B4-Hg14T.js";import{Z as zo,_ as Wo,$ as Xo,a0 as Yo,a1 as qo}from"./index-BFspkZbC.js";import"./react-DdB3jlMC.js";function ta(){let e=null,n=!1,t=null,i=null;function o(a,u){t(a,u),i=e.requestAnimationFrame(o)}return{start:function(){n!==!0&&t!==null&&(i=e.requestAnimationFrame(o),n=!0)},stop:function(){e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(a){t=a},setContext:function(a){e=a}}}function Ko(e){const n=new WeakMap;function t(c,T){const M=c.array,v=c.usage,m=M.byteLength,_=e.createBuffer();e.bindBuffer(T,_),e.bufferData(T,M,v),c.onUploadCallback();let g;if(M instanceof Float32Array)g=e.FLOAT;else if(typeof Float16Array<"u"&&M instanceof Float16Array)g=e.HALF_FLOAT;else if(M instanceof Uint16Array)c.isFloat16BufferAttribute?g=e.HALF_FLOAT:g=e.UNSIGNED_SHORT;else if(M instanceof Int16Array)g=e.SHORT;else if(M instanceof Uint32Array)g=e.UNSIGNED_INT;else if(M instanceof Int32Array)g=e.INT;else if(M instanceof Int8Array)g=e.BYTE;else if(M instanceof Uint8Array)g=e.UNSIGNED_BYTE;else if(M instanceof Uint8ClampedArray)g=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+M);return{buffer:_,type:g,bytesPerElement:M.BYTES_PER_ELEMENT,version:c.version,size:m}}function i(c,T,M){const v=T.array,m=T.updateRanges;if(e.bindBuffer(M,c),m.length===0)e.bufferSubData(M,0,v);else{m.sort((g,L)=>g.start-L.start);let _=0;for(let g=1;g<m.length;g++){const L=m[_],C=m[g];C.start<=L.start+L.count+1?L.count=Math.max(L.count,C.start+C.count-L.start):(++_,m[_]=C)}m.length=_+1;for(let g=0,L=m.length;g<L;g++){const C=m[g];e.bufferSubData(M,C.start*v.BYTES_PER_ELEMENT,v,C.start,C.count)}T.clearUpdateRanges()}T.onUploadCallback()}function o(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);const T=n.get(c);T&&(e.deleteBuffer(T.buffer),n.delete(c))}function u(c,T){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const v=n.get(c);(!v||v.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const M=n.get(c);if(M===void 0)n.set(c,t(c,T));else if(M.version<c.version){if(M.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(M.buffer,c,T),M.version=c.version}}return{get:o,remove:a,update:u}}var $o=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zo=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Qo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Jo=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,jo=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,es=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ts=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ns=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,is=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,rs=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,as=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,os=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ss=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,cs=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ls=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,fs=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,us=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ds=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ps=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,hs=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ms=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_s=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,gs=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,vs=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Es=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Ss=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ms=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ts=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,xs=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,As=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rs="gl_FragColor = linearToOutputTexel( gl_FragColor );",bs=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cs=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ps=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ws=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Us=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ls=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ds=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Is=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ys=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ns=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Os=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Fs=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bs=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gs=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hs=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Vs=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,ks=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,zs=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ws=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Xs=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ys=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,qs=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ks=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$s=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zs=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qs=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Js=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,js=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ec=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,tc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,nc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ic=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,rc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ac=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,oc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,lc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fc=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,uc=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,pc=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,hc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_c=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,gc=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,vc=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ec=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Sc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Mc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,xc=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ac=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rc=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Cc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Pc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Uc=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Lc=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Dc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ic=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Nc=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Oc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Fc=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Bc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vc=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,kc=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,zc=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Wc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Xc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Yc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,qc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Kc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,$c=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qc=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,el=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,tl=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,nl=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,il=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,rl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,al=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ol=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sl=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cl=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ll=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fl=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ul=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dl=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,pl=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hl=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ml=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,_l=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gl=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vl=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,El=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sl=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ml=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tl=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,xl=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Al=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rl=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bl=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Cl=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ie={alphahash_fragment:$o,alphahash_pars_fragment:Zo,alphamap_fragment:Qo,alphamap_pars_fragment:Jo,alphatest_fragment:jo,alphatest_pars_fragment:es,aomap_fragment:ts,aomap_pars_fragment:ns,batching_pars_vertex:is,batching_vertex:rs,begin_vertex:as,beginnormal_vertex:os,bsdfs:ss,iridescence_fragment:cs,bumpmap_pars_fragment:ls,clipping_planes_fragment:fs,clipping_planes_pars_fragment:us,clipping_planes_pars_vertex:ds,clipping_planes_vertex:ps,color_fragment:hs,color_pars_fragment:ms,color_pars_vertex:_s,color_vertex:gs,common:vs,cube_uv_reflection_fragment:Es,defaultnormal_vertex:Ss,displacementmap_pars_vertex:Ms,displacementmap_vertex:Ts,emissivemap_fragment:xs,emissivemap_pars_fragment:As,colorspace_fragment:Rs,colorspace_pars_fragment:bs,envmap_fragment:Cs,envmap_common_pars_fragment:Ps,envmap_pars_fragment:ws,envmap_pars_vertex:Us,envmap_physical_pars_fragment:Vs,envmap_vertex:Ls,fog_vertex:Ds,fog_pars_vertex:Is,fog_fragment:ys,fog_pars_fragment:Ns,gradientmap_pars_fragment:Os,lightmap_pars_fragment:Fs,lights_lambert_fragment:Bs,lights_lambert_pars_fragment:Gs,lights_pars_begin:Hs,lights_toon_fragment:ks,lights_toon_pars_fragment:zs,lights_phong_fragment:Ws,lights_phong_pars_fragment:Xs,lights_physical_fragment:Ys,lights_physical_pars_fragment:qs,lights_fragment_begin:Ks,lights_fragment_maps:$s,lights_fragment_end:Zs,logdepthbuf_fragment:Qs,logdepthbuf_pars_fragment:Js,logdepthbuf_pars_vertex:js,logdepthbuf_vertex:ec,map_fragment:tc,map_pars_fragment:nc,map_particle_fragment:ic,map_particle_pars_fragment:rc,metalnessmap_fragment:ac,metalnessmap_pars_fragment:oc,morphinstance_vertex:sc,morphcolor_vertex:cc,morphnormal_vertex:lc,morphtarget_pars_vertex:fc,morphtarget_vertex:uc,normal_fragment_begin:dc,normal_fragment_maps:pc,normal_pars_fragment:hc,normal_pars_vertex:mc,normal_vertex:_c,normalmap_pars_fragment:gc,clearcoat_normal_fragment_begin:vc,clearcoat_normal_fragment_maps:Ec,clearcoat_pars_fragment:Sc,iridescence_pars_fragment:Mc,opaque_fragment:Tc,packing:xc,premultiplied_alpha_fragment:Ac,project_vertex:Rc,dithering_fragment:bc,dithering_pars_fragment:Cc,roughnessmap_fragment:Pc,roughnessmap_pars_fragment:wc,shadowmap_pars_fragment:Uc,shadowmap_pars_vertex:Lc,shadowmap_vertex:Dc,shadowmask_pars_fragment:Ic,skinbase_vertex:yc,skinning_pars_vertex:Nc,skinning_vertex:Oc,skinnormal_vertex:Fc,specularmap_fragment:Bc,specularmap_pars_fragment:Gc,tonemapping_fragment:Hc,tonemapping_pars_fragment:Vc,transmission_fragment:kc,transmission_pars_fragment:zc,uv_pars_fragment:Wc,uv_pars_vertex:Xc,uv_vertex:Yc,worldpos_vertex:qc,background_vert:Kc,background_frag:$c,backgroundCube_vert:Zc,backgroundCube_frag:Qc,cube_vert:Jc,cube_frag:jc,depth_vert:el,depth_frag:tl,distanceRGBA_vert:nl,distanceRGBA_frag:il,equirect_vert:rl,equirect_frag:al,linedashed_vert:ol,linedashed_frag:sl,meshbasic_vert:cl,meshbasic_frag:ll,meshlambert_vert:fl,meshlambert_frag:ul,meshmatcap_vert:dl,meshmatcap_frag:pl,meshnormal_vert:hl,meshnormal_frag:ml,meshphong_vert:_l,meshphong_frag:gl,meshphysical_vert:vl,meshphysical_frag:El,meshtoon_vert:Sl,meshtoon_frag:Ml,points_vert:Tl,points_frag:xl,shadow_vert:Al,shadow_frag:Rl,sprite_vert:bl,sprite_frag:Cl},ie={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},bt={basic:{uniforms:_t([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.fog]),vertexShader:Ie.meshbasic_vert,fragmentShader:Ie.meshbasic_frag},lambert:{uniforms:_t([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new qe(0)}}]),vertexShader:Ie.meshlambert_vert,fragmentShader:Ie.meshlambert_frag},phong:{uniforms:_t([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30}}]),vertexShader:Ie.meshphong_vert,fragmentShader:Ie.meshphong_frag},standard:{uniforms:_t([ie.common,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.roughnessmap,ie.metalnessmap,ie.fog,ie.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ie.meshphysical_vert,fragmentShader:Ie.meshphysical_frag},toon:{uniforms:_t([ie.common,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.gradientmap,ie.fog,ie.lights,{emissive:{value:new qe(0)}}]),vertexShader:Ie.meshtoon_vert,fragmentShader:Ie.meshtoon_frag},matcap:{uniforms:_t([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,{matcap:{value:null}}]),vertexShader:Ie.meshmatcap_vert,fragmentShader:Ie.meshmatcap_frag},points:{uniforms:_t([ie.points,ie.fog]),vertexShader:Ie.points_vert,fragmentShader:Ie.points_frag},dashed:{uniforms:_t([ie.common,ie.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ie.linedashed_vert,fragmentShader:Ie.linedashed_frag},depth:{uniforms:_t([ie.common,ie.displacementmap]),vertexShader:Ie.depth_vert,fragmentShader:Ie.depth_frag},normal:{uniforms:_t([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,{opacity:{value:1}}]),vertexShader:Ie.meshnormal_vert,fragmentShader:Ie.meshnormal_frag},sprite:{uniforms:_t([ie.sprite,ie.fog]),vertexShader:Ie.sprite_vert,fragmentShader:Ie.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ie.background_vert,fragmentShader:Ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Ie.backgroundCube_vert,fragmentShader:Ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ie.cube_vert,fragmentShader:Ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ie.equirect_vert,fragmentShader:Ie.equirect_frag},distanceRGBA:{uniforms:_t([ie.common,ie.displacementmap,{referencePosition:{value:new Fe},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ie.distanceRGBA_vert,fragmentShader:Ie.distanceRGBA_frag},shadow:{uniforms:_t([ie.lights,ie.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:Ie.shadow_vert,fragmentShader:Ie.shadow_frag}};bt.physical={uniforms:_t([bt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Ie.meshphysical_vert,fragmentShader:Ie.meshphysical_frag};const Sn={r:0,b:0,g:0},Ft=new $r,Pl=new un;function wl(e,n,t,i,o,a,u){const c=new qe(0);let T=a===!0?0:1,M,v,m=null,_=0,g=null;function L(x){let E=x.isScene===!0?x.background:null;return E&&E.isTexture&&(E=(x.backgroundBlurriness>0?t:n).get(E)),E}function C(x){let E=!1;const N=L(x);N===null?r(c,T):N&&N.isColor&&(r(N,1),E=!0);const R=e.xr.getEnvironmentBlendMode();R==="additive"?i.buffers.color.setClear(0,0,0,1,u):R==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,u),(e.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function f(x,E){const N=L(E);N&&(N.isCubeTexture||N.mapping===In)?(v===void 0&&(v=new wt(new yt(1,1,1),new Wt({name:"BackgroundCubeMaterial",uniforms:rr(bt.backgroundCube.uniforms),vertexShader:bt.backgroundCube.vertexShader,fragmentShader:bt.backgroundCube.fragmentShader,side:At,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),v.geometry.deleteAttribute("normal"),v.geometry.deleteAttribute("uv"),v.onBeforeRender=function(R,D,G){this.matrixWorld.copyPosition(G.matrixWorld)},Object.defineProperty(v.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),o.update(v)),Ft.copy(E.backgroundRotation),Ft.x*=-1,Ft.y*=-1,Ft.z*=-1,N.isCubeTexture&&N.isRenderTargetTexture===!1&&(Ft.y*=-1,Ft.z*=-1),v.material.uniforms.envMap.value=N,v.material.uniforms.flipEnvMap.value=N.isCubeTexture&&N.isRenderTargetTexture===!1?-1:1,v.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,v.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,v.material.uniforms.backgroundRotation.value.setFromMatrix4(Pl.makeRotationFromEuler(Ft)),v.material.toneMapped=st.getTransfer(N.colorSpace)!==$e,(m!==N||_!==N.version||g!==e.toneMapping)&&(v.material.needsUpdate=!0,m=N,_=N.version,g=e.toneMapping),v.layers.enableAll(),x.unshift(v,v.geometry,v.material,0,0,null)):N&&N.isTexture&&(M===void 0&&(M=new wt(new _n(2,2),new Wt({name:"BackgroundMaterial",uniforms:rr(bt.background.uniforms),vertexShader:bt.background.vertexShader,fragmentShader:bt.background.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),M.geometry.deleteAttribute("normal"),Object.defineProperty(M.material,"map",{get:function(){return this.uniforms.t2D.value}}),o.update(M)),M.material.uniforms.t2D.value=N,M.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,M.material.toneMapped=st.getTransfer(N.colorSpace)!==$e,N.matrixAutoUpdate===!0&&N.updateMatrix(),M.material.uniforms.uvTransform.value.copy(N.matrix),(m!==N||_!==N.version||g!==e.toneMapping)&&(M.material.needsUpdate=!0,m=N,_=N.version,g=e.toneMapping),M.layers.enableAll(),x.unshift(M,M.geometry,M.material,0,0,null))}function r(x,E){x.getRGB(Sn,Kr(e)),i.buffers.color.setClear(Sn.r,Sn.g,Sn.b,E,u)}function P(){v!==void 0&&(v.geometry.dispose(),v.material.dispose(),v=void 0),M!==void 0&&(M.geometry.dispose(),M.material.dispose(),M=void 0)}return{getClearColor:function(){return c},setClearColor:function(x,E=1){c.set(x),T=E,r(c,T)},getClearAlpha:function(){return T},setClearAlpha:function(x){T=x,r(c,T)},render:C,addToRenderList:f,dispose:P}}function Ul(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},o=_(null);let a=o,u=!1;function c(d,b,y,X,W){let B=!1;const H=m(X,y,b);a!==H&&(a=H,M(a.object)),B=g(d,X,y,W),B&&L(d,X,y,W),W!==null&&n.update(W,e.ELEMENT_ARRAY_BUFFER),(B||u)&&(u=!1,E(d,b,y,X),W!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(W).buffer))}function T(){return e.createVertexArray()}function M(d){return e.bindVertexArray(d)}function v(d){return e.deleteVertexArray(d)}function m(d,b,y){const X=y.wireframe===!0;let W=i[d.id];W===void 0&&(W={},i[d.id]=W);let B=W[b.id];B===void 0&&(B={},W[b.id]=B);let H=B[X];return H===void 0&&(H=_(T()),B[X]=H),H}function _(d){const b=[],y=[],X=[];for(let W=0;W<t;W++)b[W]=0,y[W]=0,X[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:y,attributeDivisors:X,object:d,attributes:{},index:null}}function g(d,b,y,X){const W=a.attributes,B=b.attributes;let H=0;const Z=y.getAttributes();for(const V in Z)if(Z[V].location>=0){const Me=W[V];let we=B[V];if(we===void 0&&(V==="instanceMatrix"&&d.instanceMatrix&&(we=d.instanceMatrix),V==="instanceColor"&&d.instanceColor&&(we=d.instanceColor)),Me===void 0||Me.attribute!==we||we&&Me.data!==we.data)return!0;H++}return a.attributesNum!==H||a.index!==X}function L(d,b,y,X){const W={},B=b.attributes;let H=0;const Z=y.getAttributes();for(const V in Z)if(Z[V].location>=0){let Me=B[V];Me===void 0&&(V==="instanceMatrix"&&d.instanceMatrix&&(Me=d.instanceMatrix),V==="instanceColor"&&d.instanceColor&&(Me=d.instanceColor));const we={};we.attribute=Me,Me&&Me.data&&(we.data=Me.data),W[V]=we,H++}a.attributes=W,a.attributesNum=H,a.index=X}function C(){const d=a.newAttributes;for(let b=0,y=d.length;b<y;b++)d[b]=0}function f(d){r(d,0)}function r(d,b){const y=a.newAttributes,X=a.enabledAttributes,W=a.attributeDivisors;y[d]=1,X[d]===0&&(e.enableVertexAttribArray(d),X[d]=1),W[d]!==b&&(e.vertexAttribDivisor(d,b),W[d]=b)}function P(){const d=a.newAttributes,b=a.enabledAttributes;for(let y=0,X=b.length;y<X;y++)b[y]!==d[y]&&(e.disableVertexAttribArray(y),b[y]=0)}function x(d,b,y,X,W,B,H){H===!0?e.vertexAttribIPointer(d,b,y,W,B):e.vertexAttribPointer(d,b,y,X,W,B)}function E(d,b,y,X){C();const W=X.attributes,B=y.getAttributes(),H=b.defaultAttributeValues;for(const Z in B){const V=B[Z];if(V.location>=0){let oe=W[Z];if(oe===void 0&&(Z==="instanceMatrix"&&d.instanceMatrix&&(oe=d.instanceMatrix),Z==="instanceColor"&&d.instanceColor&&(oe=d.instanceColor)),oe!==void 0){const Me=oe.normalized,we=oe.itemSize,Be=n.get(oe);if(Be===void 0)continue;const et=Be.buffer,it=Be.type,We=Be.bytesPerElement,Y=it===e.INT||it===e.UNSIGNED_INT||oe.gpuType===zr;if(oe.isInterleavedBufferAttribute){const $=oe.data,fe=$.stride,Ce=oe.offset;if($.isInstancedInterleavedBuffer){for(let Ee=0;Ee<V.locationSize;Ee++)r(V.location+Ee,$.meshPerAttribute);d.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Ee=0;Ee<V.locationSize;Ee++)f(V.location+Ee);e.bindBuffer(e.ARRAY_BUFFER,et);for(let Ee=0;Ee<V.locationSize;Ee++)x(V.location+Ee,we/V.locationSize,it,Me,fe*We,(Ce+we/V.locationSize*Ee)*We,Y)}else{if(oe.isInstancedBufferAttribute){for(let $=0;$<V.locationSize;$++)r(V.location+$,oe.meshPerAttribute);d.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let $=0;$<V.locationSize;$++)f(V.location+$);e.bindBuffer(e.ARRAY_BUFFER,et);for(let $=0;$<V.locationSize;$++)x(V.location+$,we/V.locationSize,it,Me,we*We,we/V.locationSize*$*We,Y)}}else if(H!==void 0){const Me=H[Z];if(Me!==void 0)switch(Me.length){case 2:e.vertexAttrib2fv(V.location,Me);break;case 3:e.vertexAttrib3fv(V.location,Me);break;case 4:e.vertexAttrib4fv(V.location,Me);break;default:e.vertexAttrib1fv(V.location,Me)}}}}P()}function N(){G();for(const d in i){const b=i[d];for(const y in b){const X=b[y];for(const W in X)v(X[W].object),delete X[W];delete b[y]}delete i[d]}}function R(d){if(i[d.id]===void 0)return;const b=i[d.id];for(const y in b){const X=b[y];for(const W in X)v(X[W].object),delete X[W];delete b[y]}delete i[d.id]}function D(d){for(const b in i){const y=i[b];if(y[d.id]===void 0)continue;const X=y[d.id];for(const W in X)v(X[W].object),delete X[W];delete y[d.id]}}function G(){p(),u=!0,a!==o&&(a=o,M(a.object))}function p(){o.geometry=null,o.program=null,o.wireframe=!1}return{setup:c,reset:G,resetDefaultState:p,dispose:N,releaseStatesOfGeometry:R,releaseStatesOfProgram:D,initAttributes:C,enableAttribute:f,disableUnusedAttributes:P}}function Ll(e,n,t){let i;function o(M){i=M}function a(M,v){e.drawArrays(i,M,v),t.update(v,i,1)}function u(M,v,m){m!==0&&(e.drawArraysInstanced(i,M,v,m),t.update(v,i,m))}function c(M,v,m){if(m===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,M,0,v,0,m);let g=0;for(let L=0;L<m;L++)g+=v[L];t.update(g,i,1)}function T(M,v,m,_){if(m===0)return;const g=n.get("WEBGL_multi_draw");if(g===null)for(let L=0;L<M.length;L++)u(M[L],v[L],_[L]);else{g.multiDrawArraysInstancedWEBGL(i,M,0,v,0,_,0,m);let L=0;for(let C=0;C<m;C++)L+=v[C]*_[C];t.update(L,i,1)}}this.setMode=o,this.render=a,this.renderInstances=u,this.renderMultiDraw=c,this.renderMultiDrawInstances=T}function Dl(e,n,t,i){let o;function a(){if(o!==void 0)return o;if(n.has("EXT_texture_filter_anisotropic")===!0){const D=n.get("EXT_texture_filter_anisotropic");o=e.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else o=0;return o}function u(D){return!(D!==Dt&&i.convert(D)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function c(D){const G=D===Ln&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(D!==zt&&i.convert(D)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&D!==Vt&&!G)}function T(D){if(D==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let M=t.precision!==void 0?t.precision:"highp";const v=T(M);v!==M&&(console.warn("THREE.WebGLRenderer:",M,"not supported, using",v,"instead."),M=v);const m=t.logarithmicDepthBuffer===!0,_=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),g=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),L=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),C=e.getParameter(e.MAX_TEXTURE_SIZE),f=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),r=e.getParameter(e.MAX_VERTEX_ATTRIBS),P=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),x=e.getParameter(e.MAX_VARYING_VECTORS),E=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),N=L>0,R=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:T,textureFormatReadable:u,textureTypeReadable:c,precision:M,logarithmicDepthBuffer:m,reversedDepthBuffer:_,maxTextures:g,maxVertexTextures:L,maxTextureSize:C,maxCubemapSize:f,maxAttributes:r,maxVertexUniforms:P,maxVaryings:x,maxFragmentUniforms:E,vertexTextures:N,maxSamples:R}}function Il(e){const n=this;let t=null,i=0,o=!1,a=!1;const u=new Ka,c=new He,T={value:null,needsUpdate:!1};this.uniform=T,this.numPlanes=0,this.numIntersection=0,this.init=function(m,_){const g=m.length!==0||_||i!==0||o;return o=_,i=m.length,g},this.beginShadows=function(){a=!0,v(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(m,_){t=v(m,_,0)},this.setState=function(m,_,g){const L=m.clippingPlanes,C=m.clipIntersection,f=m.clipShadows,r=e.get(m);if(!o||L===null||L.length===0||a&&!f)a?v(null):M();else{const P=a?0:i,x=P*4;let E=r.clippingState||null;T.value=E,E=v(L,_,x,g);for(let N=0;N!==x;++N)E[N]=t[N];r.clippingState=E,this.numIntersection=C?this.numPlanes:0,this.numPlanes+=P}};function M(){T.value!==t&&(T.value=t,T.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function v(m,_,g,L){const C=m!==null?m.length:0;let f=null;if(C!==0){if(f=T.value,L!==!0||f===null){const r=g+C*4,P=_.matrixWorldInverse;c.getNormalMatrix(P),(f===null||f.length<r)&&(f=new Float32Array(r));for(let x=0,E=g;x!==C;++x,E+=4)u.copy(m[x]).applyMatrix4(P,c),u.normal.toArray(f,E),f[E+3]=u.constant}T.value=f,T.needsUpdate=!0}return n.numPlanes=C,n.numIntersection=0,f}}function yl(e){let n=new WeakMap;function t(u,c){return c===ai?u.mapping=pn:c===oi&&(u.mapping=jt),u}function i(u){if(u&&u.isTexture){const c=u.mapping;if(c===ai||c===oi)if(n.has(u)){const T=n.get(u).texture;return t(T,u.mapping)}else{const T=u.image;if(T&&T.height>0){const M=new lo(T.height);return M.fromEquirectangularTexture(e,u),n.set(u,M),u.addEventListener("dispose",o),t(M.texture,u.mapping)}else return null}}return u}function o(u){const c=u.target;c.removeEventListener("dispose",o);const T=n.get(c);T!==void 0&&(n.delete(c),T.dispose())}function a(){n=new WeakMap}return{get:i,dispose:a}}const $t=4,fr=[.125,.215,.35,.446,.526,.582],Ht=20,Wn=new Fr,ur=new qe;let Xn=null,Yn=0,qn=0,Kn=!1;const Gt=(1+Math.sqrt(5))/2,Yt=1/Gt,dr=[new Fe(-Gt,Yt,0),new Fe(Gt,Yt,0),new Fe(-Yt,0,Gt),new Fe(Yt,0,Gt),new Fe(0,Gt,-Yt),new Fe(0,Gt,Yt),new Fe(-1,1,-1),new Fe(1,1,-1),new Fe(-1,1,1),new Fe(1,1,1)],Nl=new Fe;class ci{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(n,t=0,i=.1,o=100,a={}){const{size:u=256,position:c=Nl}=a;Xn=this._renderer.getRenderTarget(),Yn=this._renderer.getActiveCubeFace(),qn=this._renderer.getActiveMipmapLevel(),Kn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(u);const T=this._allocateTargets();return T.depthBuffer=!0,this._sceneToCubeUV(n,i,o,T,c),t>0&&this._blur(T,0,0,t),this._applyPMREM(T),this._cleanup(T),T}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodPlanes.length;n++)this._lodPlanes[n].dispose()}_cleanup(n){this._renderer.setRenderTarget(Xn,Yn,qn),this._renderer.xr.enabled=Kn,n.scissorTest=!1,Mn(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===pn||n.mapping===jt?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),Xn=this._renderer.getRenderTarget(),Yn=this._renderer.getActiveCubeFace(),qn=this._renderer.getActiveMipmapLevel(),Kn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Kt,minFilter:Kt,generateMipmaps:!1,type:Ln,format:Dt,colorSpace:Dn,depthBuffer:!1},o=pr(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pr(n,t,i);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Ol(a)),this._blurMaterial=Fl(a,n,t)}return o}_compileMaterial(n){const t=new wt(this._lodPlanes[0],n);this._renderer.compile(t,Wn)}_sceneToCubeUV(n,t,i,o,a){const T=new xn(90,1,t,i),M=[1,-1,1,1,1,1],v=[1,1,1,-1,-1,-1],m=this._renderer,_=m.autoClear,g=m.toneMapping;m.getClearColor(ur),m.toneMapping=It,m.autoClear=!1,m.state.buffers.depth.getReversed()&&(m.setRenderTarget(o),m.clearDepth(),m.setRenderTarget(null));const C=new en({name:"PMREM.Background",side:At,depthWrite:!1,depthTest:!1}),f=new wt(new yt,C);let r=!1;const P=n.background;P?P.isColor&&(C.color.copy(P),n.background=null,r=!0):(C.color.copy(ur),r=!0);for(let x=0;x<6;x++){const E=x%3;E===0?(T.up.set(0,M[x],0),T.position.set(a.x,a.y,a.z),T.lookAt(a.x+v[x],a.y,a.z)):E===1?(T.up.set(0,0,M[x]),T.position.set(a.x,a.y,a.z),T.lookAt(a.x,a.y+v[x],a.z)):(T.up.set(0,M[x],0),T.position.set(a.x,a.y,a.z),T.lookAt(a.x,a.y,a.z+v[x]));const N=this._cubeSize;Mn(o,E*N,x>2?N:0,N,N),m.setRenderTarget(o),r&&m.render(f,T),m.render(n,T)}f.geometry.dispose(),f.material.dispose(),m.toneMapping=g,m.autoClear=_,n.background=P}_textureToCubeUV(n,t){const i=this._renderer,o=n.mapping===pn||n.mapping===jt;o?(this._cubemapMaterial===null&&(this._cubemapMaterial=mr()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hr());const a=o?this._cubemapMaterial:this._equirectMaterial,u=new wt(this._lodPlanes[0],a),c=a.uniforms;c.envMap.value=n;const T=this._cubeSize;Mn(t,0,0,3*T,2*T),i.setRenderTarget(t),i.render(u,Wn)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const o=this._lodPlanes.length;for(let a=1;a<o;a++){const u=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),c=dr[(o-a-1)%dr.length];this._blur(n,a-1,a,u,c)}t.autoClear=i}_blur(n,t,i,o,a){const u=this._pingPongRenderTarget;this._halfBlur(n,u,t,i,o,"latitudinal",a),this._halfBlur(u,n,i,i,o,"longitudinal",a)}_halfBlur(n,t,i,o,a,u,c){const T=this._renderer,M=this._blurMaterial;u!=="latitudinal"&&u!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const v=3,m=new wt(this._lodPlanes[o],M),_=M.uniforms,g=this._sizeLods[i]-1,L=isFinite(a)?Math.PI/(2*g):2*Math.PI/(2*Ht-1),C=a/L,f=isFinite(a)?1+Math.floor(v*C):Ht;f>Ht&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${Ht}`);const r=[];let P=0;for(let D=0;D<Ht;++D){const G=D/C,p=Math.exp(-G*G/2);r.push(p),D===0?P+=p:D<f&&(P+=2*p)}for(let D=0;D<r.length;D++)r[D]=r[D]/P;_.envMap.value=n.texture,_.samples.value=f,_.weights.value=r,_.latitudinal.value=u==="latitudinal",c&&(_.poleAxis.value=c);const{_lodMax:x}=this;_.dTheta.value=L,_.mipInt.value=x-i;const E=this._sizeLods[o],N=3*E*(o>x-$t?o-x+$t:0),R=4*(this._cubeSize-E);Mn(t,N,R,3*E,2*E),T.setRenderTarget(t),T.render(m,Wn)}}function Ol(e){const n=[],t=[],i=[];let o=e;const a=e-$t+1+fr.length;for(let u=0;u<a;u++){const c=Math.pow(2,o);t.push(c);let T=1/c;u>e-$t?T=fr[u-e+$t-1]:u===0&&(T=0),i.push(T);const M=1/(c-2),v=-M,m=1+M,_=[v,v,m,v,m,m,v,v,m,m,v,m],g=6,L=6,C=3,f=2,r=1,P=new Float32Array(C*L*g),x=new Float32Array(f*L*g),E=new Float32Array(r*L*g);for(let R=0;R<g;R++){const D=R%3*2/3-1,G=R>2?0:-1,p=[D,G,0,D+2/3,G,0,D+2/3,G+1,0,D,G,0,D+2/3,G+1,0,D,G+1,0];P.set(p,C*L*R),x.set(_,f*L*R);const d=[R,R,R,R,R,R];E.set(d,r*L*R)}const N=new mi;N.setAttribute("position",new sn(P,C)),N.setAttribute("uv",new sn(x,f)),N.setAttribute("faceIndex",new sn(E,r)),n.push(N),o>$t&&o--}return{lodPlanes:n,sizeLods:t,sigmas:i}}function pr(e,n,t){const i=new Jt(e,n,t);return i.texture.mapping=In,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Mn(e,n,t,i,o){e.viewport.set(n,t,i,o),e.scissor.set(n,t,i,o)}function Fl(e,n,t){const i=new Float32Array(Ht),o=new Fe(0,1,0);return new Wt({name:"SphericalGaussianBlur",defines:{n:Ht,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:o}},vertexShader:vi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:kt,depthTest:!1,depthWrite:!1})}function hr(){return new Wt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:vi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:kt,depthTest:!1,depthWrite:!1})}function mr(){return new Wt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:kt,depthTest:!1,depthWrite:!1})}function vi(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Bl(e){let n=new WeakMap,t=null;function i(c){if(c&&c.isTexture){const T=c.mapping,M=T===ai||T===oi,v=T===pn||T===jt;if(M||v){let m=n.get(c);const _=m!==void 0?m.texture.pmremVersion:0;if(c.isRenderTargetTexture&&c.pmremVersion!==_)return t===null&&(t=new ci(e)),m=M?t.fromEquirectangular(c,m):t.fromCubemap(c,m),m.texture.pmremVersion=c.pmremVersion,n.set(c,m),m.texture;if(m!==void 0)return m.texture;{const g=c.image;return M&&g&&g.height>0||v&&g&&o(g)?(t===null&&(t=new ci(e)),m=M?t.fromEquirectangular(c):t.fromCubemap(c),m.texture.pmremVersion=c.pmremVersion,n.set(c,m),c.addEventListener("dispose",a),m.texture):null}}}return c}function o(c){let T=0;const M=6;for(let v=0;v<M;v++)c[v]!==void 0&&T++;return T===M}function a(c){const T=c.target;T.removeEventListener("dispose",a);const M=n.get(T);M!==void 0&&(n.delete(T),M.dispose())}function u(){n=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:u}}function Gl(e){const n={};function t(i){if(n[i]!==void 0)return n[i];let o;switch(i){case"WEBGL_depth_texture":o=e.getExtension("WEBGL_depth_texture")||e.getExtension("MOZ_WEBGL_depth_texture")||e.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":o=e.getExtension("EXT_texture_filter_anisotropic")||e.getExtension("MOZ_EXT_texture_filter_anisotropic")||e.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":o=e.getExtension("WEBGL_compressed_texture_s3tc")||e.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":o=e.getExtension("WEBGL_compressed_texture_pvrtc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:o=e.getExtension(i)}return n[i]=o,o}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const o=t(i);return o===null&&Qn("THREE.WebGLRenderer: "+i+" extension not supported."),o}}}function Hl(e,n,t,i){const o={},a=new WeakMap;function u(m){const _=m.target;_.index!==null&&n.remove(_.index);for(const L in _.attributes)n.remove(_.attributes[L]);_.removeEventListener("dispose",u),delete o[_.id];const g=a.get(_);g&&(n.remove(g),a.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(m,_){return o[_.id]===!0||(_.addEventListener("dispose",u),o[_.id]=!0,t.memory.geometries++),_}function T(m){const _=m.attributes;for(const g in _)n.update(_[g],e.ARRAY_BUFFER)}function M(m){const _=[],g=m.index,L=m.attributes.position;let C=0;if(g!==null){const P=g.array;C=g.version;for(let x=0,E=P.length;x<E;x+=3){const N=P[x+0],R=P[x+1],D=P[x+2];_.push(N,R,R,D,D,N)}}else if(L!==void 0){const P=L.array;C=L.version;for(let x=0,E=P.length/3-1;x<E;x+=3){const N=x+0,R=x+1,D=x+2;_.push(N,R,R,D,D,N)}}else return;const f=new(_o(_)?ho:mo)(_,1);f.version=C;const r=a.get(m);r&&n.remove(r),a.set(m,f)}function v(m){const _=a.get(m);if(_){const g=m.index;g!==null&&_.version<g.version&&M(m)}else M(m);return a.get(m)}return{get:c,update:T,getWireframeAttribute:v}}function Vl(e,n,t){let i;function o(_){i=_}let a,u;function c(_){a=_.type,u=_.bytesPerElement}function T(_,g){e.drawElements(i,g,a,_*u),t.update(g,i,1)}function M(_,g,L){L!==0&&(e.drawElementsInstanced(i,g,a,_*u,L),t.update(g,i,L))}function v(_,g,L){if(L===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,g,0,a,_,0,L);let f=0;for(let r=0;r<L;r++)f+=g[r];t.update(f,i,1)}function m(_,g,L,C){if(L===0)return;const f=n.get("WEBGL_multi_draw");if(f===null)for(let r=0;r<_.length;r++)M(_[r]/u,g[r],C[r]);else{f.multiDrawElementsInstancedWEBGL(i,g,0,a,_,0,C,0,L);let r=0;for(let P=0;P<L;P++)r+=g[P]*C[P];t.update(r,i,1)}}this.setMode=o,this.setIndex=c,this.render=T,this.renderInstances=M,this.renderMultiDraw=v,this.renderMultiDrawInstances=m}function kl(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,u,c){switch(t.calls++,u){case e.TRIANGLES:t.triangles+=c*(a/3);break;case e.LINES:t.lines+=c*(a/2);break;case e.LINE_STRIP:t.lines+=c*(a-1);break;case e.LINE_LOOP:t.lines+=c*a;break;case e.POINTS:t.points+=c*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",u);break}}function o(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:o,update:i}}function zl(e,n,t){const i=new WeakMap,o=new gt;function a(u,c,T){const M=u.morphTargetInfluences,v=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,m=v!==void 0?v.length:0;let _=i.get(c);if(_===void 0||_.count!==m){let p=function(){D.dispose(),i.delete(c),c.removeEventListener("dispose",p)};_!==void 0&&_.texture.dispose();const g=c.morphAttributes.position!==void 0,L=c.morphAttributes.normal!==void 0,C=c.morphAttributes.color!==void 0,f=c.morphAttributes.position||[],r=c.morphAttributes.normal||[],P=c.morphAttributes.color||[];let x=0;g===!0&&(x=1),L===!0&&(x=2),C===!0&&(x=3);let E=c.attributes.position.count*x,N=1;E>n.maxTextureSize&&(N=Math.ceil(E/n.maxTextureSize),E=n.maxTextureSize);const R=new Float32Array(E*N*4*m),D=new qr(R,E,N,m);D.type=Vt,D.needsUpdate=!0;const G=x*4;for(let d=0;d<m;d++){const b=f[d],y=r[d],X=P[d],W=E*N*4*d;for(let B=0;B<b.count;B++){const H=B*G;g===!0&&(o.fromBufferAttribute(b,B),R[W+H+0]=o.x,R[W+H+1]=o.y,R[W+H+2]=o.z,R[W+H+3]=0),L===!0&&(o.fromBufferAttribute(y,B),R[W+H+4]=o.x,R[W+H+5]=o.y,R[W+H+6]=o.z,R[W+H+7]=0),C===!0&&(o.fromBufferAttribute(X,B),R[W+H+8]=o.x,R[W+H+9]=o.y,R[W+H+10]=o.z,R[W+H+11]=X.itemSize===4?o.w:1)}}_={count:m,texture:D,size:new dt(E,N)},i.set(c,_),c.addEventListener("dispose",p)}if(u.isInstancedMesh===!0&&u.morphTexture!==null)T.getUniforms().setValue(e,"morphTexture",u.morphTexture,t);else{let g=0;for(let C=0;C<M.length;C++)g+=M[C];const L=c.morphTargetsRelative?1:1-g;T.getUniforms().setValue(e,"morphTargetBaseInfluence",L),T.getUniforms().setValue(e,"morphTargetInfluences",M)}T.getUniforms().setValue(e,"morphTargetsTexture",_.texture,t),T.getUniforms().setValue(e,"morphTargetsTextureSize",_.size)}return{update:a}}function Wl(e,n,t,i){let o=new WeakMap;function a(T){const M=i.render.frame,v=T.geometry,m=n.get(T,v);if(o.get(m)!==M&&(n.update(m),o.set(m,M)),T.isInstancedMesh&&(T.hasEventListener("dispose",c)===!1&&T.addEventListener("dispose",c),o.get(T)!==M&&(t.update(T.instanceMatrix,e.ARRAY_BUFFER),T.instanceColor!==null&&t.update(T.instanceColor,e.ARRAY_BUFFER),o.set(T,M))),T.isSkinnedMesh){const _=T.skeleton;o.get(_)!==M&&(_.update(),o.set(_,M))}return m}function u(){o=new WeakMap}function c(T){const M=T.target;M.removeEventListener("dispose",c),t.remove(M.instanceMatrix),M.instanceColor!==null&&t.remove(M.instanceColor)}return{update:a,dispose:u}}const na=new Qr,_r=new Br(1,1),ia=new qr,ra=new Co,aa=new bo,gr=[],vr=[],Er=new Float32Array(16),Sr=new Float32Array(9),Mr=new Float32Array(4);function tn(e,n,t){const i=e[0];if(i<=0||i>0)return e;const o=n*t;let a=gr[o];if(a===void 0&&(a=new Float32Array(o),gr[o]=a),n!==0){i.toArray(a,0);for(let u=1,c=0;u!==n;++u)c+=t,e[u].toArray(a,c)}return a}function lt(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function ft(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function yn(e,n){let t=vr[n];t===void 0&&(t=new Int32Array(n),vr[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function Xl(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function Yl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2fv(this.addr,n),ft(t,n)}}function ql(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(lt(t,n))return;e.uniform3fv(this.addr,n),ft(t,n)}}function Kl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4fv(this.addr,n),ft(t,n)}}function $l(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),ft(t,n)}else{if(lt(t,i))return;Mr.set(i),e.uniformMatrix2fv(this.addr,!1,Mr),ft(t,i)}}function Zl(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),ft(t,n)}else{if(lt(t,i))return;Sr.set(i),e.uniformMatrix3fv(this.addr,!1,Sr),ft(t,i)}}function Ql(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),ft(t,n)}else{if(lt(t,i))return;Er.set(i),e.uniformMatrix4fv(this.addr,!1,Er),ft(t,i)}}function Jl(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function jl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2iv(this.addr,n),ft(t,n)}}function ef(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(lt(t,n))return;e.uniform3iv(this.addr,n),ft(t,n)}}function tf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4iv(this.addr,n),ft(t,n)}}function nf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function rf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2uiv(this.addr,n),ft(t,n)}}function af(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(lt(t,n))return;e.uniform3uiv(this.addr,n),ft(t,n)}}function of(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4uiv(this.addr,n),ft(t,n)}}function sf(e,n,t){const i=this.cache,o=t.allocateTextureUnit();i[0]!==o&&(e.uniform1i(this.addr,o),i[0]=o);let a;this.type===e.SAMPLER_2D_SHADOW?(_r.compareFunction=Gr,a=_r):a=na,t.setTexture2D(n||a,o)}function cf(e,n,t){const i=this.cache,o=t.allocateTextureUnit();i[0]!==o&&(e.uniform1i(this.addr,o),i[0]=o),t.setTexture3D(n||ra,o)}function lf(e,n,t){const i=this.cache,o=t.allocateTextureUnit();i[0]!==o&&(e.uniform1i(this.addr,o),i[0]=o),t.setTextureCube(n||aa,o)}function ff(e,n,t){const i=this.cache,o=t.allocateTextureUnit();i[0]!==o&&(e.uniform1i(this.addr,o),i[0]=o),t.setTexture2DArray(n||ia,o)}function uf(e){switch(e){case 5126:return Xl;case 35664:return Yl;case 35665:return ql;case 35666:return Kl;case 35674:return $l;case 35675:return Zl;case 35676:return Ql;case 5124:case 35670:return Jl;case 35667:case 35671:return jl;case 35668:case 35672:return ef;case 35669:case 35673:return tf;case 5125:return nf;case 36294:return rf;case 36295:return af;case 36296:return of;case 35678:case 36198:case 36298:case 36306:case 35682:return sf;case 35679:case 36299:case 36307:return cf;case 35680:case 36300:case 36308:case 36293:return lf;case 36289:case 36303:case 36311:case 36292:return ff}}function df(e,n){e.uniform1fv(this.addr,n)}function pf(e,n){const t=tn(n,this.size,2);e.uniform2fv(this.addr,t)}function hf(e,n){const t=tn(n,this.size,3);e.uniform3fv(this.addr,t)}function mf(e,n){const t=tn(n,this.size,4);e.uniform4fv(this.addr,t)}function _f(e,n){const t=tn(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function gf(e,n){const t=tn(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function vf(e,n){const t=tn(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function Ef(e,n){e.uniform1iv(this.addr,n)}function Sf(e,n){e.uniform2iv(this.addr,n)}function Mf(e,n){e.uniform3iv(this.addr,n)}function Tf(e,n){e.uniform4iv(this.addr,n)}function xf(e,n){e.uniform1uiv(this.addr,n)}function Af(e,n){e.uniform2uiv(this.addr,n)}function Rf(e,n){e.uniform3uiv(this.addr,n)}function bf(e,n){e.uniform4uiv(this.addr,n)}function Cf(e,n,t){const i=this.cache,o=n.length,a=yn(t,o);lt(i,a)||(e.uniform1iv(this.addr,a),ft(i,a));for(let u=0;u!==o;++u)t.setTexture2D(n[u]||na,a[u])}function Pf(e,n,t){const i=this.cache,o=n.length,a=yn(t,o);lt(i,a)||(e.uniform1iv(this.addr,a),ft(i,a));for(let u=0;u!==o;++u)t.setTexture3D(n[u]||ra,a[u])}function wf(e,n,t){const i=this.cache,o=n.length,a=yn(t,o);lt(i,a)||(e.uniform1iv(this.addr,a),ft(i,a));for(let u=0;u!==o;++u)t.setTextureCube(n[u]||aa,a[u])}function Uf(e,n,t){const i=this.cache,o=n.length,a=yn(t,o);lt(i,a)||(e.uniform1iv(this.addr,a),ft(i,a));for(let u=0;u!==o;++u)t.setTexture2DArray(n[u]||ia,a[u])}function Lf(e){switch(e){case 5126:return df;case 35664:return pf;case 35665:return hf;case 35666:return mf;case 35674:return _f;case 35675:return gf;case 35676:return vf;case 5124:case 35670:return Ef;case 35667:case 35671:return Sf;case 35668:case 35672:return Mf;case 35669:case 35673:return Tf;case 5125:return xf;case 36294:return Af;case 36295:return Rf;case 36296:return bf;case 35678:case 36198:case 36298:case 36306:case 35682:return Cf;case 35679:case 36299:case 36307:return Pf;case 35680:case 36300:case 36308:case 36293:return wf;case 36289:case 36303:case 36311:case 36292:return Uf}}class Df{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=uf(t.type)}}class If{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Lf(t.type)}}class yf{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const o=this.seq;for(let a=0,u=o.length;a!==u;++a){const c=o[a];c.setValue(n,t[c.id],i)}}}const $n=/(\w+)(\])?(\[|\.)?/g;function Tr(e,n){e.seq.push(n),e.map[n.id]=n}function Nf(e,n,t){const i=e.name,o=i.length;for($n.lastIndex=0;;){const a=$n.exec(i),u=$n.lastIndex;let c=a[1];const T=a[2]==="]",M=a[3];if(T&&(c=c|0),M===void 0||M==="["&&u+2===o){Tr(t,M===void 0?new Df(c,e,n):new If(c,e,n));break}else{let m=t.map[c];m===void 0&&(m=new yf(c),Tr(t,m)),t=m}}}class Rn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const a=n.getActiveUniform(t,o),u=n.getUniformLocation(t,a.name);Nf(a,u,this)}}setValue(n,t,i,o){const a=this.map[t];a!==void 0&&a.setValue(n,i,o)}setOptional(n,t,i){const o=t[i];o!==void 0&&this.setValue(n,i,o)}static upload(n,t,i,o){for(let a=0,u=t.length;a!==u;++a){const c=t[a],T=i[c.id];T.needsUpdate!==!1&&c.setValue(n,T.value,o)}}static seqWithValue(n,t){const i=[];for(let o=0,a=n.length;o!==a;++o){const u=n[o];u.id in t&&i.push(u)}return i}}function xr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const Of=37297;let Ff=0;function Bf(e,n){const t=e.split(`
`),i=[],o=Math.max(n-6,0),a=Math.min(n+6,t.length);for(let u=o;u<a;u++){const c=u+1;i.push(`${c===n?">":" "} ${c}: ${t[u]}`)}return i.join(`
`)}const Ar=new He;function Gf(e){st._getMatrix(Ar,st.workingColorSpace,e);const n=`mat3( ${Ar.elements.map(t=>t.toFixed(4))} )`;switch(st.getTransfer(e)){case Zr:return[n,"LinearTransferOETF"];case $e:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function Rr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),a=(e.getShaderInfoLog(n)||"").trim();if(i&&a==="")return"";const u=/ERROR: 0:(\d+)/.exec(a);if(u){const c=parseInt(u[1]);return t.toUpperCase()+`

`+a+`

`+Bf(e.getShaderSource(n),c)}else return a}function Hf(e,n){const t=Gf(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Vf(e,n){let t;switch(n){case Ro:t="Linear";break;case Ao:t="Reinhard";break;case xo:t="Cineon";break;case To:t="ACESFilmic";break;case Mo:t="AgX";break;case So:t="Neutral";break;case Eo:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",n),t="Linear"}return"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Tn=new Fe;function kf(){st.getLuminanceCoefficients(Tn);const e=Tn.x.toFixed(4),n=Tn.y.toFixed(4),t=Tn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zf(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(on).join(`
`)}function Wf(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function Xf(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let o=0;o<i;o++){const a=e.getActiveAttrib(n,o),u=a.name;let c=1;a.type===e.FLOAT_MAT2&&(c=2),a.type===e.FLOAT_MAT3&&(c=3),a.type===e.FLOAT_MAT4&&(c=4),t[u]={type:a.type,location:e.getAttribLocation(n,u),locationSize:c}}return t}function on(e){return e!==""}function br(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function Cr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const Yf=/^[ \t]*#include +<([\w\d./]+)>/gm;function li(e){return e.replace(Yf,Kf)}const qf=new Map;function Kf(e,n){let t=Ie[n];if(t===void 0){const i=qf.get(n);if(i!==void 0)t=Ie[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("Can not resolve #include <"+n+">")}return li(t)}const $f=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pr(e){return e.replace($f,Zf)}function Zf(e,n,t,i){let o="";for(let a=parseInt(n);a<parseInt(t);a++)o+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return o}function wr(e){let n=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}function Qf(e){let n="SHADOWMAP_TYPE_BASIC";return e.shadowMapType===_i?n="SHADOWMAP_TYPE_PCF":e.shadowMapType===vo?n="SHADOWMAP_TYPE_PCF_SOFT":e.shadowMapType===Lt&&(n="SHADOWMAP_TYPE_VSM"),n}function Jf(e){let n="ENVMAP_TYPE_CUBE";if(e.envMap)switch(e.envMapMode){case pn:case jt:n="ENVMAP_TYPE_CUBE";break;case In:n="ENVMAP_TYPE_CUBE_UV";break}return n}function jf(e){let n="ENVMAP_MODE_REFLECTION";return e.envMap&&e.envMapMode===jt&&(n="ENVMAP_MODE_REFRACTION"),n}function eu(e){let n="ENVMAP_BLENDING_NONE";if(e.envMap)switch(e.combine){case Lo:n="ENVMAP_BLENDING_MULTIPLY";break;case Uo:n="ENVMAP_BLENDING_MIX";break;case wo:n="ENVMAP_BLENDING_ADD";break}return n}function tu(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function nu(e,n,t,i){const o=e.getContext(),a=t.defines;let u=t.vertexShader,c=t.fragmentShader;const T=Qf(t),M=Jf(t),v=jf(t),m=eu(t),_=tu(t),g=zf(t),L=Wf(a),C=o.createProgram();let f,r,P=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,L].filter(on).join(`
`),f.length>0&&(f+=`
`),r=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,L].filter(on).join(`
`),r.length>0&&(r+=`
`)):(f=[wr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,L,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+v:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+T:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(on).join(`
`),r=[wr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,L,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+M:"",t.envMap?"#define "+v:"",t.envMap?"#define "+m:"",_?"#define CUBEUV_TEXEL_WIDTH "+_.texelWidth:"",_?"#define CUBEUV_TEXEL_HEIGHT "+_.texelHeight:"",_?"#define CUBEUV_MAX_MIP "+_.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+T:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==It?"#define TONE_MAPPING":"",t.toneMapping!==It?Ie.tonemapping_pars_fragment:"",t.toneMapping!==It?Vf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ie.colorspace_pars_fragment,Hf("linearToOutputTexel",t.outputColorSpace),kf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(on).join(`
`)),u=li(u),u=br(u,t),u=Cr(u,t),c=li(c),c=br(c,t),c=Cr(c,t),u=Pr(u),c=Pr(c),t.isRawShaderMaterial!==!0&&(P=`#version 300 es
`,f=[g,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,r=["#define varying in",t.glslVersion===or?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===or?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+r);const x=P+f+u,E=P+r+c,N=xr(o,o.VERTEX_SHADER,x),R=xr(o,o.FRAGMENT_SHADER,E);o.attachShader(C,N),o.attachShader(C,R),t.index0AttributeName!==void 0?o.bindAttribLocation(C,0,t.index0AttributeName):t.morphTargets===!0&&o.bindAttribLocation(C,0,"position"),o.linkProgram(C);function D(b){if(e.debug.checkShaderErrors){const y=o.getProgramInfoLog(C)||"",X=o.getShaderInfoLog(N)||"",W=o.getShaderInfoLog(R)||"",B=y.trim(),H=X.trim(),Z=W.trim();let V=!0,oe=!0;if(o.getProgramParameter(C,o.LINK_STATUS)===!1)if(V=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(o,C,N,R);else{const Me=Rr(o,N,"vertex"),we=Rr(o,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+o.getError()+" - VALIDATE_STATUS "+o.getProgramParameter(C,o.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+B+`
`+Me+`
`+we)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(H===""||Z==="")&&(oe=!1);oe&&(b.diagnostics={runnable:V,programLog:B,vertexShader:{log:H,prefix:f},fragmentShader:{log:Z,prefix:r}})}o.deleteShader(N),o.deleteShader(R),G=new Rn(o,C),p=Xf(o,C)}let G;this.getUniforms=function(){return G===void 0&&D(this),G};let p;this.getAttributes=function(){return p===void 0&&D(this),p};let d=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return d===!1&&(d=o.getProgramParameter(C,Of)),d},this.destroy=function(){i.releaseStatesOfProgram(this),o.deleteProgram(C),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Ff++,this.cacheKey=n,this.usedTimes=1,this.program=C,this.vertexShader=N,this.fragmentShader=R,this}let iu=0;class ru{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n){const t=n.vertexShader,i=n.fragmentShader,o=this._getShaderStage(t),a=this._getShaderStage(i),u=this._getShaderCacheForMaterial(n);return u.has(o)===!1&&(u.add(o),o.usedTimes++),u.has(a)===!1&&(u.add(a),a.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderID(n){return this._getShaderStage(n.vertexShader).id}getFragmentShaderID(n){return this._getShaderStage(n.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new au(n),t.set(n,i)),i}}class au{constructor(n){this.id=iu++,this.code=n,this.usedTimes=0}}function ou(e,n,t,i,o,a,u){const c=new go,T=new ru,M=new Set,v=[],m=o.logarithmicDepthBuffer,_=o.vertexTextures;let g=o.precision;const L={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function C(p){return M.add(p),p===0?"uv":`uv${p}`}function f(p,d,b,y,X){const W=y.fog,B=X.geometry,H=p.isMeshStandardMaterial?y.environment:null,Z=(p.isMeshStandardMaterial?t:n).get(p.envMap||H),V=Z&&Z.mapping===In?Z.image.height:null,oe=L[p.type];p.precision!==null&&(g=o.getMaxPrecision(p.precision),g!==p.precision&&console.warn("THREE.WebGLProgram.getParameters:",p.precision,"not supported, using",g,"instead."));const Me=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,we=Me!==void 0?Me.length:0;let Be=0;B.morphAttributes.position!==void 0&&(Be=1),B.morphAttributes.normal!==void 0&&(Be=2),B.morphAttributes.color!==void 0&&(Be=3);let et,it,We,Y;if(oe){const Ve=bt[oe];et=Ve.vertexShader,it=Ve.fragmentShader}else et=p.vertexShader,it=p.fragmentShader,T.update(p),We=T.getVertexShaderID(p),Y=T.getFragmentShaderID(p);const $=e.getRenderTarget(),fe=e.state.buffers.depth.getReversed(),Ce=X.isInstancedMesh===!0,Ee=X.isBatchedMesh===!0,Oe=!!p.map,pt=!!p.matcap,S=!!Z,Ze=!!p.aoMap,Ue=!!p.lightMap,Re=!!p.bumpMap,pe=!!p.normalMap,Qe=!!p.displacementMap,he=!!p.emissiveMap,De=!!p.metalnessMap,ut=!!p.roughnessMap,at=p.anisotropy>0,h=p.clearcoat>0,s=p.dispersion>0,I=p.iridescence>0,z=p.sheen>0,K=p.transmission>0,k=at&&!!p.anisotropyMap,ve=h&&!!p.clearcoatMap,te=h&&!!p.clearcoatNormalMap,me=h&&!!p.clearcoatRoughnessMap,_e=I&&!!p.iridescenceMap,j=I&&!!p.iridescenceThicknessMap,se=z&&!!p.sheenColorMap,Ae=z&&!!p.sheenRoughnessMap,ge=!!p.specularMap,re=!!p.specularColorMap,Le=!!p.specularIntensityMap,A=K&&!!p.transmissionMap,ee=K&&!!p.thicknessMap,ne=!!p.gradientMap,le=!!p.alphaMap,Q=p.alphaTest>0,q=!!p.alphaHash,de=!!p.extensions;let Pe=It;p.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(Pe=e.toneMapping);const Ye={shaderID:oe,shaderType:p.type,shaderName:p.name,vertexShader:et,fragmentShader:it,defines:p.defines,customVertexShaderID:We,customFragmentShaderID:Y,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:g,batching:Ee,batchingColor:Ee&&X._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&X.instanceColor!==null,instancingMorph:Ce&&X.morphTexture!==null,supportsVertexTextures:_,outputColorSpace:$===null?e.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Dn,alphaToCoverage:!!p.alphaToCoverage,map:Oe,matcap:pt,envMap:S,envMapMode:S&&Z.mapping,envMapCubeUVHeight:V,aoMap:Ze,lightMap:Ue,bumpMap:Re,normalMap:pe,displacementMap:_&&Qe,emissiveMap:he,normalMapObjectSpace:pe&&p.normalMapType===po,normalMapTangentSpace:pe&&p.normalMapType===uo,metalnessMap:De,roughnessMap:ut,anisotropy:at,anisotropyMap:k,clearcoat:h,clearcoatMap:ve,clearcoatNormalMap:te,clearcoatRoughnessMap:me,dispersion:s,iridescence:I,iridescenceMap:_e,iridescenceThicknessMap:j,sheen:z,sheenColorMap:se,sheenRoughnessMap:Ae,specularMap:ge,specularColorMap:re,specularIntensityMap:Le,transmission:K,transmissionMap:A,thicknessMap:ee,gradientMap:ne,opaque:p.transparent===!1&&p.blending===An&&p.alphaToCoverage===!1,alphaMap:le,alphaTest:Q,alphaHash:q,combine:p.combine,mapUv:Oe&&C(p.map.channel),aoMapUv:Ze&&C(p.aoMap.channel),lightMapUv:Ue&&C(p.lightMap.channel),bumpMapUv:Re&&C(p.bumpMap.channel),normalMapUv:pe&&C(p.normalMap.channel),displacementMapUv:Qe&&C(p.displacementMap.channel),emissiveMapUv:he&&C(p.emissiveMap.channel),metalnessMapUv:De&&C(p.metalnessMap.channel),roughnessMapUv:ut&&C(p.roughnessMap.channel),anisotropyMapUv:k&&C(p.anisotropyMap.channel),clearcoatMapUv:ve&&C(p.clearcoatMap.channel),clearcoatNormalMapUv:te&&C(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&C(p.clearcoatRoughnessMap.channel),iridescenceMapUv:_e&&C(p.iridescenceMap.channel),iridescenceThicknessMapUv:j&&C(p.iridescenceThicknessMap.channel),sheenColorMapUv:se&&C(p.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&C(p.sheenRoughnessMap.channel),specularMapUv:ge&&C(p.specularMap.channel),specularColorMapUv:re&&C(p.specularColorMap.channel),specularIntensityMapUv:Le&&C(p.specularIntensityMap.channel),transmissionMapUv:A&&C(p.transmissionMap.channel),thicknessMapUv:ee&&C(p.thicknessMap.channel),alphaMapUv:le&&C(p.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(pe||at),vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!B.attributes.uv&&(Oe||le),fog:!!W,useFog:p.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:p.flatShading===!0&&p.wireframe===!1,sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:fe,skinning:X.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:we,morphTextureStride:Be,numDirLights:d.directional.length,numPointLights:d.point.length,numSpotLights:d.spot.length,numSpotLightMaps:d.spotLightMap.length,numRectAreaLights:d.rectArea.length,numHemiLights:d.hemi.length,numDirLightShadows:d.directionalShadowMap.length,numPointLightShadows:d.pointShadowMap.length,numSpotLightShadows:d.spotShadowMap.length,numSpotLightShadowsWithMaps:d.numSpotLightShadowsWithMaps,numLightProbes:d.numLightProbes,numClippingPlanes:u.numPlanes,numClipIntersection:u.numIntersection,dithering:p.dithering,shadowMapEnabled:e.shadowMap.enabled&&b.length>0,shadowMapType:e.shadowMap.type,toneMapping:Pe,decodeVideoTexture:Oe&&p.map.isVideoTexture===!0&&st.getTransfer(p.map.colorSpace)===$e,decodeVideoTextureEmissive:he&&p.emissiveMap.isVideoTexture===!0&&st.getTransfer(p.emissiveMap.colorSpace)===$e,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===Ct,flipSided:p.side===At,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:de&&p.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(de&&p.extensions.multiDraw===!0||Ee)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Ye.vertexUv1s=M.has(1),Ye.vertexUv2s=M.has(2),Ye.vertexUv3s=M.has(3),M.clear(),Ye}function r(p){const d=[];if(p.shaderID?d.push(p.shaderID):(d.push(p.customVertexShaderID),d.push(p.customFragmentShaderID)),p.defines!==void 0)for(const b in p.defines)d.push(b),d.push(p.defines[b]);return p.isRawShaderMaterial===!1&&(P(d,p),x(d,p),d.push(e.outputColorSpace)),d.push(p.customProgramCacheKey),d.join()}function P(p,d){p.push(d.precision),p.push(d.outputColorSpace),p.push(d.envMapMode),p.push(d.envMapCubeUVHeight),p.push(d.mapUv),p.push(d.alphaMapUv),p.push(d.lightMapUv),p.push(d.aoMapUv),p.push(d.bumpMapUv),p.push(d.normalMapUv),p.push(d.displacementMapUv),p.push(d.emissiveMapUv),p.push(d.metalnessMapUv),p.push(d.roughnessMapUv),p.push(d.anisotropyMapUv),p.push(d.clearcoatMapUv),p.push(d.clearcoatNormalMapUv),p.push(d.clearcoatRoughnessMapUv),p.push(d.iridescenceMapUv),p.push(d.iridescenceThicknessMapUv),p.push(d.sheenColorMapUv),p.push(d.sheenRoughnessMapUv),p.push(d.specularMapUv),p.push(d.specularColorMapUv),p.push(d.specularIntensityMapUv),p.push(d.transmissionMapUv),p.push(d.thicknessMapUv),p.push(d.combine),p.push(d.fogExp2),p.push(d.sizeAttenuation),p.push(d.morphTargetsCount),p.push(d.morphAttributeCount),p.push(d.numDirLights),p.push(d.numPointLights),p.push(d.numSpotLights),p.push(d.numSpotLightMaps),p.push(d.numHemiLights),p.push(d.numRectAreaLights),p.push(d.numDirLightShadows),p.push(d.numPointLightShadows),p.push(d.numSpotLightShadows),p.push(d.numSpotLightShadowsWithMaps),p.push(d.numLightProbes),p.push(d.shadowMapType),p.push(d.toneMapping),p.push(d.numClippingPlanes),p.push(d.numClipIntersection),p.push(d.depthPacking)}function x(p,d){c.disableAll(),d.supportsVertexTextures&&c.enable(0),d.instancing&&c.enable(1),d.instancingColor&&c.enable(2),d.instancingMorph&&c.enable(3),d.matcap&&c.enable(4),d.envMap&&c.enable(5),d.normalMapObjectSpace&&c.enable(6),d.normalMapTangentSpace&&c.enable(7),d.clearcoat&&c.enable(8),d.iridescence&&c.enable(9),d.alphaTest&&c.enable(10),d.vertexColors&&c.enable(11),d.vertexAlphas&&c.enable(12),d.vertexUv1s&&c.enable(13),d.vertexUv2s&&c.enable(14),d.vertexUv3s&&c.enable(15),d.vertexTangents&&c.enable(16),d.anisotropy&&c.enable(17),d.alphaHash&&c.enable(18),d.batching&&c.enable(19),d.dispersion&&c.enable(20),d.batchingColor&&c.enable(21),d.gradientMap&&c.enable(22),p.push(c.mask),c.disableAll(),d.fog&&c.enable(0),d.useFog&&c.enable(1),d.flatShading&&c.enable(2),d.logarithmicDepthBuffer&&c.enable(3),d.reversedDepthBuffer&&c.enable(4),d.skinning&&c.enable(5),d.morphTargets&&c.enable(6),d.morphNormals&&c.enable(7),d.morphColors&&c.enable(8),d.premultipliedAlpha&&c.enable(9),d.shadowMapEnabled&&c.enable(10),d.doubleSided&&c.enable(11),d.flipSided&&c.enable(12),d.useDepthPacking&&c.enable(13),d.dithering&&c.enable(14),d.transmission&&c.enable(15),d.sheen&&c.enable(16),d.opaque&&c.enable(17),d.pointsUvs&&c.enable(18),d.decodeVideoTexture&&c.enable(19),d.decodeVideoTextureEmissive&&c.enable(20),d.alphaToCoverage&&c.enable(21),p.push(c.mask)}function E(p){const d=L[p.type];let b;if(d){const y=bt[d];b=fo.clone(y.uniforms)}else b=p.uniforms;return b}function N(p,d){let b;for(let y=0,X=v.length;y<X;y++){const W=v[y];if(W.cacheKey===d){b=W,++b.usedTimes;break}}return b===void 0&&(b=new nu(e,d,p,a),v.push(b)),b}function R(p){if(--p.usedTimes===0){const d=v.indexOf(p);v[d]=v[v.length-1],v.pop(),p.destroy()}}function D(p){T.remove(p)}function G(){T.dispose()}return{getParameters:f,getProgramCacheKey:r,getUniforms:E,acquireProgram:N,releaseProgram:R,releaseShaderCache:D,programs:v,dispose:G}}function su(){let e=new WeakMap;function n(u){return e.has(u)}function t(u){let c=e.get(u);return c===void 0&&(c={},e.set(u,c)),c}function i(u){e.delete(u)}function o(u,c,T){e.get(u)[c]=T}function a(){e=new WeakMap}return{has:n,get:t,remove:i,update:o,dispose:a}}function cu(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.z!==n.z?e.z-n.z:e.id-n.id}function Ur(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function Lr(){const e=[];let n=0;const t=[],i=[],o=[];function a(){n=0,t.length=0,i.length=0,o.length=0}function u(m,_,g,L,C,f){let r=e[n];return r===void 0?(r={id:m.id,object:m,geometry:_,material:g,groupOrder:L,renderOrder:m.renderOrder,z:C,group:f},e[n]=r):(r.id=m.id,r.object=m,r.geometry=_,r.material=g,r.groupOrder=L,r.renderOrder=m.renderOrder,r.z=C,r.group=f),n++,r}function c(m,_,g,L,C,f){const r=u(m,_,g,L,C,f);g.transmission>0?i.push(r):g.transparent===!0?o.push(r):t.push(r)}function T(m,_,g,L,C,f){const r=u(m,_,g,L,C,f);g.transmission>0?i.unshift(r):g.transparent===!0?o.unshift(r):t.unshift(r)}function M(m,_){t.length>1&&t.sort(m||cu),i.length>1&&i.sort(_||Ur),o.length>1&&o.sort(_||Ur)}function v(){for(let m=n,_=e.length;m<_;m++){const g=e[m];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:o,init:a,push:c,unshift:T,finish:v,sort:M}}function lu(){let e=new WeakMap;function n(i,o){const a=e.get(i);let u;return a===void 0?(u=new Lr,e.set(i,[u])):o>=a.length?(u=new Lr,a.push(u)):u=a[o],u}function t(){e=new WeakMap}return{get:n,dispose:t}}function fu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new Fe,color:new qe};break;case"SpotLight":t={position:new Fe,direction:new Fe,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Fe,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Fe,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new Fe,halfWidth:new Fe,halfHeight:new Fe};break}return e[n.id]=t,t}}}function uu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let du=0;function pu(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function hu(e){const n=new fu,t=uu(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let M=0;M<9;M++)i.probe.push(new Fe);const o=new Fe,a=new un,u=new un;function c(M){let v=0,m=0,_=0;for(let p=0;p<9;p++)i.probe[p].set(0,0,0);let g=0,L=0,C=0,f=0,r=0,P=0,x=0,E=0,N=0,R=0,D=0;M.sort(pu);for(let p=0,d=M.length;p<d;p++){const b=M[p],y=b.color,X=b.intensity,W=b.distance,B=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)v+=y.r*X,m+=y.g*X,_+=y.b*X;else if(b.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(b.sh.coefficients[H],X);D++}else if(b.isDirectionalLight){const H=n.get(b);if(H.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){const Z=b.shadow,V=t.get(b);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,i.directionalShadow[g]=V,i.directionalShadowMap[g]=B,i.directionalShadowMatrix[g]=b.shadow.matrix,P++}i.directional[g]=H,g++}else if(b.isSpotLight){const H=n.get(b);H.position.setFromMatrixPosition(b.matrixWorld),H.color.copy(y).multiplyScalar(X),H.distance=W,H.coneCos=Math.cos(b.angle),H.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),H.decay=b.decay,i.spot[C]=H;const Z=b.shadow;if(b.map&&(i.spotLightMap[N]=b.map,N++,Z.updateMatrices(b),b.castShadow&&R++),i.spotLightMatrix[C]=Z.matrix,b.castShadow){const V=t.get(b);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,i.spotShadow[C]=V,i.spotShadowMap[C]=B,E++}C++}else if(b.isRectAreaLight){const H=n.get(b);H.color.copy(y).multiplyScalar(X),H.halfWidth.set(b.width*.5,0,0),H.halfHeight.set(0,b.height*.5,0),i.rectArea[f]=H,f++}else if(b.isPointLight){const H=n.get(b);if(H.color.copy(b.color).multiplyScalar(b.intensity),H.distance=b.distance,H.decay=b.decay,b.castShadow){const Z=b.shadow,V=t.get(b);V.shadowIntensity=Z.intensity,V.shadowBias=Z.bias,V.shadowNormalBias=Z.normalBias,V.shadowRadius=Z.radius,V.shadowMapSize=Z.mapSize,V.shadowCameraNear=Z.camera.near,V.shadowCameraFar=Z.camera.far,i.pointShadow[L]=V,i.pointShadowMap[L]=B,i.pointShadowMatrix[L]=b.shadow.matrix,x++}i.point[L]=H,L++}else if(b.isHemisphereLight){const H=n.get(b);H.skyColor.copy(b.color).multiplyScalar(X),H.groundColor.copy(b.groundColor).multiplyScalar(X),i.hemi[r]=H,r++}}f>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ie.LTC_FLOAT_1,i.rectAreaLTC2=ie.LTC_FLOAT_2):(i.rectAreaLTC1=ie.LTC_HALF_1,i.rectAreaLTC2=ie.LTC_HALF_2)),i.ambient[0]=v,i.ambient[1]=m,i.ambient[2]=_;const G=i.hash;(G.directionalLength!==g||G.pointLength!==L||G.spotLength!==C||G.rectAreaLength!==f||G.hemiLength!==r||G.numDirectionalShadows!==P||G.numPointShadows!==x||G.numSpotShadows!==E||G.numSpotMaps!==N||G.numLightProbes!==D)&&(i.directional.length=g,i.spot.length=C,i.rectArea.length=f,i.point.length=L,i.hemi.length=r,i.directionalShadow.length=P,i.directionalShadowMap.length=P,i.pointShadow.length=x,i.pointShadowMap.length=x,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=P,i.pointShadowMatrix.length=x,i.spotLightMatrix.length=E+N-R,i.spotLightMap.length=N,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=D,G.directionalLength=g,G.pointLength=L,G.spotLength=C,G.rectAreaLength=f,G.hemiLength=r,G.numDirectionalShadows=P,G.numPointShadows=x,G.numSpotShadows=E,G.numSpotMaps=N,G.numLightProbes=D,i.version=du++)}function T(M,v){let m=0,_=0,g=0,L=0,C=0;const f=v.matrixWorldInverse;for(let r=0,P=M.length;r<P;r++){const x=M[r];if(x.isDirectionalLight){const E=i.directional[m];E.direction.setFromMatrixPosition(x.matrixWorld),o.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(o),E.direction.transformDirection(f),m++}else if(x.isSpotLight){const E=i.spot[g];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(f),E.direction.setFromMatrixPosition(x.matrixWorld),o.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(o),E.direction.transformDirection(f),g++}else if(x.isRectAreaLight){const E=i.rectArea[L];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(f),u.identity(),a.copy(x.matrixWorld),a.premultiply(f),u.extractRotation(a),E.halfWidth.set(x.width*.5,0,0),E.halfHeight.set(0,x.height*.5,0),E.halfWidth.applyMatrix4(u),E.halfHeight.applyMatrix4(u),L++}else if(x.isPointLight){const E=i.point[_];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(f),_++}else if(x.isHemisphereLight){const E=i.hemi[C];E.direction.setFromMatrixPosition(x.matrixWorld),E.direction.transformDirection(f),C++}}}return{setup:c,setupView:T,state:i}}function Dr(e){const n=new hu(e),t=[],i=[];function o(v){M.camera=v,t.length=0,i.length=0}function a(v){t.push(v)}function u(v){i.push(v)}function c(){n.setup(t)}function T(v){n.setupView(t,v)}const M={lightsArray:t,shadowsArray:i,camera:null,lights:n,transmissionRenderTarget:{}};return{init:o,state:M,setupLights:c,setupLightsView:T,pushLight:a,pushShadow:u}}function mu(e){let n=new WeakMap;function t(o,a=0){const u=n.get(o);let c;return u===void 0?(c=new Dr(e),n.set(o,[c])):a>=u.length?(c=new Dr(e),u.push(c)):c=u[a],c}function i(){n=new WeakMap}return{get:t,dispose:i}}const _u=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function vu(e,n,t){let i=new Or;const o=new dt,a=new dt,u=new gt,c=new $a({depthPacking:Za}),T=new Qa,M={},v=t.maxTextureSize,m={[dn]:At,[At]:dn,[Ct]:Ct},_=new Wt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:_u,fragmentShader:gu}),g=_.clone();g.defines.HORIZONTAL_PASS=1;const L=new mi;L.setAttribute("position",new sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const C=new wt(L,_),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_i;let r=this.type;this.render=function(R,D,G){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||R.length===0)return;const p=e.getRenderTarget(),d=e.getActiveCubeFace(),b=e.getActiveMipmapLevel(),y=e.state;y.setBlending(kt),y.buffers.depth.getReversed()===!0?y.buffers.color.setClear(0,0,0,0):y.buffers.color.setClear(1,1,1,1),y.buffers.depth.setTest(!0),y.setScissorTest(!1);const X=r!==Lt&&this.type===Lt,W=r===Lt&&this.type!==Lt;for(let B=0,H=R.length;B<H;B++){const Z=R[B],V=Z.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;o.copy(V.mapSize);const oe=V.getFrameExtents();if(o.multiply(oe),a.copy(V.mapSize),(o.x>v||o.y>v)&&(o.x>v&&(a.x=Math.floor(v/oe.x),o.x=a.x*oe.x,V.mapSize.x=a.x),o.y>v&&(a.y=Math.floor(v/oe.y),o.y=a.y*oe.y,V.mapSize.y=a.y)),V.map===null||X===!0||W===!0){const we=this.type!==Lt?{minFilter:cn,magFilter:cn}:{};V.map!==null&&V.map.dispose(),V.map=new Jt(o.x,o.y,we),V.map.texture.name=Z.name+".shadowMap",V.camera.updateProjectionMatrix()}e.setRenderTarget(V.map),e.clear();const Me=V.getViewportCount();for(let we=0;we<Me;we++){const Be=V.getViewport(we);u.set(a.x*Be.x,a.y*Be.y,a.x*Be.z,a.y*Be.w),y.viewport(u),V.updateMatrices(Z,we),i=V.getFrustum(),E(D,G,V.camera,Z,this.type)}V.isPointLightShadow!==!0&&this.type===Lt&&P(V,G),V.needsUpdate=!1}r=this.type,f.needsUpdate=!1,e.setRenderTarget(p,d,b)};function P(R,D){const G=n.update(C);_.defines.VSM_SAMPLES!==R.blurSamples&&(_.defines.VSM_SAMPLES=R.blurSamples,g.defines.VSM_SAMPLES=R.blurSamples,_.needsUpdate=!0,g.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new Jt(o.x,o.y)),_.uniforms.shadow_pass.value=R.map.texture,_.uniforms.resolution.value=R.mapSize,_.uniforms.radius.value=R.radius,e.setRenderTarget(R.mapPass),e.clear(),e.renderBufferDirect(D,null,G,_,C,null),g.uniforms.shadow_pass.value=R.mapPass.texture,g.uniforms.resolution.value=R.mapSize,g.uniforms.radius.value=R.radius,e.setRenderTarget(R.map),e.clear(),e.renderBufferDirect(D,null,G,g,C,null)}function x(R,D,G,p){let d=null;const b=G.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(b!==void 0)d=b;else if(d=G.isPointLight===!0?T:c,e.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){const y=d.uuid,X=D.uuid;let W=M[y];W===void 0&&(W={},M[y]=W);let B=W[X];B===void 0&&(B=d.clone(),W[X]=B,D.addEventListener("dispose",N)),d=B}if(d.visible=D.visible,d.wireframe=D.wireframe,p===Lt?d.side=D.shadowSide!==null?D.shadowSide:D.side:d.side=D.shadowSide!==null?D.shadowSide:m[D.side],d.alphaMap=D.alphaMap,d.alphaTest=D.alphaToCoverage===!0?.5:D.alphaTest,d.map=D.map,d.clipShadows=D.clipShadows,d.clippingPlanes=D.clippingPlanes,d.clipIntersection=D.clipIntersection,d.displacementMap=D.displacementMap,d.displacementScale=D.displacementScale,d.displacementBias=D.displacementBias,d.wireframeLinewidth=D.wireframeLinewidth,d.linewidth=D.linewidth,G.isPointLight===!0&&d.isMeshDistanceMaterial===!0){const y=e.properties.get(d);y.light=G}return d}function E(R,D,G,p,d){if(R.visible===!1)return;if(R.layers.test(D.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&d===Lt)&&(!R.frustumCulled||i.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,R.matrixWorld);const X=n.update(R),W=R.material;if(Array.isArray(W)){const B=X.groups;for(let H=0,Z=B.length;H<Z;H++){const V=B[H],oe=W[V.materialIndex];if(oe&&oe.visible){const Me=x(R,oe,p,d);R.onBeforeShadow(e,R,D,G,X,Me,V),e.renderBufferDirect(G,null,X,Me,R,V),R.onAfterShadow(e,R,D,G,X,Me,V)}}}else if(W.visible){const B=x(R,W,p,d);R.onBeforeShadow(e,R,D,G,X,B,null),e.renderBufferDirect(G,null,X,B,R,null),R.onAfterShadow(e,R,D,G,X,B,null)}}const y=R.children;for(let X=0,W=y.length;X<W;X++)E(y[X],D,G,p,d)}function N(R){R.target.removeEventListener("dispose",N);for(const G in M){const p=M[G],d=R.target.uuid;d in p&&(p[d].dispose(),delete p[d])}}}const Eu={[ri]:ii,[ni]:jn,[ti]:Jn,[Cn]:ei,[ii]:ri,[jn]:ni,[Jn]:ti,[ei]:Cn};function Su(e,n){function t(){let A=!1;const ee=new gt;let ne=null;const le=new gt(0,0,0,0);return{setMask:function(Q){ne!==Q&&!A&&(e.colorMask(Q,Q,Q,Q),ne=Q)},setLocked:function(Q){A=Q},setClear:function(Q,q,de,Pe,Ye){Ye===!0&&(Q*=Pe,q*=Pe,de*=Pe),ee.set(Q,q,de,Pe),le.equals(ee)===!1&&(e.clearColor(Q,q,de,Pe),le.copy(ee))},reset:function(){A=!1,ne=null,le.set(-1,0,0,0)}}}function i(){let A=!1,ee=!1,ne=null,le=null,Q=null;return{setReversed:function(q){if(ee!==q){const de=n.get("EXT_clip_control");q?de.clipControlEXT(de.LOWER_LEFT_EXT,de.ZERO_TO_ONE_EXT):de.clipControlEXT(de.LOWER_LEFT_EXT,de.NEGATIVE_ONE_TO_ONE_EXT),ee=q;const Pe=Q;Q=null,this.setClear(Pe)}},getReversed:function(){return ee},setTest:function(q){q?$(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(q){ne!==q&&!A&&(e.depthMask(q),ne=q)},setFunc:function(q){if(ee&&(q=Eu[q]),le!==q){switch(q){case ri:e.depthFunc(e.NEVER);break;case ii:e.depthFunc(e.ALWAYS);break;case ni:e.depthFunc(e.LESS);break;case Cn:e.depthFunc(e.LEQUAL);break;case ti:e.depthFunc(e.EQUAL);break;case ei:e.depthFunc(e.GEQUAL);break;case jn:e.depthFunc(e.GREATER);break;case Jn:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}le=q}},setLocked:function(q){A=q},setClear:function(q){Q!==q&&(ee&&(q=1-q),e.clearDepth(q),Q=q)},reset:function(){A=!1,ne=null,le=null,Q=null,ee=!1}}}function o(){let A=!1,ee=null,ne=null,le=null,Q=null,q=null,de=null,Pe=null,Ye=null;return{setTest:function(Ve){A||(Ve?$(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(Ve){ee!==Ve&&!A&&(e.stencilMask(Ve),ee=Ve)},setFunc:function(Ve,Ut,Rt){(ne!==Ve||le!==Ut||Q!==Rt)&&(e.stencilFunc(Ve,Ut,Rt),ne=Ve,le=Ut,Q=Rt)},setOp:function(Ve,Ut,Rt){(q!==Ve||de!==Ut||Pe!==Rt)&&(e.stencilOp(Ve,Ut,Rt),q=Ve,de=Ut,Pe=Rt)},setLocked:function(Ve){A=Ve},setClear:function(Ve){Ye!==Ve&&(e.clearStencil(Ve),Ye=Ve)},reset:function(){A=!1,ee=null,ne=null,le=null,Q=null,q=null,de=null,Pe=null,Ye=null}}}const a=new t,u=new i,c=new o,T=new WeakMap,M=new WeakMap;let v={},m={},_=new WeakMap,g=[],L=null,C=!1,f=null,r=null,P=null,x=null,E=null,N=null,R=null,D=new qe(0,0,0),G=0,p=!1,d=null,b=null,y=null,X=null,W=null;const B=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,Z=0;const V=e.getParameter(e.VERSION);V.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(V)[1]),H=Z>=1):V.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),H=Z>=2);let oe=null,Me={};const we=e.getParameter(e.SCISSOR_BOX),Be=e.getParameter(e.VIEWPORT),et=new gt().fromArray(we),it=new gt().fromArray(Be);function We(A,ee,ne,le){const Q=new Uint8Array(4),q=e.createTexture();e.bindTexture(A,q),e.texParameteri(A,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(A,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let de=0;de<ne;de++)A===e.TEXTURE_3D||A===e.TEXTURE_2D_ARRAY?e.texImage3D(ee,0,e.RGBA,1,1,le,0,e.RGBA,e.UNSIGNED_BYTE,Q):e.texImage2D(ee+de,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Q);return q}const Y={};Y[e.TEXTURE_2D]=We(e.TEXTURE_2D,e.TEXTURE_2D,1),Y[e.TEXTURE_CUBE_MAP]=We(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[e.TEXTURE_2D_ARRAY]=We(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),Y[e.TEXTURE_3D]=We(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),u.setClear(1),c.setClear(0),$(e.DEPTH_TEST),u.setFunc(Cn),Re(!1),pe(er),$(e.CULL_FACE),Ze(kt);function $(A){v[A]!==!0&&(e.enable(A),v[A]=!0)}function fe(A){v[A]!==!1&&(e.disable(A),v[A]=!1)}function Ce(A,ee){return m[A]!==ee?(e.bindFramebuffer(A,ee),m[A]=ee,A===e.DRAW_FRAMEBUFFER&&(m[e.FRAMEBUFFER]=ee),A===e.FRAMEBUFFER&&(m[e.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ee(A,ee){let ne=g,le=!1;if(A){ne=_.get(ee),ne===void 0&&(ne=[],_.set(ee,ne));const Q=A.textures;if(ne.length!==Q.length||ne[0]!==e.COLOR_ATTACHMENT0){for(let q=0,de=Q.length;q<de;q++)ne[q]=e.COLOR_ATTACHMENT0+q;ne.length=Q.length,le=!0}}else ne[0]!==e.BACK&&(ne[0]=e.BACK,le=!0);le&&e.drawBuffers(ne)}function Oe(A){return L!==A?(e.useProgram(A),L=A,!0):!1}const pt={[rn]:e.FUNC_ADD,[Ma]:e.FUNC_SUBTRACT,[Sa]:e.FUNC_REVERSE_SUBTRACT};pt[Do]=e.MIN,pt[Io]=e.MAX;const S={[Oa]:e.ZERO,[Na]:e.ONE,[ya]:e.SRC_COLOR,[Ia]:e.SRC_ALPHA,[Da]:e.SRC_ALPHA_SATURATE,[La]:e.DST_COLOR,[Ua]:e.DST_ALPHA,[wa]:e.ONE_MINUS_SRC_COLOR,[Pa]:e.ONE_MINUS_SRC_ALPHA,[Ca]:e.ONE_MINUS_DST_COLOR,[ba]:e.ONE_MINUS_DST_ALPHA,[Ra]:e.CONSTANT_COLOR,[Aa]:e.ONE_MINUS_CONSTANT_COLOR,[xa]:e.CONSTANT_ALPHA,[Ta]:e.ONE_MINUS_CONSTANT_ALPHA};function Ze(A,ee,ne,le,Q,q,de,Pe,Ye,Ve){if(A===kt){C===!0&&(fe(e.BLEND),C=!1);return}if(C===!1&&($(e.BLEND),C=!0),A!==co){if(A!==f||Ve!==p){if((r!==rn||E!==rn)&&(e.blendEquation(e.FUNC_ADD),r=rn,E=rn),Ve)switch(A){case An:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case ir:e.blendFunc(e.ONE,e.ONE);break;case nr:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case tr:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",A);break}else switch(A){case An:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case ir:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case nr:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case tr:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",A);break}P=null,x=null,N=null,R=null,D.set(0,0,0),G=0,f=A,p=Ve}return}Q=Q||ee,q=q||ne,de=de||le,(ee!==r||Q!==E)&&(e.blendEquationSeparate(pt[ee],pt[Q]),r=ee,E=Q),(ne!==P||le!==x||q!==N||de!==R)&&(e.blendFuncSeparate(S[ne],S[le],S[q],S[de]),P=ne,x=le,N=q,R=de),(Pe.equals(D)===!1||Ye!==G)&&(e.blendColor(Pe.r,Pe.g,Pe.b,Ye),D.copy(Pe),G=Ye),f=A,p=!1}function Ue(A,ee){A.side===Ct?fe(e.CULL_FACE):$(e.CULL_FACE);let ne=A.side===At;ee&&(ne=!ne),Re(ne),A.blending===An&&A.transparent===!1?Ze(kt):Ze(A.blending,A.blendEquation,A.blendSrc,A.blendDst,A.blendEquationAlpha,A.blendSrcAlpha,A.blendDstAlpha,A.blendColor,A.blendAlpha,A.premultipliedAlpha),u.setFunc(A.depthFunc),u.setTest(A.depthTest),u.setMask(A.depthWrite),a.setMask(A.colorWrite);const le=A.stencilWrite;c.setTest(le),le&&(c.setMask(A.stencilWriteMask),c.setFunc(A.stencilFunc,A.stencilRef,A.stencilFuncMask),c.setOp(A.stencilFail,A.stencilZFail,A.stencilZPass)),he(A.polygonOffset,A.polygonOffsetFactor,A.polygonOffsetUnits),A.alphaToCoverage===!0?$(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function Re(A){d!==A&&(A?e.frontFace(e.CW):e.frontFace(e.CCW),d=A)}function pe(A){A!==oo?($(e.CULL_FACE),A!==b&&(A===er?e.cullFace(e.BACK):A===so?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):fe(e.CULL_FACE),b=A}function Qe(A){A!==y&&(H&&e.lineWidth(A),y=A)}function he(A,ee,ne){A?($(e.POLYGON_OFFSET_FILL),(X!==ee||W!==ne)&&(e.polygonOffset(ee,ne),X=ee,W=ne)):fe(e.POLYGON_OFFSET_FILL)}function De(A){A?$(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function ut(A){A===void 0&&(A=e.TEXTURE0+B-1),oe!==A&&(e.activeTexture(A),oe=A)}function at(A,ee,ne){ne===void 0&&(oe===null?ne=e.TEXTURE0+B-1:ne=oe);let le=Me[ne];le===void 0&&(le={type:void 0,texture:void 0},Me[ne]=le),(le.type!==A||le.texture!==ee)&&(oe!==ne&&(e.activeTexture(ne),oe=ne),e.bindTexture(A,ee||Y[A]),le.type=A,le.texture=ee)}function h(){const A=Me[oe];A!==void 0&&A.type!==void 0&&(e.bindTexture(A.type,null),A.type=void 0,A.texture=void 0)}function s(){try{e.compressedTexImage2D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function I(){try{e.compressedTexImage3D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function z(){try{e.texSubImage2D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function K(){try{e.texSubImage3D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function k(){try{e.compressedTexSubImage2D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function ve(){try{e.compressedTexSubImage3D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function te(){try{e.texStorage2D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function me(){try{e.texStorage3D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function _e(){try{e.texImage2D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function j(){try{e.texImage3D(...arguments)}catch(A){console.error("THREE.WebGLState:",A)}}function se(A){et.equals(A)===!1&&(e.scissor(A.x,A.y,A.z,A.w),et.copy(A))}function Ae(A){it.equals(A)===!1&&(e.viewport(A.x,A.y,A.z,A.w),it.copy(A))}function ge(A,ee){let ne=M.get(ee);ne===void 0&&(ne=new WeakMap,M.set(ee,ne));let le=ne.get(A);le===void 0&&(le=e.getUniformBlockIndex(ee,A.name),ne.set(A,le))}function re(A,ee){const le=M.get(ee).get(A);T.get(ee)!==le&&(e.uniformBlockBinding(ee,le,A.__bindingPointIndex),T.set(ee,le))}function Le(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),u.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),v={},oe=null,Me={},m={},_=new WeakMap,g=[],L=null,C=!1,f=null,r=null,P=null,x=null,E=null,N=null,R=null,D=new qe(0,0,0),G=0,p=!1,d=null,b=null,y=null,X=null,W=null,et.set(0,0,e.canvas.width,e.canvas.height),it.set(0,0,e.canvas.width,e.canvas.height),a.reset(),u.reset(),c.reset()}return{buffers:{color:a,depth:u,stencil:c},enable:$,disable:fe,bindFramebuffer:Ce,drawBuffers:Ee,useProgram:Oe,setBlending:Ze,setMaterial:Ue,setFlipSided:Re,setCullFace:pe,setLineWidth:Qe,setPolygonOffset:he,setScissorTest:De,activeTexture:ut,bindTexture:at,unbindTexture:h,compressedTexImage2D:s,compressedTexImage3D:I,texImage2D:_e,texImage3D:j,updateUBOMapping:ge,uniformBlockBinding:re,texStorage2D:te,texStorage3D:me,texSubImage2D:z,texSubImage3D:K,compressedTexSubImage2D:k,compressedTexSubImage3D:ve,scissor:se,viewport:Ae,reset:Le}}function Mu(e,n,t,i,o,a,u){const c=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,T=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),M=new dt,v=new WeakMap;let m;const _=new WeakMap;let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function L(h,s){return g?new OffscreenCanvas(h,s):Po("canvas")}function C(h,s,I){let z=1;const K=at(h);if((K.width>I||K.height>I)&&(z=I/Math.max(K.width,K.height)),z<1)if(typeof HTMLImageElement<"u"&&h instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&h instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&h instanceof ImageBitmap||typeof VideoFrame<"u"&&h instanceof VideoFrame){const k=Math.floor(z*K.width),ve=Math.floor(z*K.height);m===void 0&&(m=L(k,ve));const te=s?L(k,ve):m;return te.width=k,te.height=ve,te.getContext("2d").drawImage(h,0,0,k,ve),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+k+"x"+ve+")."),te}else return"data"in h&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),h;return h}function f(h){return h.generateMipmaps}function r(h){e.generateMipmap(h)}function P(h){return h.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:h.isWebGL3DRenderTarget?e.TEXTURE_3D:h.isWebGLArrayRenderTarget||h.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function x(h,s,I,z,K=!1){if(h!==null){if(e[h]!==void 0)return e[h];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+h+"'")}let k=s;if(s===e.RED&&(I===e.FLOAT&&(k=e.R32F),I===e.HALF_FLOAT&&(k=e.R16F),I===e.UNSIGNED_BYTE&&(k=e.R8)),s===e.RED_INTEGER&&(I===e.UNSIGNED_BYTE&&(k=e.R8UI),I===e.UNSIGNED_SHORT&&(k=e.R16UI),I===e.UNSIGNED_INT&&(k=e.R32UI),I===e.BYTE&&(k=e.R8I),I===e.SHORT&&(k=e.R16I),I===e.INT&&(k=e.R32I)),s===e.RG&&(I===e.FLOAT&&(k=e.RG32F),I===e.HALF_FLOAT&&(k=e.RG16F),I===e.UNSIGNED_BYTE&&(k=e.RG8)),s===e.RG_INTEGER&&(I===e.UNSIGNED_BYTE&&(k=e.RG8UI),I===e.UNSIGNED_SHORT&&(k=e.RG16UI),I===e.UNSIGNED_INT&&(k=e.RG32UI),I===e.BYTE&&(k=e.RG8I),I===e.SHORT&&(k=e.RG16I),I===e.INT&&(k=e.RG32I)),s===e.RGB_INTEGER&&(I===e.UNSIGNED_BYTE&&(k=e.RGB8UI),I===e.UNSIGNED_SHORT&&(k=e.RGB16UI),I===e.UNSIGNED_INT&&(k=e.RGB32UI),I===e.BYTE&&(k=e.RGB8I),I===e.SHORT&&(k=e.RGB16I),I===e.INT&&(k=e.RGB32I)),s===e.RGBA_INTEGER&&(I===e.UNSIGNED_BYTE&&(k=e.RGBA8UI),I===e.UNSIGNED_SHORT&&(k=e.RGBA16UI),I===e.UNSIGNED_INT&&(k=e.RGBA32UI),I===e.BYTE&&(k=e.RGBA8I),I===e.SHORT&&(k=e.RGBA16I),I===e.INT&&(k=e.RGBA32I)),s===e.RGB&&(I===e.UNSIGNED_INT_5_9_9_9_REV&&(k=e.RGB9_E5),I===e.UNSIGNED_INT_10F_11F_11F_REV&&(k=e.R11F_G11F_B10F)),s===e.RGBA){const ve=K?Zr:st.getTransfer(z);I===e.FLOAT&&(k=e.RGBA32F),I===e.HALF_FLOAT&&(k=e.RGBA16F),I===e.UNSIGNED_BYTE&&(k=ve===$e?e.SRGB8_ALPHA8:e.RGBA8),I===e.UNSIGNED_SHORT_4_4_4_4&&(k=e.RGBA4),I===e.UNSIGNED_SHORT_5_5_5_1&&(k=e.RGB5_A1)}return(k===e.R16F||k===e.R32F||k===e.RG16F||k===e.RG32F||k===e.RGBA16F||k===e.RGBA32F)&&n.get("EXT_color_buffer_float"),k}function E(h,s){let I;return h?s===null||s===mn||s===hn?I=e.DEPTH24_STENCIL8:s===Vt?I=e.DEPTH32F_STENCIL8:s===Pn&&(I=e.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):s===null||s===mn||s===hn?I=e.DEPTH_COMPONENT24:s===Vt?I=e.DEPTH_COMPONENT32F:s===Pn&&(I=e.DEPTH_COMPONENT16),I}function N(h,s){return f(h)===!0||h.isFramebufferTexture&&h.minFilter!==cn&&h.minFilter!==Kt?Math.log2(Math.max(s.width,s.height))+1:h.mipmaps!==void 0&&h.mipmaps.length>0?h.mipmaps.length:h.isCompressedTexture&&Array.isArray(h.image)?s.mipmaps.length:1}function R(h){const s=h.target;s.removeEventListener("dispose",R),G(s),s.isVideoTexture&&v.delete(s)}function D(h){const s=h.target;s.removeEventListener("dispose",D),d(s)}function G(h){const s=i.get(h);if(s.__webglInit===void 0)return;const I=h.source,z=_.get(I);if(z){const K=z[s.__cacheKey];K.usedTimes--,K.usedTimes===0&&p(h),Object.keys(z).length===0&&_.delete(I)}i.remove(h)}function p(h){const s=i.get(h);e.deleteTexture(s.__webglTexture);const I=h.source,z=_.get(I);delete z[s.__cacheKey],u.memory.textures--}function d(h){const s=i.get(h);if(h.depthTexture&&(h.depthTexture.dispose(),i.remove(h.depthTexture)),h.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(s.__webglFramebuffer[z]))for(let K=0;K<s.__webglFramebuffer[z].length;K++)e.deleteFramebuffer(s.__webglFramebuffer[z][K]);else e.deleteFramebuffer(s.__webglFramebuffer[z]);s.__webglDepthbuffer&&e.deleteRenderbuffer(s.__webglDepthbuffer[z])}else{if(Array.isArray(s.__webglFramebuffer))for(let z=0;z<s.__webglFramebuffer.length;z++)e.deleteFramebuffer(s.__webglFramebuffer[z]);else e.deleteFramebuffer(s.__webglFramebuffer);if(s.__webglDepthbuffer&&e.deleteRenderbuffer(s.__webglDepthbuffer),s.__webglMultisampledFramebuffer&&e.deleteFramebuffer(s.__webglMultisampledFramebuffer),s.__webglColorRenderbuffer)for(let z=0;z<s.__webglColorRenderbuffer.length;z++)s.__webglColorRenderbuffer[z]&&e.deleteRenderbuffer(s.__webglColorRenderbuffer[z]);s.__webglDepthRenderbuffer&&e.deleteRenderbuffer(s.__webglDepthRenderbuffer)}const I=h.textures;for(let z=0,K=I.length;z<K;z++){const k=i.get(I[z]);k.__webglTexture&&(e.deleteTexture(k.__webglTexture),u.memory.textures--),i.remove(I[z])}i.remove(h)}let b=0;function y(){b=0}function X(){const h=b;return h>=o.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+h+" texture units while this GPU supports only "+o.maxTextures),b+=1,h}function W(h){const s=[];return s.push(h.wrapS),s.push(h.wrapT),s.push(h.wrapR||0),s.push(h.magFilter),s.push(h.minFilter),s.push(h.anisotropy),s.push(h.internalFormat),s.push(h.format),s.push(h.type),s.push(h.generateMipmaps),s.push(h.premultiplyAlpha),s.push(h.flipY),s.push(h.unpackAlignment),s.push(h.colorSpace),s.join()}function B(h,s){const I=i.get(h);if(h.isVideoTexture&&De(h),h.isRenderTargetTexture===!1&&h.isExternalTexture!==!0&&h.version>0&&I.__version!==h.version){const z=h.image;if(z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(I,h,s);return}}else h.isExternalTexture&&(I.__webglTexture=h.sourceTexture?h.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,I.__webglTexture,e.TEXTURE0+s)}function H(h,s){const I=i.get(h);if(h.isRenderTargetTexture===!1&&h.version>0&&I.__version!==h.version){Y(I,h,s);return}t.bindTexture(e.TEXTURE_2D_ARRAY,I.__webglTexture,e.TEXTURE0+s)}function Z(h,s){const I=i.get(h);if(h.isRenderTargetTexture===!1&&h.version>0&&I.__version!==h.version){Y(I,h,s);return}t.bindTexture(e.TEXTURE_3D,I.__webglTexture,e.TEXTURE0+s)}function V(h,s){const I=i.get(h);if(h.version>0&&I.__version!==h.version){$(I,h,s);return}t.bindTexture(e.TEXTURE_CUBE_MAP,I.__webglTexture,e.TEXTURE0+s)}const oe={[Ga]:e.REPEAT,[Ba]:e.CLAMP_TO_EDGE,[Fa]:e.MIRRORED_REPEAT},Me={[cn]:e.NEAREST,[Ha]:e.NEAREST_MIPMAP_NEAREST,[En]:e.NEAREST_MIPMAP_LINEAR,[Kt]:e.LINEAR,[Gn]:e.LINEAR_MIPMAP_NEAREST,[an]:e.LINEAR_MIPMAP_LINEAR},we={[qa]:e.NEVER,[Ya]:e.ALWAYS,[Xa]:e.LESS,[Gr]:e.LEQUAL,[Wa]:e.EQUAL,[za]:e.GEQUAL,[ka]:e.GREATER,[Va]:e.NOTEQUAL};function Be(h,s){if(s.type===Vt&&n.has("OES_texture_float_linear")===!1&&(s.magFilter===Kt||s.magFilter===Gn||s.magFilter===En||s.magFilter===an||s.minFilter===Kt||s.minFilter===Gn||s.minFilter===En||s.minFilter===an)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(h,e.TEXTURE_WRAP_S,oe[s.wrapS]),e.texParameteri(h,e.TEXTURE_WRAP_T,oe[s.wrapT]),(h===e.TEXTURE_3D||h===e.TEXTURE_2D_ARRAY)&&e.texParameteri(h,e.TEXTURE_WRAP_R,oe[s.wrapR]),e.texParameteri(h,e.TEXTURE_MAG_FILTER,Me[s.magFilter]),e.texParameteri(h,e.TEXTURE_MIN_FILTER,Me[s.minFilter]),s.compareFunction&&(e.texParameteri(h,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(h,e.TEXTURE_COMPARE_FUNC,we[s.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(s.magFilter===cn||s.minFilter!==En&&s.minFilter!==an||s.type===Vt&&n.has("OES_texture_float_linear")===!1)return;if(s.anisotropy>1||i.get(s).__currentAnisotropy){const I=n.get("EXT_texture_filter_anisotropic");e.texParameterf(h,I.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(s.anisotropy,o.getMaxAnisotropy())),i.get(s).__currentAnisotropy=s.anisotropy}}}function et(h,s){let I=!1;h.__webglInit===void 0&&(h.__webglInit=!0,s.addEventListener("dispose",R));const z=s.source;let K=_.get(z);K===void 0&&(K={},_.set(z,K));const k=W(s);if(k!==h.__cacheKey){K[k]===void 0&&(K[k]={texture:e.createTexture(),usedTimes:0},u.memory.textures++,I=!0),K[k].usedTimes++;const ve=K[h.__cacheKey];ve!==void 0&&(K[h.__cacheKey].usedTimes--,ve.usedTimes===0&&p(s)),h.__cacheKey=k,h.__webglTexture=K[k].texture}return I}function it(h,s,I){return Math.floor(Math.floor(h/I)/s)}function We(h,s,I,z){const k=h.updateRanges;if(k.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,s.width,s.height,I,z,s.data);else{k.sort((j,se)=>j.start-se.start);let ve=0;for(let j=1;j<k.length;j++){const se=k[ve],Ae=k[j],ge=se.start+se.count,re=it(Ae.start,s.width,4),Le=it(se.start,s.width,4);Ae.start<=ge+1&&re===Le&&it(Ae.start+Ae.count-1,s.width,4)===re?se.count=Math.max(se.count,Ae.start+Ae.count-se.start):(++ve,k[ve]=Ae)}k.length=ve+1;const te=e.getParameter(e.UNPACK_ROW_LENGTH),me=e.getParameter(e.UNPACK_SKIP_PIXELS),_e=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,s.width);for(let j=0,se=k.length;j<se;j++){const Ae=k[j],ge=Math.floor(Ae.start/4),re=Math.ceil(Ae.count/4),Le=ge%s.width,A=Math.floor(ge/s.width),ee=re,ne=1;e.pixelStorei(e.UNPACK_SKIP_PIXELS,Le),e.pixelStorei(e.UNPACK_SKIP_ROWS,A),t.texSubImage2D(e.TEXTURE_2D,0,Le,A,ee,ne,I,z,s.data)}h.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,te),e.pixelStorei(e.UNPACK_SKIP_PIXELS,me),e.pixelStorei(e.UNPACK_SKIP_ROWS,_e)}}function Y(h,s,I){let z=e.TEXTURE_2D;(s.isDataArrayTexture||s.isCompressedArrayTexture)&&(z=e.TEXTURE_2D_ARRAY),s.isData3DTexture&&(z=e.TEXTURE_3D);const K=et(h,s),k=s.source;t.bindTexture(z,h.__webglTexture,e.TEXTURE0+I);const ve=i.get(k);if(k.version!==ve.__version||K===!0){t.activeTexture(e.TEXTURE0+I);const te=st.getPrimaries(st.workingColorSpace),me=s.colorSpace===qt?null:st.getPrimaries(s.colorSpace),_e=s.colorSpace===qt||te===me?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e);let j=C(s.image,!1,o.maxTextureSize);j=ut(s,j);const se=a.convert(s.format,s.colorSpace),Ae=a.convert(s.type);let ge=x(s.internalFormat,se,Ae,s.colorSpace,s.isVideoTexture);Be(z,s);let re;const Le=s.mipmaps,A=s.isVideoTexture!==!0,ee=ve.__version===void 0||K===!0,ne=k.dataReady,le=N(s,j);if(s.isDepthTexture)ge=E(s.format===bn,s.type),ee&&(A?t.texStorage2D(e.TEXTURE_2D,1,ge,j.width,j.height):t.texImage2D(e.TEXTURE_2D,0,ge,j.width,j.height,0,se,Ae,null));else if(s.isDataTexture)if(Le.length>0){A&&ee&&t.texStorage2D(e.TEXTURE_2D,le,ge,Le[0].width,Le[0].height);for(let Q=0,q=Le.length;Q<q;Q++)re=Le[Q],A?ne&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,re.width,re.height,se,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Q,ge,re.width,re.height,0,se,Ae,re.data);s.generateMipmaps=!1}else A?(ee&&t.texStorage2D(e.TEXTURE_2D,le,ge,j.width,j.height),ne&&We(s,j,se,Ae)):t.texImage2D(e.TEXTURE_2D,0,ge,j.width,j.height,0,se,Ae,j.data);else if(s.isCompressedTexture)if(s.isCompressedArrayTexture){A&&ee&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,ge,Le[0].width,Le[0].height,j.depth);for(let Q=0,q=Le.length;Q<q;Q++)if(re=Le[Q],s.format!==Dt)if(se!==null)if(A){if(ne)if(s.layerUpdates.size>0){const de=ar(re.width,re.height,s.format,s.type);for(const Pe of s.layerUpdates){const Ye=re.data.subarray(Pe*de/re.data.BYTES_PER_ELEMENT,(Pe+1)*de/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,Pe,re.width,re.height,1,se,Ye)}s.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,0,re.width,re.height,j.depth,se,re.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,Q,ge,re.width,re.height,j.depth,0,re.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else A?ne&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,Q,0,0,0,re.width,re.height,j.depth,se,Ae,re.data):t.texImage3D(e.TEXTURE_2D_ARRAY,Q,ge,re.width,re.height,j.depth,0,se,Ae,re.data)}else{A&&ee&&t.texStorage2D(e.TEXTURE_2D,le,ge,Le[0].width,Le[0].height);for(let Q=0,q=Le.length;Q<q;Q++)re=Le[Q],s.format!==Dt?se!==null?A?ne&&t.compressedTexSubImage2D(e.TEXTURE_2D,Q,0,0,re.width,re.height,se,re.data):t.compressedTexImage2D(e.TEXTURE_2D,Q,ge,re.width,re.height,0,re.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):A?ne&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,re.width,re.height,se,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Q,ge,re.width,re.height,0,se,Ae,re.data)}else if(s.isDataArrayTexture)if(A){if(ee&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,ge,j.width,j.height,j.depth),ne)if(s.layerUpdates.size>0){const Q=ar(j.width,j.height,s.format,s.type);for(const q of s.layerUpdates){const de=j.data.subarray(q*Q/j.data.BYTES_PER_ELEMENT,(q+1)*Q/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,q,j.width,j.height,1,se,Ae,de)}s.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,se,Ae,j.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,ge,j.width,j.height,j.depth,0,se,Ae,j.data);else if(s.isData3DTexture)A?(ee&&t.texStorage3D(e.TEXTURE_3D,le,ge,j.width,j.height,j.depth),ne&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,se,Ae,j.data)):t.texImage3D(e.TEXTURE_3D,0,ge,j.width,j.height,j.depth,0,se,Ae,j.data);else if(s.isFramebufferTexture){if(ee)if(A)t.texStorage2D(e.TEXTURE_2D,le,ge,j.width,j.height);else{let Q=j.width,q=j.height;for(let de=0;de<le;de++)t.texImage2D(e.TEXTURE_2D,de,ge,Q,q,0,se,Ae,null),Q>>=1,q>>=1}}else if(Le.length>0){if(A&&ee){const Q=at(Le[0]);t.texStorage2D(e.TEXTURE_2D,le,ge,Q.width,Q.height)}for(let Q=0,q=Le.length;Q<q;Q++)re=Le[Q],A?ne&&t.texSubImage2D(e.TEXTURE_2D,Q,0,0,se,Ae,re):t.texImage2D(e.TEXTURE_2D,Q,ge,se,Ae,re);s.generateMipmaps=!1}else if(A){if(ee){const Q=at(j);t.texStorage2D(e.TEXTURE_2D,le,ge,Q.width,Q.height)}ne&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,se,Ae,j)}else t.texImage2D(e.TEXTURE_2D,0,ge,se,Ae,j);f(s)&&r(z),ve.__version=k.version,s.onUpdate&&s.onUpdate(s)}h.__version=s.version}function $(h,s,I){if(s.image.length!==6)return;const z=et(h,s),K=s.source;t.bindTexture(e.TEXTURE_CUBE_MAP,h.__webglTexture,e.TEXTURE0+I);const k=i.get(K);if(K.version!==k.__version||z===!0){t.activeTexture(e.TEXTURE0+I);const ve=st.getPrimaries(st.workingColorSpace),te=s.colorSpace===qt?null:st.getPrimaries(s.colorSpace),me=s.colorSpace===qt||ve===te?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const _e=s.isCompressedTexture||s.image[0].isCompressedTexture,j=s.image[0]&&s.image[0].isDataTexture,se=[];for(let q=0;q<6;q++)!_e&&!j?se[q]=C(s.image[q],!0,o.maxCubemapSize):se[q]=j?s.image[q].image:s.image[q],se[q]=ut(s,se[q]);const Ae=se[0],ge=a.convert(s.format,s.colorSpace),re=a.convert(s.type),Le=x(s.internalFormat,ge,re,s.colorSpace),A=s.isVideoTexture!==!0,ee=k.__version===void 0||z===!0,ne=K.dataReady;let le=N(s,Ae);Be(e.TEXTURE_CUBE_MAP,s);let Q;if(_e){A&&ee&&t.texStorage2D(e.TEXTURE_CUBE_MAP,le,Le,Ae.width,Ae.height);for(let q=0;q<6;q++){Q=se[q].mipmaps;for(let de=0;de<Q.length;de++){const Pe=Q[de];s.format!==Dt?ge!==null?A?ne&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de,0,0,Pe.width,Pe.height,ge,Pe.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de,Le,Pe.width,Pe.height,0,Pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):A?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de,0,0,Pe.width,Pe.height,ge,re,Pe.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de,Le,Pe.width,Pe.height,0,ge,re,Pe.data)}}}else{if(Q=s.mipmaps,A&&ee){Q.length>0&&le++;const q=at(se[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,le,Le,q.width,q.height)}for(let q=0;q<6;q++)if(j){A?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,se[q].width,se[q].height,ge,re,se[q].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,Le,se[q].width,se[q].height,0,ge,re,se[q].data);for(let de=0;de<Q.length;de++){const Ye=Q[de].image[q].image;A?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de+1,0,0,Ye.width,Ye.height,ge,re,Ye.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de+1,Le,Ye.width,Ye.height,0,ge,re,Ye.data)}}else{A?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,ge,re,se[q]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,Le,ge,re,se[q]);for(let de=0;de<Q.length;de++){const Pe=Q[de];A?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de+1,0,0,ge,re,Pe.image[q]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,de+1,Le,ge,re,Pe.image[q])}}}f(s)&&r(e.TEXTURE_CUBE_MAP),k.__version=K.version,s.onUpdate&&s.onUpdate(s)}h.__version=s.version}function fe(h,s,I,z,K,k){const ve=a.convert(I.format,I.colorSpace),te=a.convert(I.type),me=x(I.internalFormat,ve,te,I.colorSpace),_e=i.get(s),j=i.get(I);if(j.__renderTarget=s,!_e.__hasExternalTextures){const se=Math.max(1,s.width>>k),Ae=Math.max(1,s.height>>k);K===e.TEXTURE_3D||K===e.TEXTURE_2D_ARRAY?t.texImage3D(K,k,me,se,Ae,s.depth,0,ve,te,null):t.texImage2D(K,k,me,se,Ae,0,ve,te,null)}t.bindFramebuffer(e.FRAMEBUFFER,h),he(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,z,K,j.__webglTexture,0,Qe(s)):(K===e.TEXTURE_2D||K>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,z,K,j.__webglTexture,k),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Ce(h,s,I){if(e.bindRenderbuffer(e.RENDERBUFFER,h),s.depthBuffer){const z=s.depthTexture,K=z&&z.isDepthTexture?z.type:null,k=E(s.stencilBuffer,K),ve=s.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,te=Qe(s);he(s)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,te,k,s.width,s.height):I?e.renderbufferStorageMultisample(e.RENDERBUFFER,te,k,s.width,s.height):e.renderbufferStorage(e.RENDERBUFFER,k,s.width,s.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ve,e.RENDERBUFFER,h)}else{const z=s.textures;for(let K=0;K<z.length;K++){const k=z[K],ve=a.convert(k.format,k.colorSpace),te=a.convert(k.type),me=x(k.internalFormat,ve,te,k.colorSpace),_e=Qe(s);I&&he(s)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,_e,me,s.width,s.height):he(s)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,_e,me,s.width,s.height):e.renderbufferStorage(e.RENDERBUFFER,me,s.width,s.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ee(h,s){if(s&&s.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(e.FRAMEBUFFER,h),!(s.depthTexture&&s.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const z=i.get(s.depthTexture);z.__renderTarget=s,(!z.__webglTexture||s.depthTexture.image.width!==s.width||s.depthTexture.image.height!==s.height)&&(s.depthTexture.image.width=s.width,s.depthTexture.image.height=s.height,s.depthTexture.needsUpdate=!0),B(s.depthTexture,0);const K=z.__webglTexture,k=Qe(s);if(s.depthTexture.format===hi)he(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,K,0,k):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,K,0);else if(s.depthTexture.format===bn)he(s)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,K,0,k):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Oe(h){const s=i.get(h),I=h.isWebGLCubeRenderTarget===!0;if(s.__boundDepthTexture!==h.depthTexture){const z=h.depthTexture;if(s.__depthDisposeCallback&&s.__depthDisposeCallback(),z){const K=()=>{delete s.__boundDepthTexture,delete s.__depthDisposeCallback,z.removeEventListener("dispose",K)};z.addEventListener("dispose",K),s.__depthDisposeCallback=K}s.__boundDepthTexture=z}if(h.depthTexture&&!s.__autoAllocateDepthBuffer){if(I)throw new Error("target.depthTexture not supported in Cube render targets");const z=h.texture.mipmaps;z&&z.length>0?Ee(s.__webglFramebuffer[0],h):Ee(s.__webglFramebuffer,h)}else if(I){s.__webglDepthbuffer=[];for(let z=0;z<6;z++)if(t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer[z]),s.__webglDepthbuffer[z]===void 0)s.__webglDepthbuffer[z]=e.createRenderbuffer(),Ce(s.__webglDepthbuffer[z],h,!1);else{const K=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,k=s.__webglDepthbuffer[z];e.bindRenderbuffer(e.RENDERBUFFER,k),e.framebufferRenderbuffer(e.FRAMEBUFFER,K,e.RENDERBUFFER,k)}}else{const z=h.texture.mipmaps;if(z&&z.length>0?t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),s.__webglDepthbuffer===void 0)s.__webglDepthbuffer=e.createRenderbuffer(),Ce(s.__webglDepthbuffer,h,!1);else{const K=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,k=s.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,k),e.framebufferRenderbuffer(e.FRAMEBUFFER,K,e.RENDERBUFFER,k)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function pt(h,s,I){const z=i.get(h);s!==void 0&&fe(z.__webglFramebuffer,h,h.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),I!==void 0&&Oe(h)}function S(h){const s=h.texture,I=i.get(h),z=i.get(s);h.addEventListener("dispose",D);const K=h.textures,k=h.isWebGLCubeRenderTarget===!0,ve=K.length>1;if(ve||(z.__webglTexture===void 0&&(z.__webglTexture=e.createTexture()),z.__version=s.version,u.memory.textures++),k){I.__webglFramebuffer=[];for(let te=0;te<6;te++)if(s.mipmaps&&s.mipmaps.length>0){I.__webglFramebuffer[te]=[];for(let me=0;me<s.mipmaps.length;me++)I.__webglFramebuffer[te][me]=e.createFramebuffer()}else I.__webglFramebuffer[te]=e.createFramebuffer()}else{if(s.mipmaps&&s.mipmaps.length>0){I.__webglFramebuffer=[];for(let te=0;te<s.mipmaps.length;te++)I.__webglFramebuffer[te]=e.createFramebuffer()}else I.__webglFramebuffer=e.createFramebuffer();if(ve)for(let te=0,me=K.length;te<me;te++){const _e=i.get(K[te]);_e.__webglTexture===void 0&&(_e.__webglTexture=e.createTexture(),u.memory.textures++)}if(h.samples>0&&he(h)===!1){I.__webglMultisampledFramebuffer=e.createFramebuffer(),I.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let te=0;te<K.length;te++){const me=K[te];I.__webglColorRenderbuffer[te]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,I.__webglColorRenderbuffer[te]);const _e=a.convert(me.format,me.colorSpace),j=a.convert(me.type),se=x(me.internalFormat,_e,j,me.colorSpace,h.isXRRenderTarget===!0),Ae=Qe(h);e.renderbufferStorageMultisample(e.RENDERBUFFER,Ae,se,h.width,h.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+te,e.RENDERBUFFER,I.__webglColorRenderbuffer[te])}e.bindRenderbuffer(e.RENDERBUFFER,null),h.depthBuffer&&(I.__webglDepthRenderbuffer=e.createRenderbuffer(),Ce(I.__webglDepthRenderbuffer,h,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(k){t.bindTexture(e.TEXTURE_CUBE_MAP,z.__webglTexture),Be(e.TEXTURE_CUBE_MAP,s);for(let te=0;te<6;te++)if(s.mipmaps&&s.mipmaps.length>0)for(let me=0;me<s.mipmaps.length;me++)fe(I.__webglFramebuffer[te][me],h,s,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+te,me);else fe(I.__webglFramebuffer[te],h,s,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);f(s)&&r(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ve){for(let te=0,me=K.length;te<me;te++){const _e=K[te],j=i.get(_e);let se=e.TEXTURE_2D;(h.isWebGL3DRenderTarget||h.isWebGLArrayRenderTarget)&&(se=h.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(se,j.__webglTexture),Be(se,_e),fe(I.__webglFramebuffer,h,_e,e.COLOR_ATTACHMENT0+te,se,0),f(_e)&&r(se)}t.unbindTexture()}else{let te=e.TEXTURE_2D;if((h.isWebGL3DRenderTarget||h.isWebGLArrayRenderTarget)&&(te=h.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(te,z.__webglTexture),Be(te,s),s.mipmaps&&s.mipmaps.length>0)for(let me=0;me<s.mipmaps.length;me++)fe(I.__webglFramebuffer[me],h,s,e.COLOR_ATTACHMENT0,te,me);else fe(I.__webglFramebuffer,h,s,e.COLOR_ATTACHMENT0,te,0);f(s)&&r(te),t.unbindTexture()}h.depthBuffer&&Oe(h)}function Ze(h){const s=h.textures;for(let I=0,z=s.length;I<z;I++){const K=s[I];if(f(K)){const k=P(h),ve=i.get(K).__webglTexture;t.bindTexture(k,ve),r(k),t.unbindTexture()}}}const Ue=[],Re=[];function pe(h){if(h.samples>0){if(he(h)===!1){const s=h.textures,I=h.width,z=h.height;let K=e.COLOR_BUFFER_BIT;const k=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ve=i.get(h),te=s.length>1;if(te)for(let _e=0;_e<s.length;_e++)t.bindFramebuffer(e.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+_e,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,ve.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+_e,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer);const me=h.texture.mipmaps;me&&me.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ve.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let _e=0;_e<s.length;_e++){if(h.resolveDepthBuffer&&(h.depthBuffer&&(K|=e.DEPTH_BUFFER_BIT),h.stencilBuffer&&h.resolveStencilBuffer&&(K|=e.STENCIL_BUFFER_BIT)),te){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ve.__webglColorRenderbuffer[_e]);const j=i.get(s[_e]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,j,0)}e.blitFramebuffer(0,0,I,z,0,0,I,z,K,e.NEAREST),T===!0&&(Ue.length=0,Re.length=0,Ue.push(e.COLOR_ATTACHMENT0+_e),h.depthBuffer&&h.resolveDepthBuffer===!1&&(Ue.push(k),Re.push(k),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Re)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ue))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),te)for(let _e=0;_e<s.length;_e++){t.bindFramebuffer(e.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+_e,e.RENDERBUFFER,ve.__webglColorRenderbuffer[_e]);const j=i.get(s[_e]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,ve.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+_e,e.TEXTURE_2D,j,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(h.depthBuffer&&h.resolveDepthBuffer===!1&&T){const s=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[s])}}}function Qe(h){return Math.min(o.maxSamples,h.samples)}function he(h){const s=i.get(h);return h.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&s.__useRenderToTexture!==!1}function De(h){const s=u.render.frame;v.get(h)!==s&&(v.set(h,s),h.update())}function ut(h,s){const I=h.colorSpace,z=h.format,K=h.type;return h.isCompressedTexture===!0||h.isVideoTexture===!0||I!==Dn&&I!==qt&&(st.getTransfer(I)===$e?(z!==Dt||K!==zt)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",I)),s}function at(h){return typeof HTMLImageElement<"u"&&h instanceof HTMLImageElement?(M.width=h.naturalWidth||h.width,M.height=h.naturalHeight||h.height):typeof VideoFrame<"u"&&h instanceof VideoFrame?(M.width=h.displayWidth,M.height=h.displayHeight):(M.width=h.width,M.height=h.height),M}this.allocateTextureUnit=X,this.resetTextureUnits=y,this.setTexture2D=B,this.setTexture2DArray=H,this.setTexture3D=Z,this.setTextureCube=V,this.rebindTextures=pt,this.setupRenderTarget=S,this.updateRenderTargetMipmap=Ze,this.updateMultisampleRenderTarget=pe,this.setupDepthRenderbuffer=Oe,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=he}function Tu(e,n){function t(i,o=qt){let a;const u=st.getTransfer(o);if(i===zt)return e.UNSIGNED_BYTE;if(i===Hr)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Vr)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Ja)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===ja)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===eo)return e.BYTE;if(i===to)return e.SHORT;if(i===Pn)return e.UNSIGNED_SHORT;if(i===zr)return e.INT;if(i===mn)return e.UNSIGNED_INT;if(i===Vt)return e.FLOAT;if(i===Ln)return e.HALF_FLOAT;if(i===no)return e.ALPHA;if(i===io)return e.RGB;if(i===Dt)return e.RGBA;if(i===hi)return e.DEPTH_COMPONENT;if(i===bn)return e.DEPTH_STENCIL;if(i===ro)return e.RED;if(i===Wr)return e.RED_INTEGER;if(i===ao)return e.RG;if(i===Xr)return e.RG_INTEGER;if(i===Yr)return e.RGBA_INTEGER;if(i===Hn||i===Vn||i===kn||i===zn)if(u===$e)if(a=n.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Hn)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Vn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===kn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===zn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=n.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Hn)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Vn)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===kn)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===zn)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===bi||i===Ci||i===Pi||i===wi)if(a=n.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===bi)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ci)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Pi)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===wi)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ui||i===Li||i===Di)if(a=n.get("WEBGL_compressed_texture_etc"),a!==null){if(i===Ui||i===Li)return u===$e?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===Di)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ii||i===yi||i===Ni||i===Oi||i===Fi||i===Bi||i===Gi||i===Hi||i===Vi||i===ki||i===zi||i===Wi||i===Xi||i===Yi)if(a=n.get("WEBGL_compressed_texture_astc"),a!==null){if(i===Ii)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===yi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ni)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Oi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Fi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Bi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Gi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Hi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Vi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ki)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===zi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Wi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Xi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Yi)return u===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===qi||i===Ki||i===$i)if(a=n.get("EXT_texture_compression_bptc"),a!==null){if(i===qi)return u===$e?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ki)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===$i)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Zi||i===Qi||i===Ji||i===ji)if(a=n.get("EXT_texture_compression_rgtc"),a!==null){if(i===Zi)return a.COMPRESSED_RED_RGTC1_EXT;if(i===Qi)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ji)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ji)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===hn?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const xu=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Au=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Ru{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new kr(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new Wt({vertexShader:xu,fragmentShader:Au,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new wt(new _n(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class bu extends ga{constructor(n,t){super();const i=this;let o=null,a=1,u=null,c="local-floor",T=1,M=null,v=null,m=null,_=null,g=null,L=null;const C=typeof XRWebGLBinding<"u",f=new Ru,r={},P=t.getContextAttributes();let x=null,E=null;const N=[],R=[],D=new dt;let G=null;const p=new xn;p.viewport=new gt;const d=new xn;d.viewport=new gt;const b=[p,d],y=new va;let X=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let $=N[Y];return $===void 0&&($=new Bn,N[Y]=$),$.getTargetRaySpace()},this.getControllerGrip=function(Y){let $=N[Y];return $===void 0&&($=new Bn,N[Y]=$),$.getGripSpace()},this.getHand=function(Y){let $=N[Y];return $===void 0&&($=new Bn,N[Y]=$),$.getHandSpace()};function B(Y){const $=R.indexOf(Y.inputSource);if($===-1)return;const fe=N[$];fe!==void 0&&(fe.update(Y.inputSource,Y.frame,M||u),fe.dispatchEvent({type:Y.type,data:Y.inputSource}))}function H(){o.removeEventListener("select",B),o.removeEventListener("selectstart",B),o.removeEventListener("selectend",B),o.removeEventListener("squeeze",B),o.removeEventListener("squeezestart",B),o.removeEventListener("squeezeend",B),o.removeEventListener("end",H),o.removeEventListener("inputsourceschange",Z);for(let Y=0;Y<N.length;Y++){const $=R[Y];$!==null&&(R[Y]=null,N[Y].disconnect($))}X=null,W=null,f.reset();for(const Y in r)delete r[Y];n.setRenderTarget(x),g=null,_=null,m=null,o=null,E=null,We.stop(),i.isPresenting=!1,n.setPixelRatio(G),n.setSize(D.width,D.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){a=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){c=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return M||u},this.setReferenceSpace=function(Y){M=Y},this.getBaseLayer=function(){return _!==null?_:g},this.getBinding=function(){return m===null&&C&&(m=new XRWebGLBinding(o,t)),m},this.getFrame=function(){return L},this.getSession=function(){return o},this.setSession=async function(Y){if(o=Y,o!==null){if(x=n.getRenderTarget(),o.addEventListener("select",B),o.addEventListener("selectstart",B),o.addEventListener("selectend",B),o.addEventListener("squeeze",B),o.addEventListener("squeezestart",B),o.addEventListener("squeezeend",B),o.addEventListener("end",H),o.addEventListener("inputsourceschange",Z),P.xrCompatible!==!0&&await t.makeXRCompatible(),G=n.getPixelRatio(),n.getSize(D),C&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Ce=null,Ee=null;P.depth&&(Ee=P.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=P.stencil?bn:hi,Ce=P.stencil?hn:mn);const Oe={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:a};m=this.getBinding(),_=m.createProjectionLayer(Oe),o.updateRenderState({layers:[_]}),n.setPixelRatio(1),n.setSize(_.textureWidth,_.textureHeight,!1),E=new Jt(_.textureWidth,_.textureHeight,{format:Dt,type:zt,depthTexture:new Br(_.textureWidth,_.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:P.stencil,colorSpace:n.outputColorSpace,samples:P.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1})}else{const fe={antialias:P.antialias,alpha:!0,depth:P.depth,stencil:P.stencil,framebufferScaleFactor:a};g=new XRWebGLLayer(o,t,fe),o.updateRenderState({baseLayer:g}),n.setPixelRatio(1),n.setSize(g.framebufferWidth,g.framebufferHeight,!1),E=new Jt(g.framebufferWidth,g.framebufferHeight,{format:Dt,type:zt,colorSpace:n.outputColorSpace,stencilBuffer:P.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(T),M=null,u=await o.requestReferenceSpace(c),We.setContext(o),We.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(o!==null)return o.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function Z(Y){for(let $=0;$<Y.removed.length;$++){const fe=Y.removed[$],Ce=R.indexOf(fe);Ce>=0&&(R[Ce]=null,N[Ce].disconnect(fe))}for(let $=0;$<Y.added.length;$++){const fe=Y.added[$];let Ce=R.indexOf(fe);if(Ce===-1){for(let Oe=0;Oe<N.length;Oe++)if(Oe>=R.length){R.push(fe),Ce=Oe;break}else if(R[Oe]===null){R[Oe]=fe,Ce=Oe;break}if(Ce===-1)break}const Ee=N[Ce];Ee&&Ee.connect(fe)}}const V=new Fe,oe=new Fe;function Me(Y,$,fe){V.setFromMatrixPosition($.matrixWorld),oe.setFromMatrixPosition(fe.matrixWorld);const Ce=V.distanceTo(oe),Ee=$.projectionMatrix.elements,Oe=fe.projectionMatrix.elements,pt=Ee[14]/(Ee[10]-1),S=Ee[14]/(Ee[10]+1),Ze=(Ee[9]+1)/Ee[5],Ue=(Ee[9]-1)/Ee[5],Re=(Ee[8]-1)/Ee[0],pe=(Oe[8]+1)/Oe[0],Qe=pt*Re,he=pt*pe,De=Ce/(-Re+pe),ut=De*-Re;if($.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(ut),Y.translateZ(De),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Ee[10]===-1)Y.projectionMatrix.copy($.projectionMatrix),Y.projectionMatrixInverse.copy($.projectionMatrixInverse);else{const at=pt+De,h=S+De,s=Qe-ut,I=he+(Ce-ut),z=Ze*S/h*at,K=Ue*S/h*at;Y.projectionMatrix.makePerspective(s,I,z,K,at,h),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function we(Y,$){$===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices($.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(o===null)return;let $=Y.near,fe=Y.far;f.texture!==null&&(f.depthNear>0&&($=f.depthNear),f.depthFar>0&&(fe=f.depthFar)),y.near=d.near=p.near=$,y.far=d.far=p.far=fe,(X!==y.near||W!==y.far)&&(o.updateRenderState({depthNear:y.near,depthFar:y.far}),X=y.near,W=y.far),y.layers.mask=Y.layers.mask|6,p.layers.mask=y.layers.mask&3,d.layers.mask=y.layers.mask&5;const Ce=Y.parent,Ee=y.cameras;we(y,Ce);for(let Oe=0;Oe<Ee.length;Oe++)we(Ee[Oe],Ce);Ee.length===2?Me(y,p,d):y.projectionMatrix.copy(p.projectionMatrix),Be(Y,y,Ce)};function Be(Y,$,fe){fe===null?Y.matrix.copy($.matrixWorld):(Y.matrix.copy(fe.matrixWorld),Y.matrix.invert(),Y.matrix.multiply($.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy($.projectionMatrix),Y.projectionMatrixInverse.copy($.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Ea*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(_===null&&g===null))return T},this.setFoveation=function(Y){T=Y,_!==null&&(_.fixedFoveation=Y),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=Y)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(y)},this.getCameraTexture=function(Y){return r[Y]};let et=null;function it(Y,$){if(v=$.getViewerPose(M||u),L=$,v!==null){const fe=v.views;g!==null&&(n.setRenderTargetFramebuffer(E,g.framebuffer),n.setRenderTarget(E));let Ce=!1;fe.length!==y.cameras.length&&(y.cameras.length=0,Ce=!0);for(let S=0;S<fe.length;S++){const Ze=fe[S];let Ue=null;if(g!==null)Ue=g.getViewport(Ze);else{const pe=m.getViewSubImage(_,Ze);Ue=pe.viewport,S===0&&(n.setRenderTargetTextures(E,pe.colorTexture,pe.depthStencilTexture),n.setRenderTarget(E))}let Re=b[S];Re===void 0&&(Re=new xn,Re.layers.enable(S),Re.viewport=new gt,b[S]=Re),Re.matrix.fromArray(Ze.transform.matrix),Re.matrix.decompose(Re.position,Re.quaternion,Re.scale),Re.projectionMatrix.fromArray(Ze.projectionMatrix),Re.projectionMatrixInverse.copy(Re.projectionMatrix).invert(),Re.viewport.set(Ue.x,Ue.y,Ue.width,Ue.height),S===0&&(y.matrix.copy(Re.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),Ce===!0&&y.cameras.push(Re)}const Ee=o.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&o.depthUsage=="gpu-optimized"&&C){m=i.getBinding();const S=m.getDepthInformation(fe[0]);S&&S.isValid&&S.texture&&f.init(S,o.renderState)}if(Ee&&Ee.includes("camera-access")&&C){n.state.unbindTexture(),m=i.getBinding();for(let S=0;S<fe.length;S++){const Ze=fe[S].camera;if(Ze){let Ue=r[Ze];Ue||(Ue=new kr,r[Ze]=Ue);const Re=m.getCameraImage(Ze);Ue.sourceTexture=Re}}}}for(let fe=0;fe<N.length;fe++){const Ce=R[fe],Ee=N[fe];Ce!==null&&Ee!==void 0&&Ee.update(Ce,$,M||u)}et&&et(Y,$),$.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:$}),L=null}const We=new ta;We.setAnimationLoop(it),this.setAnimationLoop=function(Y){et=Y},this.dispose=function(){}}}const Bt=new $r,Cu=new un;function Pu(e,n){function t(f,r){f.matrixAutoUpdate===!0&&f.updateMatrix(),r.value.copy(f.matrix)}function i(f,r){r.color.getRGB(f.fogColor.value,Kr(e)),r.isFog?(f.fogNear.value=r.near,f.fogFar.value=r.far):r.isFogExp2&&(f.fogDensity.value=r.density)}function o(f,r,P,x,E){r.isMeshBasicMaterial||r.isMeshLambertMaterial?a(f,r):r.isMeshToonMaterial?(a(f,r),m(f,r)):r.isMeshPhongMaterial?(a(f,r),v(f,r)):r.isMeshStandardMaterial?(a(f,r),_(f,r),r.isMeshPhysicalMaterial&&g(f,r,E)):r.isMeshMatcapMaterial?(a(f,r),L(f,r)):r.isMeshDepthMaterial?a(f,r):r.isMeshDistanceMaterial?(a(f,r),C(f,r)):r.isMeshNormalMaterial?a(f,r):r.isLineBasicMaterial?(u(f,r),r.isLineDashedMaterial&&c(f,r)):r.isPointsMaterial?T(f,r,P,x):r.isSpriteMaterial?M(f,r):r.isShadowMaterial?(f.color.value.copy(r.color),f.opacity.value=r.opacity):r.isShaderMaterial&&(r.uniformsNeedUpdate=!1)}function a(f,r){f.opacity.value=r.opacity,r.color&&f.diffuse.value.copy(r.color),r.emissive&&f.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(f.map.value=r.map,t(r.map,f.mapTransform)),r.alphaMap&&(f.alphaMap.value=r.alphaMap,t(r.alphaMap,f.alphaMapTransform)),r.bumpMap&&(f.bumpMap.value=r.bumpMap,t(r.bumpMap,f.bumpMapTransform),f.bumpScale.value=r.bumpScale,r.side===At&&(f.bumpScale.value*=-1)),r.normalMap&&(f.normalMap.value=r.normalMap,t(r.normalMap,f.normalMapTransform),f.normalScale.value.copy(r.normalScale),r.side===At&&f.normalScale.value.negate()),r.displacementMap&&(f.displacementMap.value=r.displacementMap,t(r.displacementMap,f.displacementMapTransform),f.displacementScale.value=r.displacementScale,f.displacementBias.value=r.displacementBias),r.emissiveMap&&(f.emissiveMap.value=r.emissiveMap,t(r.emissiveMap,f.emissiveMapTransform)),r.specularMap&&(f.specularMap.value=r.specularMap,t(r.specularMap,f.specularMapTransform)),r.alphaTest>0&&(f.alphaTest.value=r.alphaTest);const P=n.get(r),x=P.envMap,E=P.envMapRotation;x&&(f.envMap.value=x,Bt.copy(E),Bt.x*=-1,Bt.y*=-1,Bt.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Bt.y*=-1,Bt.z*=-1),f.envMapRotation.value.setFromMatrix4(Cu.makeRotationFromEuler(Bt)),f.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=r.reflectivity,f.ior.value=r.ior,f.refractionRatio.value=r.refractionRatio),r.lightMap&&(f.lightMap.value=r.lightMap,f.lightMapIntensity.value=r.lightMapIntensity,t(r.lightMap,f.lightMapTransform)),r.aoMap&&(f.aoMap.value=r.aoMap,f.aoMapIntensity.value=r.aoMapIntensity,t(r.aoMap,f.aoMapTransform))}function u(f,r){f.diffuse.value.copy(r.color),f.opacity.value=r.opacity,r.map&&(f.map.value=r.map,t(r.map,f.mapTransform))}function c(f,r){f.dashSize.value=r.dashSize,f.totalSize.value=r.dashSize+r.gapSize,f.scale.value=r.scale}function T(f,r,P,x){f.diffuse.value.copy(r.color),f.opacity.value=r.opacity,f.size.value=r.size*P,f.scale.value=x*.5,r.map&&(f.map.value=r.map,t(r.map,f.uvTransform)),r.alphaMap&&(f.alphaMap.value=r.alphaMap,t(r.alphaMap,f.alphaMapTransform)),r.alphaTest>0&&(f.alphaTest.value=r.alphaTest)}function M(f,r){f.diffuse.value.copy(r.color),f.opacity.value=r.opacity,f.rotation.value=r.rotation,r.map&&(f.map.value=r.map,t(r.map,f.mapTransform)),r.alphaMap&&(f.alphaMap.value=r.alphaMap,t(r.alphaMap,f.alphaMapTransform)),r.alphaTest>0&&(f.alphaTest.value=r.alphaTest)}function v(f,r){f.specular.value.copy(r.specular),f.shininess.value=Math.max(r.shininess,1e-4)}function m(f,r){r.gradientMap&&(f.gradientMap.value=r.gradientMap)}function _(f,r){f.metalness.value=r.metalness,r.metalnessMap&&(f.metalnessMap.value=r.metalnessMap,t(r.metalnessMap,f.metalnessMapTransform)),f.roughness.value=r.roughness,r.roughnessMap&&(f.roughnessMap.value=r.roughnessMap,t(r.roughnessMap,f.roughnessMapTransform)),r.envMap&&(f.envMapIntensity.value=r.envMapIntensity)}function g(f,r,P){f.ior.value=r.ior,r.sheen>0&&(f.sheenColor.value.copy(r.sheenColor).multiplyScalar(r.sheen),f.sheenRoughness.value=r.sheenRoughness,r.sheenColorMap&&(f.sheenColorMap.value=r.sheenColorMap,t(r.sheenColorMap,f.sheenColorMapTransform)),r.sheenRoughnessMap&&(f.sheenRoughnessMap.value=r.sheenRoughnessMap,t(r.sheenRoughnessMap,f.sheenRoughnessMapTransform))),r.clearcoat>0&&(f.clearcoat.value=r.clearcoat,f.clearcoatRoughness.value=r.clearcoatRoughness,r.clearcoatMap&&(f.clearcoatMap.value=r.clearcoatMap,t(r.clearcoatMap,f.clearcoatMapTransform)),r.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=r.clearcoatRoughnessMap,t(r.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),r.clearcoatNormalMap&&(f.clearcoatNormalMap.value=r.clearcoatNormalMap,t(r.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(r.clearcoatNormalScale),r.side===At&&f.clearcoatNormalScale.value.negate())),r.dispersion>0&&(f.dispersion.value=r.dispersion),r.iridescence>0&&(f.iridescence.value=r.iridescence,f.iridescenceIOR.value=r.iridescenceIOR,f.iridescenceThicknessMinimum.value=r.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=r.iridescenceThicknessRange[1],r.iridescenceMap&&(f.iridescenceMap.value=r.iridescenceMap,t(r.iridescenceMap,f.iridescenceMapTransform)),r.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=r.iridescenceThicknessMap,t(r.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),r.transmission>0&&(f.transmission.value=r.transmission,f.transmissionSamplerMap.value=P.texture,f.transmissionSamplerSize.value.set(P.width,P.height),r.transmissionMap&&(f.transmissionMap.value=r.transmissionMap,t(r.transmissionMap,f.transmissionMapTransform)),f.thickness.value=r.thickness,r.thicknessMap&&(f.thicknessMap.value=r.thicknessMap,t(r.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=r.attenuationDistance,f.attenuationColor.value.copy(r.attenuationColor)),r.anisotropy>0&&(f.anisotropyVector.value.set(r.anisotropy*Math.cos(r.anisotropyRotation),r.anisotropy*Math.sin(r.anisotropyRotation)),r.anisotropyMap&&(f.anisotropyMap.value=r.anisotropyMap,t(r.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=r.specularIntensity,f.specularColor.value.copy(r.specularColor),r.specularColorMap&&(f.specularColorMap.value=r.specularColorMap,t(r.specularColorMap,f.specularColorMapTransform)),r.specularIntensityMap&&(f.specularIntensityMap.value=r.specularIntensityMap,t(r.specularIntensityMap,f.specularIntensityMapTransform))}function L(f,r){r.matcap&&(f.matcap.value=r.matcap)}function C(f,r){const P=n.get(r).light;f.referencePosition.value.setFromMatrixPosition(P.matrixWorld),f.nearDistance.value=P.shadow.camera.near,f.farDistance.value=P.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:o}}function wu(e,n,t,i){let o={},a={},u=[];const c=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function T(P,x){const E=x.program;i.uniformBlockBinding(P,E)}function M(P,x){let E=o[P.id];E===void 0&&(L(P),E=v(P),o[P.id]=E,P.addEventListener("dispose",f));const N=x.program;i.updateUBOMapping(P,N);const R=n.render.frame;a[P.id]!==R&&(_(P),a[P.id]=R)}function v(P){const x=m();P.__bindingPointIndex=x;const E=e.createBuffer(),N=P.__size,R=P.usage;return e.bindBuffer(e.UNIFORM_BUFFER,E),e.bufferData(e.UNIFORM_BUFFER,N,R),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,x,E),E}function m(){for(let P=0;P<c;P++)if(u.indexOf(P)===-1)return u.push(P),P;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function _(P){const x=o[P.id],E=P.uniforms,N=P.__cache;e.bindBuffer(e.UNIFORM_BUFFER,x);for(let R=0,D=E.length;R<D;R++){const G=Array.isArray(E[R])?E[R]:[E[R]];for(let p=0,d=G.length;p<d;p++){const b=G[p];if(g(b,R,p,N)===!0){const y=b.__offset,X=Array.isArray(b.value)?b.value:[b.value];let W=0;for(let B=0;B<X.length;B++){const H=X[B],Z=C(H);typeof H=="number"||typeof H=="boolean"?(b.__data[0]=H,e.bufferSubData(e.UNIFORM_BUFFER,y+W,b.__data)):H.isMatrix3?(b.__data[0]=H.elements[0],b.__data[1]=H.elements[1],b.__data[2]=H.elements[2],b.__data[3]=0,b.__data[4]=H.elements[3],b.__data[5]=H.elements[4],b.__data[6]=H.elements[5],b.__data[7]=0,b.__data[8]=H.elements[6],b.__data[9]=H.elements[7],b.__data[10]=H.elements[8],b.__data[11]=0):(H.toArray(b.__data,W),W+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,y,b.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function g(P,x,E,N){const R=P.value,D=x+"_"+E;if(N[D]===void 0)return typeof R=="number"||typeof R=="boolean"?N[D]=R:N[D]=R.clone(),!0;{const G=N[D];if(typeof R=="number"||typeof R=="boolean"){if(G!==R)return N[D]=R,!0}else if(G.equals(R)===!1)return G.copy(R),!0}return!1}function L(P){const x=P.uniforms;let E=0;const N=16;for(let D=0,G=x.length;D<G;D++){const p=Array.isArray(x[D])?x[D]:[x[D]];for(let d=0,b=p.length;d<b;d++){const y=p[d],X=Array.isArray(y.value)?y.value:[y.value];for(let W=0,B=X.length;W<B;W++){const H=X[W],Z=C(H),V=E%N,oe=V%Z.boundary,Me=V+oe;E+=oe,Me!==0&&N-Me<Z.storage&&(E+=N-Me),y.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),y.__offset=E,E+=Z.storage}}}const R=E%N;return R>0&&(E+=N-R),P.__size=E,P.__cache={},this}function C(P){const x={boundary:0,storage:0};return typeof P=="number"||typeof P=="boolean"?(x.boundary=4,x.storage=4):P.isVector2?(x.boundary=8,x.storage=8):P.isVector3||P.isColor?(x.boundary=16,x.storage=12):P.isVector4?(x.boundary=16,x.storage=16):P.isMatrix3?(x.boundary=48,x.storage=48):P.isMatrix4?(x.boundary=64,x.storage=64):P.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",P),x}function f(P){const x=P.target;x.removeEventListener("dispose",f);const E=u.indexOf(x.__bindingPointIndex);u.splice(E,1),e.deleteBuffer(o[x.id]),delete o[x.id],delete a[x.id]}function r(){for(const P in o)e.deleteBuffer(o[P]);u=[],o={},a={}}return{bind:T,update:M,dispose:r}}class Uu{constructor(n={}){const{canvas:t=ha(),context:i=null,depth:o=!0,stencil:a=!1,alpha:u=!1,antialias:c=!1,premultipliedAlpha:T=!0,preserveDrawingBuffer:M=!1,powerPreference:v="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:_=!1}=n;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=u;const L=new Uint32Array(4),C=new Int32Array(4);let f=null,r=null;const P=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=It,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let N=!1;this._outputColorSpace=pi;let R=0,D=0,G=null,p=-1,d=null;const b=new gt,y=new gt;let X=null;const W=new qe(0);let B=0,H=t.width,Z=t.height,V=1,oe=null,Me=null;const we=new gt(0,0,H,Z),Be=new gt(0,0,H,Z);let et=!1;const it=new Or;let We=!1,Y=!1;const $=new un,fe=new Fe,Ce=new gt,Ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Oe=!1;function pt(){return G===null?V:1}let S=i;function Ze(l,w){return t.getContext(l,w)}try{const l={alpha:!0,depth:o,stencil:a,antialias:c,premultipliedAlpha:T,preserveDrawingBuffer:M,powerPreference:v,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ma}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",le,!1),t.addEventListener("webglcontextcreationerror",Q,!1),S===null){const w="webgl2";if(S=Ze(w,l),S===null)throw Ze(w)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(l){throw console.error("THREE.WebGLRenderer: "+l.message),l}let Ue,Re,pe,Qe,he,De,ut,at,h,s,I,z,K,k,ve,te,me,_e,j,se,Ae,ge,re,Le;function A(){Ue=new Gl(S),Ue.init(),ge=new Tu(S,Ue),Re=new Dl(S,Ue,n,ge),pe=new Su(S,Ue),Re.reversedDepthBuffer&&_&&pe.buffers.depth.setReversed(!0),Qe=new kl(S),he=new su,De=new Mu(S,Ue,pe,he,Re,ge,Qe),ut=new yl(E),at=new Bl(E),h=new Ko(S),re=new Ul(S,h),s=new Hl(S,h,Qe,re),I=new Wl(S,s,h,Qe),j=new zl(S,Re,De),te=new Il(he),z=new ou(E,ut,at,Ue,Re,re,te),K=new Pu(E,he),k=new lu,ve=new mu(Ue),_e=new wl(E,ut,at,pe,I,g,T),me=new vu(E,I,Re),Le=new wu(S,Qe,Re,pe),se=new Ll(S,Ue,Qe),Ae=new Vl(S,Ue,Qe),Qe.programs=z.programs,E.capabilities=Re,E.extensions=Ue,E.properties=he,E.renderLists=k,E.shadowMap=me,E.state=pe,E.info=Qe}A();const ee=new bu(E,S);this.xr=ee,this.getContext=function(){return S},this.getContextAttributes=function(){return S.getContextAttributes()},this.forceContextLoss=function(){const l=Ue.get("WEBGL_lose_context");l&&l.loseContext()},this.forceContextRestore=function(){const l=Ue.get("WEBGL_lose_context");l&&l.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(l){l!==void 0&&(V=l,this.setSize(H,Z,!1))},this.getSize=function(l){return l.set(H,Z)},this.setSize=function(l,w,O=!0){if(ee.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=l,Z=w,t.width=Math.floor(l*V),t.height=Math.floor(w*V),O===!0&&(t.style.width=l+"px",t.style.height=w+"px"),this.setViewport(0,0,l,w)},this.getDrawingBufferSize=function(l){return l.set(H*V,Z*V).floor()},this.setDrawingBufferSize=function(l,w,O){H=l,Z=w,V=O,t.width=Math.floor(l*O),t.height=Math.floor(w*O),this.setViewport(0,0,l,w)},this.getCurrentViewport=function(l){return l.copy(b)},this.getViewport=function(l){return l.copy(we)},this.setViewport=function(l,w,O,F){l.isVector4?we.set(l.x,l.y,l.z,l.w):we.set(l,w,O,F),pe.viewport(b.copy(we).multiplyScalar(V).round())},this.getScissor=function(l){return l.copy(Be)},this.setScissor=function(l,w,O,F){l.isVector4?Be.set(l.x,l.y,l.z,l.w):Be.set(l,w,O,F),pe.scissor(y.copy(Be).multiplyScalar(V).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(l){pe.setScissorTest(et=l)},this.setOpaqueSort=function(l){oe=l},this.setTransparentSort=function(l){Me=l},this.getClearColor=function(l){return l.copy(_e.getClearColor())},this.setClearColor=function(){_e.setClearColor(...arguments)},this.getClearAlpha=function(){return _e.getClearAlpha()},this.setClearAlpha=function(){_e.setClearAlpha(...arguments)},this.clear=function(l=!0,w=!0,O=!0){let F=0;if(l){let U=!1;if(G!==null){const J=G.texture.format;U=J===Yr||J===Xr||J===Wr}if(U){const J=G.texture.type,ae=J===zt||J===mn||J===Pn||J===hn||J===Hr||J===Vr,ue=_e.getClearColor(),ce=_e.getClearAlpha(),xe=ue.r,be=ue.g,Se=ue.b;ae?(L[0]=xe,L[1]=be,L[2]=Se,L[3]=ce,S.clearBufferuiv(S.COLOR,0,L)):(C[0]=xe,C[1]=be,C[2]=Se,C[3]=ce,S.clearBufferiv(S.COLOR,0,C))}else F|=S.COLOR_BUFFER_BIT}w&&(F|=S.DEPTH_BUFFER_BIT),O&&(F|=S.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),S.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",le,!1),t.removeEventListener("webglcontextcreationerror",Q,!1),_e.dispose(),k.dispose(),ve.dispose(),he.dispose(),ut.dispose(),at.dispose(),I.dispose(),re.dispose(),Le.dispose(),z.dispose(),ee.dispose(),ee.removeEventListener("sessionstart",Rt),ee.removeEventListener("sessionend",Ei),Nt.stop()};function ne(l){l.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),N=!0}function le(){console.log("THREE.WebGLRenderer: Context Restored."),N=!1;const l=Qe.autoReset,w=me.enabled,O=me.autoUpdate,F=me.needsUpdate,U=me.type;A(),Qe.autoReset=l,me.enabled=w,me.autoUpdate=O,me.needsUpdate=F,me.type=U}function Q(l){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",l.statusMessage)}function q(l){const w=l.target;w.removeEventListener("dispose",q),de(w)}function de(l){Pe(l),he.remove(l)}function Pe(l){const w=he.get(l).programs;w!==void 0&&(w.forEach(function(O){z.releaseProgram(O)}),l.isShaderMaterial&&z.releaseShaderCache(l))}this.renderBufferDirect=function(l,w,O,F,U,J){w===null&&(w=Ee);const ae=U.isMesh&&U.matrixWorld.determinant()<0,ue=ca(l,w,O,F,U);pe.setMaterial(F,ae);let ce=O.index,xe=1;if(F.wireframe===!0){if(ce=s.getWireframeAttribute(O),ce===void 0)return;xe=2}const be=O.drawRange,Se=O.attributes.position;let Ne=be.start*xe,ze=(be.start+be.count)*xe;J!==null&&(Ne=Math.max(Ne,J.start*xe),ze=Math.min(ze,(J.start+J.count)*xe)),ce!==null?(Ne=Math.max(Ne,0),ze=Math.min(ze,ce.count)):Se!=null&&(Ne=Math.max(Ne,0),ze=Math.min(ze,Se.count));const rt=ze-Ne;if(rt<0||rt===1/0)return;re.setup(U,F,ue,O,ce);let Ke,Xe=se;if(ce!==null&&(Ke=h.get(ce),Xe=Ae,Xe.setIndex(Ke)),U.isMesh)F.wireframe===!0?(pe.setLineWidth(F.wireframeLinewidth*pt()),Xe.setMode(S.LINES)):Xe.setMode(S.TRIANGLES);else if(U.isLine){let Te=F.linewidth;Te===void 0&&(Te=1),pe.setLineWidth(Te*pt()),U.isLineSegments?Xe.setMode(S.LINES):U.isLineLoop?Xe.setMode(S.LINE_LOOP):Xe.setMode(S.LINE_STRIP)}else U.isPoints?Xe.setMode(S.POINTS):U.isSprite&&Xe.setMode(S.TRIANGLES);if(U.isBatchedMesh)if(U._multiDrawInstances!==null)Qn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Xe.renderMultiDrawInstances(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount,U._multiDrawInstances);else if(Ue.get("WEBGL_multi_draw"))Xe.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{const Te=U._multiDrawStarts,tt=U._multiDrawCounts,Ge=U._multiDrawCount,vt=ce?h.get(ce).bytesPerElement:1,Xt=he.get(F).currentProgram.getUniforms();for(let Et=0;Et<Ge;Et++)Xt.setValue(S,"_gl_DrawID",Et),Xe.render(Te[Et]/vt,tt[Et])}else if(U.isInstancedMesh)Xe.renderInstances(Ne,rt,U.count);else if(O.isInstancedBufferGeometry){const Te=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,tt=Math.min(O.instanceCount,Te);Xe.renderInstances(Ne,rt,tt)}else Xe.render(Ne,rt)};function Ye(l,w,O){l.transparent===!0&&l.side===Ct&&l.forceSinglePass===!1?(l.side=At,l.needsUpdate=!0,vn(l,w,O),l.side=dn,l.needsUpdate=!0,vn(l,w,O),l.side=Ct):vn(l,w,O)}this.compile=function(l,w,O=null){O===null&&(O=l),r=ve.get(O),r.init(w),x.push(r),O.traverseVisible(function(U){U.isLight&&U.layers.test(w.layers)&&(r.pushLight(U),U.castShadow&&r.pushShadow(U))}),l!==O&&l.traverseVisible(function(U){U.isLight&&U.layers.test(w.layers)&&(r.pushLight(U),U.castShadow&&r.pushShadow(U))}),r.setupLights();const F=new Set;return l.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;const J=U.material;if(J)if(Array.isArray(J))for(let ae=0;ae<J.length;ae++){const ue=J[ae];Ye(ue,O,U),F.add(ue)}else Ye(J,O,U),F.add(J)}),r=x.pop(),F},this.compileAsync=function(l,w,O=null){const F=this.compile(l,w,O);return new Promise(U=>{function J(){if(F.forEach(function(ae){he.get(ae).currentProgram.isReady()&&F.delete(ae)}),F.size===0){U(l);return}setTimeout(J,10)}Ue.get("KHR_parallel_shader_compile")!==null?J():setTimeout(J,10)})};let Ve=null;function Ut(l){Ve&&Ve(l)}function Rt(){Nt.stop()}function Ei(){Nt.start()}const Nt=new ta;Nt.setAnimationLoop(Ut),typeof self<"u"&&Nt.setContext(self),this.setAnimationLoop=function(l){Ve=l,ee.setAnimationLoop(l),l===null?Nt.stop():Nt.start()},ee.addEventListener("sessionstart",Rt),ee.addEventListener("sessionend",Ei),this.render=function(l,w){if(w!==void 0&&w.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;if(l.matrixWorldAutoUpdate===!0&&l.updateMatrixWorld(),w.parent===null&&w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),ee.enabled===!0&&ee.isPresenting===!0&&(ee.cameraAutoUpdate===!0&&ee.updateCamera(w),w=ee.getCamera()),l.isScene===!0&&l.onBeforeRender(E,l,w,G),r=ve.get(l,x.length),r.init(w),x.push(r),$.multiplyMatrices(w.projectionMatrix,w.matrixWorldInverse),it.setFromProjectionMatrix($,Ri,w.reversedDepth),Y=this.localClippingEnabled,We=te.init(this.clippingPlanes,Y),f=k.get(l,P.length),f.init(),P.push(f),ee.enabled===!0&&ee.isPresenting===!0){const J=E.xr.getDepthSensingMesh();J!==null&&On(J,w,-1/0,E.sortObjects)}On(l,w,0,E.sortObjects),f.finish(),E.sortObjects===!0&&f.sort(oe,Me),Oe=ee.enabled===!1||ee.isPresenting===!1||ee.hasDepthSensing()===!1,Oe&&_e.addToRenderList(f,l),this.info.render.frame++,We===!0&&te.beginShadows();const O=r.state.shadowsArray;me.render(O,l,w),We===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();const F=f.opaque,U=f.transmissive;if(r.setupLights(),w.isArrayCamera){const J=w.cameras;if(U.length>0)for(let ae=0,ue=J.length;ae<ue;ae++){const ce=J[ae];Mi(F,U,l,ce)}Oe&&_e.render(l);for(let ae=0,ue=J.length;ae<ue;ae++){const ce=J[ae];Si(f,l,ce,ce.viewport)}}else U.length>0&&Mi(F,U,l,w),Oe&&_e.render(l),Si(f,l,w);G!==null&&D===0&&(De.updateMultisampleRenderTarget(G),De.updateRenderTargetMipmap(G)),l.isScene===!0&&l.onAfterRender(E,l,w),re.resetDefaultState(),p=-1,d=null,x.pop(),x.length>0?(r=x[x.length-1],We===!0&&te.setGlobalState(E.clippingPlanes,r.state.camera)):r=null,P.pop(),P.length>0?f=P[P.length-1]:f=null};function On(l,w,O,F){if(l.visible===!1)return;if(l.layers.test(w.layers)){if(l.isGroup)O=l.renderOrder;else if(l.isLOD)l.autoUpdate===!0&&l.update(w);else if(l.isLight)r.pushLight(l),l.castShadow&&r.pushShadow(l);else if(l.isSprite){if(!l.frustumCulled||it.intersectsSprite(l)){F&&Ce.setFromMatrixPosition(l.matrixWorld).applyMatrix4($);const ae=I.update(l),ue=l.material;ue.visible&&f.push(l,ae,ue,O,Ce.z,null)}}else if((l.isMesh||l.isLine||l.isPoints)&&(!l.frustumCulled||it.intersectsObject(l))){const ae=I.update(l),ue=l.material;if(F&&(l.boundingSphere!==void 0?(l.boundingSphere===null&&l.computeBoundingSphere(),Ce.copy(l.boundingSphere.center)):(ae.boundingSphere===null&&ae.computeBoundingSphere(),Ce.copy(ae.boundingSphere.center)),Ce.applyMatrix4(l.matrixWorld).applyMatrix4($)),Array.isArray(ue)){const ce=ae.groups;for(let xe=0,be=ce.length;xe<be;xe++){const Se=ce[xe],Ne=ue[Se.materialIndex];Ne&&Ne.visible&&f.push(l,ae,Ne,O,Ce.z,Se)}}else ue.visible&&f.push(l,ae,ue,O,Ce.z,null)}}const J=l.children;for(let ae=0,ue=J.length;ae<ue;ae++)On(J[ae],w,O,F)}function Si(l,w,O,F){const U=l.opaque,J=l.transmissive,ae=l.transparent;r.setupLightsView(O),We===!0&&te.setGlobalState(E.clippingPlanes,O),F&&pe.viewport(b.copy(F)),U.length>0&&gn(U,w,O),J.length>0&&gn(J,w,O),ae.length>0&&gn(ae,w,O),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function Mi(l,w,O,F){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;r.state.transmissionRenderTarget[F.id]===void 0&&(r.state.transmissionRenderTarget[F.id]=new Jt(1,1,{generateMipmaps:!0,type:Ue.has("EXT_color_buffer_half_float")||Ue.has("EXT_color_buffer_float")?Ln:zt,minFilter:an,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:st.workingColorSpace}));const J=r.state.transmissionRenderTarget[F.id],ae=F.viewport||b;J.setSize(ae.z*E.transmissionResolutionScale,ae.w*E.transmissionResolutionScale);const ue=E.getRenderTarget(),ce=E.getActiveCubeFace(),xe=E.getActiveMipmapLevel();E.setRenderTarget(J),E.getClearColor(W),B=E.getClearAlpha(),B<1&&E.setClearColor(16777215,.5),E.clear(),Oe&&_e.render(O);const be=E.toneMapping;E.toneMapping=It;const Se=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),r.setupLightsView(F),We===!0&&te.setGlobalState(E.clippingPlanes,F),gn(l,O,F),De.updateMultisampleRenderTarget(J),De.updateRenderTargetMipmap(J),Ue.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let ze=0,rt=w.length;ze<rt;ze++){const Ke=w[ze],Xe=Ke.object,Te=Ke.geometry,tt=Ke.material,Ge=Ke.group;if(tt.side===Ct&&Xe.layers.test(F.layers)){const vt=tt.side;tt.side=At,tt.needsUpdate=!0,Ti(Xe,O,F,Te,tt,Ge),tt.side=vt,tt.needsUpdate=!0,Ne=!0}}Ne===!0&&(De.updateMultisampleRenderTarget(J),De.updateRenderTargetMipmap(J))}E.setRenderTarget(ue,ce,xe),E.setClearColor(W,B),Se!==void 0&&(F.viewport=Se),E.toneMapping=be}function gn(l,w,O){const F=w.isScene===!0?w.overrideMaterial:null;for(let U=0,J=l.length;U<J;U++){const ae=l[U],ue=ae.object,ce=ae.geometry,xe=ae.group;let be=ae.material;be.allowOverride===!0&&F!==null&&(be=F),ue.layers.test(O.layers)&&Ti(ue,w,O,ce,be,xe)}}function Ti(l,w,O,F,U,J){l.onBeforeRender(E,w,O,F,U,J),l.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,l.matrixWorld),l.normalMatrix.getNormalMatrix(l.modelViewMatrix),U.onBeforeRender(E,w,O,F,l,J),U.transparent===!0&&U.side===Ct&&U.forceSinglePass===!1?(U.side=At,U.needsUpdate=!0,E.renderBufferDirect(O,w,F,U,l,J),U.side=dn,U.needsUpdate=!0,E.renderBufferDirect(O,w,F,U,l,J),U.side=Ct):E.renderBufferDirect(O,w,F,U,l,J),l.onAfterRender(E,w,O,F,U,J)}function vn(l,w,O){w.isScene!==!0&&(w=Ee);const F=he.get(l),U=r.state.lights,J=r.state.shadowsArray,ae=U.state.version,ue=z.getParameters(l,U.state,J,w,O),ce=z.getProgramCacheKey(ue);let xe=F.programs;F.environment=l.isMeshStandardMaterial?w.environment:null,F.fog=w.fog,F.envMap=(l.isMeshStandardMaterial?at:ut).get(l.envMap||F.environment),F.envMapRotation=F.environment!==null&&l.envMap===null?w.environmentRotation:l.envMapRotation,xe===void 0&&(l.addEventListener("dispose",q),xe=new Map,F.programs=xe);let be=xe.get(ce);if(be!==void 0){if(F.currentProgram===be&&F.lightsStateVersion===ae)return Ai(l,ue),be}else ue.uniforms=z.getUniforms(l),l.onBeforeCompile(ue,E),be=z.acquireProgram(ue,ce),xe.set(ce,be),F.uniforms=ue.uniforms;const Se=F.uniforms;return(!l.isShaderMaterial&&!l.isRawShaderMaterial||l.clipping===!0)&&(Se.clippingPlanes=te.uniform),Ai(l,ue),F.needsLights=fa(l),F.lightsStateVersion=ae,F.needsLights&&(Se.ambientLightColor.value=U.state.ambient,Se.lightProbe.value=U.state.probe,Se.directionalLights.value=U.state.directional,Se.directionalLightShadows.value=U.state.directionalShadow,Se.spotLights.value=U.state.spot,Se.spotLightShadows.value=U.state.spotShadow,Se.rectAreaLights.value=U.state.rectArea,Se.ltc_1.value=U.state.rectAreaLTC1,Se.ltc_2.value=U.state.rectAreaLTC2,Se.pointLights.value=U.state.point,Se.pointLightShadows.value=U.state.pointShadow,Se.hemisphereLights.value=U.state.hemi,Se.directionalShadowMap.value=U.state.directionalShadowMap,Se.directionalShadowMatrix.value=U.state.directionalShadowMatrix,Se.spotShadowMap.value=U.state.spotShadowMap,Se.spotLightMatrix.value=U.state.spotLightMatrix,Se.spotLightMap.value=U.state.spotLightMap,Se.pointShadowMap.value=U.state.pointShadowMap,Se.pointShadowMatrix.value=U.state.pointShadowMatrix),F.currentProgram=be,F.uniformsList=null,be}function xi(l){if(l.uniformsList===null){const w=l.currentProgram.getUniforms();l.uniformsList=Rn.seqWithValue(w.seq,l.uniforms)}return l.uniformsList}function Ai(l,w){const O=he.get(l);O.outputColorSpace=w.outputColorSpace,O.batching=w.batching,O.batchingColor=w.batchingColor,O.instancing=w.instancing,O.instancingColor=w.instancingColor,O.instancingMorph=w.instancingMorph,O.skinning=w.skinning,O.morphTargets=w.morphTargets,O.morphNormals=w.morphNormals,O.morphColors=w.morphColors,O.morphTargetsCount=w.morphTargetsCount,O.numClippingPlanes=w.numClippingPlanes,O.numIntersection=w.numClipIntersection,O.vertexAlphas=w.vertexAlphas,O.vertexTangents=w.vertexTangents,O.toneMapping=w.toneMapping}function ca(l,w,O,F,U){w.isScene!==!0&&(w=Ee),De.resetTextureUnits();const J=w.fog,ae=F.isMeshStandardMaterial?w.environment:null,ue=G===null?E.outputColorSpace:G.isXRRenderTarget===!0?G.texture.colorSpace:Dn,ce=(F.isMeshStandardMaterial?at:ut).get(F.envMap||ae),xe=F.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,be=!!O.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),Se=!!O.morphAttributes.position,Ne=!!O.morphAttributes.normal,ze=!!O.morphAttributes.color;let rt=It;F.toneMapped&&(G===null||G.isXRRenderTarget===!0)&&(rt=E.toneMapping);const Ke=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Xe=Ke!==void 0?Ke.length:0,Te=he.get(F),tt=r.state.lights;if(We===!0&&(Y===!0||l!==d)){const ht=l===d&&F.id===p;te.setState(F,l,ht)}let Ge=!1;F.version===Te.__version?(Te.needsLights&&Te.lightsStateVersion!==tt.state.version||Te.outputColorSpace!==ue||U.isBatchedMesh&&Te.batching===!1||!U.isBatchedMesh&&Te.batching===!0||U.isBatchedMesh&&Te.batchingColor===!0&&U.colorTexture===null||U.isBatchedMesh&&Te.batchingColor===!1&&U.colorTexture!==null||U.isInstancedMesh&&Te.instancing===!1||!U.isInstancedMesh&&Te.instancing===!0||U.isSkinnedMesh&&Te.skinning===!1||!U.isSkinnedMesh&&Te.skinning===!0||U.isInstancedMesh&&Te.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&Te.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&Te.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&Te.instancingMorph===!1&&U.morphTexture!==null||Te.envMap!==ce||F.fog===!0&&Te.fog!==J||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==te.numPlanes||Te.numIntersection!==te.numIntersection)||Te.vertexAlphas!==xe||Te.vertexTangents!==be||Te.morphTargets!==Se||Te.morphNormals!==Ne||Te.morphColors!==ze||Te.toneMapping!==rt||Te.morphTargetsCount!==Xe)&&(Ge=!0):(Ge=!0,Te.__version=F.version);let vt=Te.currentProgram;Ge===!0&&(vt=vn(F,w,U));let Xt=!1,Et=!1,nn=!1;const nt=vt.getUniforms(),Mt=Te.uniforms;if(pe.useProgram(vt.program)&&(Xt=!0,Et=!0,nn=!0),F.id!==p&&(p=F.id,Et=!0),Xt||d!==l){pe.buffers.depth.getReversed()&&l.reversedDepth!==!0&&(l._reversedDepth=!0,l.updateProjectionMatrix()),nt.setValue(S,"projectionMatrix",l.projectionMatrix),nt.setValue(S,"viewMatrix",l.matrixWorldInverse);const mt=nt.map.cameraPosition;mt!==void 0&&mt.setValue(S,fe.setFromMatrixPosition(l.matrixWorld)),Re.logarithmicDepthBuffer&&nt.setValue(S,"logDepthBufFC",2/(Math.log(l.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&nt.setValue(S,"isOrthographic",l.isOrthographicCamera===!0),d!==l&&(d=l,Et=!0,nn=!0)}if(U.isSkinnedMesh){nt.setOptional(S,U,"bindMatrix"),nt.setOptional(S,U,"bindMatrixInverse");const ht=U.skeleton;ht&&(ht.boneTexture===null&&ht.computeBoneTexture(),nt.setValue(S,"boneTexture",ht.boneTexture,De))}U.isBatchedMesh&&(nt.setOptional(S,U,"batchingTexture"),nt.setValue(S,"batchingTexture",U._matricesTexture,De),nt.setOptional(S,U,"batchingIdTexture"),nt.setValue(S,"batchingIdTexture",U._indirectTexture,De),nt.setOptional(S,U,"batchingColorTexture"),U._colorsTexture!==null&&nt.setValue(S,"batchingColorTexture",U._colorsTexture,De));const Tt=O.morphAttributes;if((Tt.position!==void 0||Tt.normal!==void 0||Tt.color!==void 0)&&j.update(U,O,vt),(Et||Te.receiveShadow!==U.receiveShadow)&&(Te.receiveShadow=U.receiveShadow,nt.setValue(S,"receiveShadow",U.receiveShadow)),F.isMeshGouraudMaterial&&F.envMap!==null&&(Mt.envMap.value=ce,Mt.flipEnvMap.value=ce.isCubeTexture&&ce.isRenderTargetTexture===!1?-1:1),F.isMeshStandardMaterial&&F.envMap===null&&w.environment!==null&&(Mt.envMapIntensity.value=w.environmentIntensity),Et&&(nt.setValue(S,"toneMappingExposure",E.toneMappingExposure),Te.needsLights&&la(Mt,nn),J&&F.fog===!0&&K.refreshFogUniforms(Mt,J),K.refreshMaterialUniforms(Mt,F,V,Z,r.state.transmissionRenderTarget[l.id]),Rn.upload(S,xi(Te),Mt,De)),F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(Rn.upload(S,xi(Te),Mt,De),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&nt.setValue(S,"center",U.center),nt.setValue(S,"modelViewMatrix",U.modelViewMatrix),nt.setValue(S,"normalMatrix",U.normalMatrix),nt.setValue(S,"modelMatrix",U.matrixWorld),F.isShaderMaterial||F.isRawShaderMaterial){const ht=F.uniformsGroups;for(let mt=0,Fn=ht.length;mt<Fn;mt++){const Ot=ht[mt];Le.update(Ot,vt),Le.bind(Ot,vt)}}return vt}function la(l,w){l.ambientLightColor.needsUpdate=w,l.lightProbe.needsUpdate=w,l.directionalLights.needsUpdate=w,l.directionalLightShadows.needsUpdate=w,l.pointLights.needsUpdate=w,l.pointLightShadows.needsUpdate=w,l.spotLights.needsUpdate=w,l.spotLightShadows.needsUpdate=w,l.rectAreaLights.needsUpdate=w,l.hemisphereLights.needsUpdate=w}function fa(l){return l.isMeshLambertMaterial||l.isMeshToonMaterial||l.isMeshPhongMaterial||l.isMeshStandardMaterial||l.isShadowMaterial||l.isShaderMaterial&&l.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return G},this.setRenderTargetTextures=function(l,w,O){const F=he.get(l);F.__autoAllocateDepthBuffer=l.resolveDepthBuffer===!1,F.__autoAllocateDepthBuffer===!1&&(F.__useRenderToTexture=!1),he.get(l.texture).__webglTexture=w,he.get(l.depthTexture).__webglTexture=F.__autoAllocateDepthBuffer?void 0:O,F.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(l,w){const O=he.get(l);O.__webglFramebuffer=w,O.__useDefaultFramebuffer=w===void 0};const ua=S.createFramebuffer();this.setRenderTarget=function(l,w=0,O=0){G=l,R=w,D=O;let F=!0,U=null,J=!1,ae=!1;if(l){const ce=he.get(l);if(ce.__useDefaultFramebuffer!==void 0)pe.bindFramebuffer(S.FRAMEBUFFER,null),F=!1;else if(ce.__webglFramebuffer===void 0)De.setupRenderTarget(l);else if(ce.__hasExternalTextures)De.rebindTextures(l,he.get(l.texture).__webglTexture,he.get(l.depthTexture).__webglTexture);else if(l.depthBuffer){const Se=l.depthTexture;if(ce.__boundDepthTexture!==Se){if(Se!==null&&he.has(Se)&&(l.width!==Se.image.width||l.height!==Se.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(l)}}const xe=l.texture;(xe.isData3DTexture||xe.isDataArrayTexture||xe.isCompressedArrayTexture)&&(ae=!0);const be=he.get(l).__webglFramebuffer;l.isWebGLCubeRenderTarget?(Array.isArray(be[w])?U=be[w][O]:U=be[w],J=!0):l.samples>0&&De.useMultisampledRTT(l)===!1?U=he.get(l).__webglMultisampledFramebuffer:Array.isArray(be)?U=be[O]:U=be,b.copy(l.viewport),y.copy(l.scissor),X=l.scissorTest}else b.copy(we).multiplyScalar(V).floor(),y.copy(Be).multiplyScalar(V).floor(),X=et;if(O!==0&&(U=ua),pe.bindFramebuffer(S.FRAMEBUFFER,U)&&F&&pe.drawBuffers(l,U),pe.viewport(b),pe.scissor(y),pe.setScissorTest(X),J){const ce=he.get(l.texture);S.framebufferTexture2D(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_CUBE_MAP_POSITIVE_X+w,ce.__webglTexture,O)}else if(ae){const ce=w;for(let xe=0;xe<l.textures.length;xe++){const be=he.get(l.textures[xe]);S.framebufferTextureLayer(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0+xe,be.__webglTexture,O,ce)}}else if(l!==null&&O!==0){const ce=he.get(l.texture);S.framebufferTexture2D(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_2D,ce.__webglTexture,O)}p=-1},this.readRenderTargetPixels=function(l,w,O,F,U,J,ae,ue=0){if(!(l&&l.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ce=he.get(l).__webglFramebuffer;if(l.isWebGLCubeRenderTarget&&ae!==void 0&&(ce=ce[ae]),ce){pe.bindFramebuffer(S.FRAMEBUFFER,ce);try{const xe=l.textures[ue],be=xe.format,Se=xe.type;if(!Re.textureFormatReadable(be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Re.textureTypeReadable(Se)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}w>=0&&w<=l.width-F&&O>=0&&O<=l.height-U&&(l.textures.length>1&&S.readBuffer(S.COLOR_ATTACHMENT0+ue),S.readPixels(w,O,F,U,ge.convert(be),ge.convert(Se),J))}finally{const xe=G!==null?he.get(G).__webglFramebuffer:null;pe.bindFramebuffer(S.FRAMEBUFFER,xe)}}},this.readRenderTargetPixelsAsync=async function(l,w,O,F,U,J,ae,ue=0){if(!(l&&l.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ce=he.get(l).__webglFramebuffer;if(l.isWebGLCubeRenderTarget&&ae!==void 0&&(ce=ce[ae]),ce)if(w>=0&&w<=l.width-F&&O>=0&&O<=l.height-U){pe.bindFramebuffer(S.FRAMEBUFFER,ce);const xe=l.textures[ue],be=xe.format,Se=xe.type;if(!Re.textureFormatReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Re.textureTypeReadable(Se))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ne=S.createBuffer();S.bindBuffer(S.PIXEL_PACK_BUFFER,Ne),S.bufferData(S.PIXEL_PACK_BUFFER,J.byteLength,S.STREAM_READ),l.textures.length>1&&S.readBuffer(S.COLOR_ATTACHMENT0+ue),S.readPixels(w,O,F,U,ge.convert(be),ge.convert(Se),0);const ze=G!==null?he.get(G).__webglFramebuffer:null;pe.bindFramebuffer(S.FRAMEBUFFER,ze);const rt=S.fenceSync(S.SYNC_GPU_COMMANDS_COMPLETE,0);return S.flush(),await _a(S,rt,4),S.bindBuffer(S.PIXEL_PACK_BUFFER,Ne),S.getBufferSubData(S.PIXEL_PACK_BUFFER,0,J),S.deleteBuffer(Ne),S.deleteSync(rt),J}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(l,w=null,O=0){const F=Math.pow(2,-O),U=Math.floor(l.image.width*F),J=Math.floor(l.image.height*F),ae=w!==null?w.x:0,ue=w!==null?w.y:0;De.setTexture2D(l,0),S.copyTexSubImage2D(S.TEXTURE_2D,O,0,0,ae,ue,U,J),pe.unbindTexture()};const da=S.createFramebuffer(),pa=S.createFramebuffer();this.copyTextureToTexture=function(l,w,O=null,F=null,U=0,J=null){J===null&&(U!==0?(Qn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),J=U,U=0):J=0);let ae,ue,ce,xe,be,Se,Ne,ze,rt;const Ke=l.isCompressedTexture?l.mipmaps[J]:l.image;if(O!==null)ae=O.max.x-O.min.x,ue=O.max.y-O.min.y,ce=O.isBox3?O.max.z-O.min.z:1,xe=O.min.x,be=O.min.y,Se=O.isBox3?O.min.z:0;else{const Tt=Math.pow(2,-U);ae=Math.floor(Ke.width*Tt),ue=Math.floor(Ke.height*Tt),l.isDataArrayTexture?ce=Ke.depth:l.isData3DTexture?ce=Math.floor(Ke.depth*Tt):ce=1,xe=0,be=0,Se=0}F!==null?(Ne=F.x,ze=F.y,rt=F.z):(Ne=0,ze=0,rt=0);const Xe=ge.convert(w.format),Te=ge.convert(w.type);let tt;w.isData3DTexture?(De.setTexture3D(w,0),tt=S.TEXTURE_3D):w.isDataArrayTexture||w.isCompressedArrayTexture?(De.setTexture2DArray(w,0),tt=S.TEXTURE_2D_ARRAY):(De.setTexture2D(w,0),tt=S.TEXTURE_2D),S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,w.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,w.unpackAlignment);const Ge=S.getParameter(S.UNPACK_ROW_LENGTH),vt=S.getParameter(S.UNPACK_IMAGE_HEIGHT),Xt=S.getParameter(S.UNPACK_SKIP_PIXELS),Et=S.getParameter(S.UNPACK_SKIP_ROWS),nn=S.getParameter(S.UNPACK_SKIP_IMAGES);S.pixelStorei(S.UNPACK_ROW_LENGTH,Ke.width),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,Ke.height),S.pixelStorei(S.UNPACK_SKIP_PIXELS,xe),S.pixelStorei(S.UNPACK_SKIP_ROWS,be),S.pixelStorei(S.UNPACK_SKIP_IMAGES,Se);const nt=l.isDataArrayTexture||l.isData3DTexture,Mt=w.isDataArrayTexture||w.isData3DTexture;if(l.isDepthTexture){const Tt=he.get(l),ht=he.get(w),mt=he.get(Tt.__renderTarget),Fn=he.get(ht.__renderTarget);pe.bindFramebuffer(S.READ_FRAMEBUFFER,mt.__webglFramebuffer),pe.bindFramebuffer(S.DRAW_FRAMEBUFFER,Fn.__webglFramebuffer);for(let Ot=0;Ot<ce;Ot++)nt&&(S.framebufferTextureLayer(S.READ_FRAMEBUFFER,S.COLOR_ATTACHMENT0,he.get(l).__webglTexture,U,Se+Ot),S.framebufferTextureLayer(S.DRAW_FRAMEBUFFER,S.COLOR_ATTACHMENT0,he.get(w).__webglTexture,J,rt+Ot)),S.blitFramebuffer(xe,be,ae,ue,Ne,ze,ae,ue,S.DEPTH_BUFFER_BIT,S.NEAREST);pe.bindFramebuffer(S.READ_FRAMEBUFFER,null),pe.bindFramebuffer(S.DRAW_FRAMEBUFFER,null)}else if(U!==0||l.isRenderTargetTexture||he.has(l)){const Tt=he.get(l),ht=he.get(w);pe.bindFramebuffer(S.READ_FRAMEBUFFER,da),pe.bindFramebuffer(S.DRAW_FRAMEBUFFER,pa);for(let mt=0;mt<ce;mt++)nt?S.framebufferTextureLayer(S.READ_FRAMEBUFFER,S.COLOR_ATTACHMENT0,Tt.__webglTexture,U,Se+mt):S.framebufferTexture2D(S.READ_FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_2D,Tt.__webglTexture,U),Mt?S.framebufferTextureLayer(S.DRAW_FRAMEBUFFER,S.COLOR_ATTACHMENT0,ht.__webglTexture,J,rt+mt):S.framebufferTexture2D(S.DRAW_FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_2D,ht.__webglTexture,J),U!==0?S.blitFramebuffer(xe,be,ae,ue,Ne,ze,ae,ue,S.COLOR_BUFFER_BIT,S.NEAREST):Mt?S.copyTexSubImage3D(tt,J,Ne,ze,rt+mt,xe,be,ae,ue):S.copyTexSubImage2D(tt,J,Ne,ze,xe,be,ae,ue);pe.bindFramebuffer(S.READ_FRAMEBUFFER,null),pe.bindFramebuffer(S.DRAW_FRAMEBUFFER,null)}else Mt?l.isDataTexture||l.isData3DTexture?S.texSubImage3D(tt,J,Ne,ze,rt,ae,ue,ce,Xe,Te,Ke.data):w.isCompressedArrayTexture?S.compressedTexSubImage3D(tt,J,Ne,ze,rt,ae,ue,ce,Xe,Ke.data):S.texSubImage3D(tt,J,Ne,ze,rt,ae,ue,ce,Xe,Te,Ke):l.isDataTexture?S.texSubImage2D(S.TEXTURE_2D,J,Ne,ze,ae,ue,Xe,Te,Ke.data):l.isCompressedTexture?S.compressedTexSubImage2D(S.TEXTURE_2D,J,Ne,ze,Ke.width,Ke.height,Xe,Ke.data):S.texSubImage2D(S.TEXTURE_2D,J,Ne,ze,ae,ue,Xe,Te,Ke);S.pixelStorei(S.UNPACK_ROW_LENGTH,Ge),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,vt),S.pixelStorei(S.UNPACK_SKIP_PIXELS,Xt),S.pixelStorei(S.UNPACK_SKIP_ROWS,Et),S.pixelStorei(S.UNPACK_SKIP_IMAGES,nn),J===0&&w.generateMipmaps&&S.generateMipmap(tt),pe.unbindTexture()},this.initRenderTarget=function(l){he.get(l).__webglFramebuffer===void 0&&De.setupRenderTarget(l)},this.initTexture=function(l){l.isCubeTexture?De.setTextureCube(l,0):l.isData3DTexture?De.setTexture3D(l,0):l.isDataArrayTexture||l.isCompressedArrayTexture?De.setTexture2DArray(l,0):De.setTexture2D(l,0),pe.unbindTexture()},this.resetState=function(){R=0,D=0,G=null,pe.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=st._getDrawingBufferColorSpace(n),t.unpackColorSpace=st._getUnpackColorSpace()}}function Lu(e,n=!1){const t=e[0].index!==null,i=new Set(Object.keys(e[0].attributes)),o=new Set(Object.keys(e[0].morphAttributes)),a={},u={},c=e[0].morphTargetsRelative,T=new mi;let M=0;for(let v=0;v<e.length;++v){const m=e[v];let _=0;if(t!==(m.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in m.attributes){if(!i.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(m.attributes[g]),_++}if(_!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+". Make sure all geometries have the same number of attributes."),null;if(c!==m.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in m.morphAttributes){if(!o.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+".  .morphAttributes must be consistent throughout all geometries."),null;u[g]===void 0&&(u[g]=[]),u[g].push(m.morphAttributes[g])}if(n){let g;if(t)g=m.index.count;else if(m.attributes.position!==void 0)g=m.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+v+". The geometry must have either an index or a position attribute"),null;T.addGroup(M,g,v),M+=g}}if(t){let v=0;const m=[];for(let _=0;_<e.length;++_){const g=e[_].index;for(let L=0;L<g.count;++L)m.push(g.getX(L)+v);v+=e[_].attributes.position.count}T.setIndex(m)}for(const v in a){const m=Ir(a[v]);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+v+" attribute."),null;T.setAttribute(v,m)}for(const v in u){const m=u[v][0].length;if(m===0)break;T.morphAttributes=T.morphAttributes||{},T.morphAttributes[v]=[];for(let _=0;_<m;++_){const g=[];for(let C=0;C<u[v].length;++C)g.push(u[v][C][_]);const L=Ir(g);if(!L)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+v+" morphAttribute."),null;T.morphAttributes[v].push(L)}}return T}function Ir(e){let n,t,i,o=-1,a=0;for(let M=0;M<e.length;++M){const v=e[M];if(n===void 0&&(n=v.array.constructor),n!==v.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=v.itemSize),t!==v.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=v.normalized),i!==v.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(o===-1&&(o=v.gpuType),o!==v.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=v.count*t}const u=new n(a),c=new sn(u,t,i);let T=0;for(let M=0;M<e.length;++M){const v=e[M];if(v.isInterleavedBufferAttribute){const m=T/t;for(let _=0,g=v.count;_<g;_++)for(let L=0;L<t;L++){const C=v.getComponent(_,L);c.setComponent(_+m,L,C)}}else u.set(v.array,T);T+=v.count*t}return o!==void 0&&(c.gpuType=o),c}const Je=Math.PI,je=(e,n=0,t=0,i=0)=>(e.rotation.set(n,t,i),e),ln=(e,n,t=0,i=0,o=0)=>(e.add(n),n.position.set(t,i,o),n),ke=(e,...n)=>ln(e,new Oo,...n);function xt(e,n=.14,t=.28){return new Go({color:e,metalness:n,roughness:t})}function Zn(e){return new en({color:e})}function ct(e,n,t,...i){const o=ln(e,new wt(n,t),...i);return o.castShadow=!0,o.receiveShadow=!0,o}function fi(e,n,t){t=Math.min(e/2,n/2,t);const i=e/2,o=n/2,a=new wn;return a.moveTo(-i+t,-o),a.lineTo(i-t,-o),a.absarc(i-t,-o+t,t,-Je/2,0),a.lineTo(i,o-t),a.absarc(i-t,o-t,t,0,Je/2),a.lineTo(-i+t,o),a.absarc(-i+t,o-t,t,Je/2,Je),a.lineTo(-i,-o+t),a.absarc(-i+t,-o+t,t,Je,Je*1.5),a.closePath(),a}function fn(e,n,t,i,o,...a){const u=new Vo(n,{bevelEnabled:i>0,bevelThickness:i,bevelSize:i,bevelSegments:4,depth:t-2*i,curveSegments:9});return u.translate(0,0,-t/2+i),ct(e,u,o,...a)}function ye(e,n,t,i,o,a,u,c,T,M=.035){const v=Math.min(i*.47,M,o*.75);return fn(e,fi(n-2*v,t-2*v,o-v),i,v,a,u,c,T)}function ot(e,n,t,i,o,a,u,c,T,M){return je(ye(e,n,t,i,o,a,u,c,T,M),-Je/2)}function Nn(e,n,t,i,o,a,u,c=.04){c=Math.min(n/2,t*.48,c);const T=[];for(let g=0;g<=5;g++){let L=Je*.5*(g/5-1);T.push(new dt(n-c+Math.cos(L)*c,c-t/2+Math.sin(L)*c))}for(let g=0;g<=5;g++){let L=Je*.5*g/5;T.push(new dt(n-c+Math.cos(L)*c,t/2-c+Math.sin(L)*c))}const M=new jr(T,64),v=ct(e,M,i,o,a,u),m=ct(v,new si(n-c,64),i,0,t/2,0);m.rotation.x=-Je/2,m.castShadow=!1;const _=ct(v,new si(n-c,64),i,0,-t/2,0);return _.rotation.x=Je/2,_.castShadow=!1,v}function St(e,n,t,i,o,a,u){return je(Nn(e,n,t,i,o,a,u,.024),Je/2)}function ui(e,n,t,...i){return ct(e,new Ho(n,32,18),t,...i)}function Du(e,n,t,i,o){const a=new Fe(...n),u=new Fe(...t),c=ct(e,new ko(i,i,a.distanceTo(u),18),o,...a.clone().lerp(u,.5).toArray());return c.quaternion.setFromUnitVectors(new Fe(0,1,0),u.sub(a).normalize()),c}function oa(e,n,t,i,o,...a){const u=new wn(n.map(([c,T])=>new dt(c,T)));return u.closePath(),fn(e,u,i,o,t,...a)}function Pt(e,n,t,i=.52){return new gi({color:e,metalness:n,roughness:t,clearcoat:i,clearcoatRoughness:.18})}function Iu(){const e=Pt("#d4e8ff",.42,.21,.62),n=Pt("#f6f9ff",.08,.33,.29),t=xt("#a0aec2",.89,.28),i=xt("#dfecff",.96,.136),o=Pt("#061735",.39,.2),a=Pt("#0746ea",.36,.225,.66),u=xt("#3287ff",.23,.19),c=xt("#08208a",.52,.17),T=Pt("#e6163d",.24,.24,.65),M=Zn("#73faff"),v=Zn("#207aff"),m=Zn("#ffffff");return{ice:e,white:n,silver:t,chrome:i,navy:o,blue:a,sky:u,cobalt:c,red:T,aqua:M,glow:v,snow:m}}function yu(e){const n=document.createElement("canvas");n.width=512,n.height=512;const t=n.getContext("2d"),i=t.createLinearGradient(0,0,400,520);e.forEach((u,c)=>i.addColorStop(c/(e.length-1),u)),t.fillStyle=i,t.fillRect(0,0,512,512);const o=t.createLinearGradient(30,40,434,271);for(const[u,c]of[[0,.19],[.216,.04],[.223,.13],[.34,.07],[.345,0],[.67,0],[.82,.054],[1,0]])o.addColorStop(u,"rgba(255,255,255,"+c+")");t.fillStyle=o,t.fillRect(0,0,512,512);const a=new ea(n);return a.colorSpace=pi,new gi({map:a,roughness:.38,metalness:.05,clearcoat:.32,clearcoatRoughness:.16,emissiveMap:a,emissive:16777215,emissiveIntensity:.11})}function sa(e,n,t){const i=e.geometry,o=i.getAttribute("position"),a=i.getAttribute("uv");for(let u=0;u<o.count;u++)a.setXY(u,.5+o.getX(u)/n,.5+o.getY(u)/t);return e}function yr(e,n,t,i,o,a,u,c="#082046"){const T=document.createElement("canvas");T.width=128,T.height=128;const M=T.getContext("2d"),v=M.createRadialGradient(64,64,0,64,64,63);v.addColorStop(0,"white"),v.addColorStop(.36,"#ffffffa0"),v.addColorStop(.72,"#ffffff30"),v.addColorStop(1,"#ffffff00"),M.fillStyle=v,M.fillRect(0,0,128,128);const m=new en({map:new ea(T),color:c,transparent:!0,opacity:u,depthWrite:!1}),_=ct(e,new _n(o,a),m,n,t,i);return _.rotation.x=-Je/2,_.receiveShadow=_.castShadow=!1,_}function Nu(e,n){const{ice:t,white:i,chrome:o,blue:a,silver:u,cobalt:c,aqua:T,glow:M,navy:v}=n,m=ke(e,0,0,0);m.rotation.y=-.785,yr(e,0,-1.35,0,9,7.2,.29),yr(e,0,-1.34,0,6.8,5.4,.29),ot(m,4.4,4.4,.29,.6,u,0,-.94,0,.11),ot(m,4.57,4.57,.12,.63,t,0,-.82,0,.04),ot(m,4.34,4.34,.16,.53,c,0,-.684,0,.04),ot(m,4.5,4.5,.065,.58,T,0,-.605,0,.025),ot(m,4.62,4.62,.32,.61,a,0,-.43,0,.1),ot(m,4.63,4.63,.036,.62,M,0,-.382,0,.014),ot(m,4.49,4.49,.09,.57,T,0,-.246,0,.04),ot(m,4.65,4.65,.25,.635,o,0,-.087,0,.1),ot(m,4.68,4.68,.23,.65,t,0,.009,0,.096),ot(m,4.49,4.49,.062,.585,i,0,.106,0,.023);for(let _=0;_<5;_++)ye(m,.09,.043,.01,.02,_<2?T:v,-1.44+.136*_,-.493,2.314,.003);for(let _=0;_<14;_++)je(ye(m,.045,.108,.018,.021,c,2.313,-.466,1.54-_*.091,.005),0,Je/2)}function Un(e,n,t,i,o,a,u,c,T){const M=sa(ye(e,n,t,i,o,a,u,c,T,.0025),n,t);return M.castShadow=M.receiveShadow=!1,M}function Nr(e,n,t,i,o,a,u){return ct(e,new yt(o,a,.012),u,n,t,i)}function Zt(e,n,t,i,o,a,u,c,T){return ye(e,n,t,i,o,a,u,c,T,Math.min(.025,i*.42))}function Ou(e,n){const{chrome:t,silver:i,navy:o,ice:a,aqua:u,cobalt:c}=n,T=xt("#b8c8df",.82,.215),M=Pt("#050917",.32,.22,.27),v=xt("#10203a",.52,.39),m=je(ke(e,-.492,0,-.151),0,-.315,0);m.scale.x=.919;const _=ke(m,0,.238,.335);ot(_,4.85,2.93,.172,.207,T,0,0,0,.065),ot(_,4.835,2.918,.031,.197,t,0,.073,0,.014),ot(_,4.797,2.888,.025,.18,T,0,.093,0,.01),ot(_,4.02,1.559,.017,.067,M,0,.11,-.392,.007);const g=ke(_,0,.126,-.396);for(let r=0;r<6;r++){const P=r===5?9:14,x=Array(P).fill(1);r===5&&(x[4]=5.6),(r===3||r===4)&&(x[0]=1.44,x[P-1]=1.54),r===2&&(x[0]=1.25,x[P-1]=1.38);const E=3.96/x.reduce((R,D)=>R+D,0);let N=-1.98;for(let R=0;R<P;R++){const D=x[R]*E,G=N+.5*D,p=(r-2.5)*.25;ct(g,new yt(D-.029,.052,r===0?.14:.212),v,G,.015,p),r>0&&r<5&&ct(g,new yt(.043,.004,.022),a,G,.043,p-.017),N+=D}}ot(_,1.78,.928,.011,.08,v,0,.11,.907,.005),ot(_,1.74,.883,.013,.071,T,0,.115,.907,.005);for(const r of[-1,1])for(let P=0;P<5;P++)ct(_,new yt(.013,.006,1.33),v,r*(2.095+P*.039),.108,-.423);ye(_,.914,.05,.044,.022,i,0,.041,1.453,.016),je(Nn(m,.104,4.188,M,0,.32,-1.018),0,0,Je/2);const L=je(ke(m,0,.349,-1.03),-.225,0,0);ye(L,4.85,3.326,.139,.184,T,0,1.663,-.052,.057),Zt(L,4.843,3.31,.049,.176,t,0,1.667,.011),Zt(L,4.797,3.29,.041,.167,M,0,1.667,.033),Un(L,4.598,2.897,.013,.074,Fo(),0,1.744,.057),ye(L,.509,.079,.019,.034,M,0,3.166,.068,.007),St(L,.025,.018,c,0,3.17,.083),St(L,.012,.011,a,.006,3.175,.093);const C=ke(e),f=je(ke(C,2.222,1.011,.652),0,-.31,0);f.scale.set(.823,.795,.774),ye(f,1.358,2.192,1.53,.184,i,0,0,0,.098),ye(f,1.354,2.168,1.34,.17,T,0,.008,-.069,.075),ye(f,1.325,2.12,.145,.145,t,0,0,.722,.046),ye(f,1.258,2.05,.082,.121,M,0,0,.771,.036),St(f,.103,.031,t,.371,.802,.833),St(f,.073,.035,o,.371,.802,.846),St(f,.035,.024,u,.371,.802,.866);for(let r=0;r<3;r++){let P=.426-r*.312;ye(f,1.1,.274,.077,.055,v,0,P,.841,.024),ye(f,.54,.066,.021,.031,M,-.091,P,.882,.008),ye(f,.112,.04,.027,.019,r===1?n.aqua:n.glow,.381,P,.887,.01),St(f,.033,.021,i,-.45,P,.886)}for(let r=0;r<9;r++)Nr(f,0,-.87+r*.053,.826,1.017,.015,i);for(let r=0;r<4;r++)Nr(f,-.429+r*.105,.8,.822,.079,.064,r===3?u:n.glow);return C}function Fu(e,n){const{white:t,silver:i,chrome:o,navy:a,cobalt:u,ice:c,sky:T,aqua:M}=n,v=xt("#bfcee1",.85,.222),m=Pt("#050917",.32,.23,.27),_=je(ke(e,-.401,0,-.572),0,.295,0);ot(_,2.187,1.43,.106,.147,o,0,.2,.167,.042),ot(_,2.154,1.4,.035,.137,v,0,.252,.167,.016),je(ye(_,.739,1.51,.19,.063,v,0,.918,-.165,.059),.077,0,0),ye(_,.457,.273,.058,.128,i,0,.55,-.048,.02);const g=je(ke(_,0,2.399,0),-.153,0,0);ye(g,4.977,3.187,.21,.198,v,0,0,-.097,.084),Zt(g,4.979,3.174,.047,.186,o,0,0,.001),Zt(g,4.932,3.144,.038,.161,m,0,.003,.026),Un(g,4.721,2.821,.016,.072,lr(!1),0,.054,.053),St(g,.024,.012,c,2.201,-1.447,.049),St(g,.025,.018,u,0,1.514,.058);const L=ke(e),C=je(ke(L,1.862,1.638,.696),-.197,-.088,-.052);ye(C,1.514,3.029,.244,.242,v,0,0,0,.077),Zt(C,1.51,3.024,.044,.234,o,0,0,.101),Zt(C,1.463,2.995,.066,.228,m,0,0,.131),Un(C,1.368,2.871,.016,.187,lr(!0),0,0,.168),ye(C,.418,.108,.019,.051,m,0,1.318,.186,.007),St(C,.029,.013,u,.137,1.319,.198),St(C,.013,.011,T,.134,1.324,.205);for(const r of[.68,.285])ye(C,.046,.29,.089,.019,o,-.76,r,0,.011);ye(C,.045,.533,.097,.022,o,.759,.322,0,.016),ye(C,.485,.037,.012,.016,a,0,-1.357,.18,.005);const f=je(ke(_,-.46,.196,1.409),0,.04,0);ot(f,2.746,.835,.089,.082,o,0,0,0,.033),ot(f,2.676,.773,.02,.059,i,0,.047,0,.008);for(let r=0;r<5;r++)for(let P=0;P<14;P++){if(r===4&&P>=5&&P<10)continue;const x=r===4&&P===4;ct(f,new yt(x?1.099:.166,.049,.121),t,(P-6.5+(x?2.5:0))*.185,.081,(r-2)*.147)}return L.attach(f),L}function di(e){e.updateWorldMatrix(!0,!0);const n=e.matrixWorld.clone().invert(),t=new Map;e.traverse(i=>{if(!i.isMesh||i.material.transparent)return;const o=t.get(i.material)||[];o.push(i),t.set(i.material,o)});for(const[i,o]of t){if(o.length<2)continue;const a=o.map(c=>{const T=n.clone().multiply(c.matrixWorld);return(c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone()).applyMatrix4(T)}),u=Lu(a);if(a.forEach(c=>c.dispose()),!!u){for(const c of o)c.geometry.dispose(),c.removeFromParent();ct(e,u,i,0,0,0)}}}function Bu(e,n,t){const i=ke(e,0,.78,0),o=ke(i);o.scale.set(.625,.83,.625),Nu(o,n),di(o);const a=new Qr(t);a.colorSpace=pi,a.needsUpdate=!0,a.anisotropy=4;const u=new en({map:a,transparent:!0,depthWrite:!1}),c=ct(i,new _n(2.24,1.68),u,0,.122,0);return c.rotation.x=-Je/2,c.castShadow=!1,i}function Wu(e,n){const t=new Uu({canvas:e,alpha:!0,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1}),i=new sr,o=Iu();t.shadowMap.enabled=!0,t.transmissionResolutionScale=.76,t.shadowMap.type=_i;const a=new sr;a.background=new qe("#94a5c3");for(let[x,E,N,R,D,G]of[[-3,5,3,7,3,5],[2,2,-4,3,7,4],[5,1,1,2,6,4],[0,-4,2,9,1,.15],[-4,.5,4,3,3,.065],[-4,2,3,.45,7,5],[-2,0,5,4,.39,2.25],[4,-.8,1,2,.3,3.5],[-4,0,-2,3,6,5],[1,1,5,4,1.5,3]]){const p=new wt(new _n(R,D),new en({color:new qe(G,G,G*1.05),side:Ct}));a.add(p),p.position.set(x,E,N),p.lookAt(0,0,0)}const u=new ci(t),c=u.fromScene(a,.015,.1,20,{size:128});i.environment=c.texture,i.environmentIntensity=.36,a.children.forEach(x=>{x.geometry.dispose(),x.material.dispose()}),u.dispose();const T=new Fr(-4.6,4.6,3.85,-3.85,.1,60);T.position.set(0,11.25,20),T.lookAt(0,1.25,0);const M=ln(i,new cr("#fff8f2",1.85),-7,14,9);M.castShadow=!0,M.shadow.mapSize.set(1536,1536),M.shadow.radius=4.7,Object.assign(M.shadow.camera,{top:13,bottom:-11,left:-13,right:13,near:.5,far:41}),M.shadow.normalBias=.016,M.shadow.bias=-22e-5,ln(i,new yo("#f3faff","#6394ff",.39)),ln(i,new cr("#c4e6ff",1.09),4,3,-5);const v=ke(i),m=Bu(v,o,n);m.scale.setScalar(.91);const _=new Fe(0,1.25,0),g=[Ou,Fu,Gu,Hu].map((x,E)=>{const N=ke(v),R=ke(N),D=ke(R);D.quaternion.copy(T.quaternion).invert();const G=ke(D),p=x(G,o);E===2&&(G.rotation.y=-.066),G.remove(p),di(G),di(p),G.add(p);const b=new No().setFromObject(D,!0).getCenter(new Fe);D.position.copy(b).negate(),N.quaternion.copy(T.quaternion);const y=E%2?.778:.222,X=zo[E],W=new Fe((y-.5)*16.44,(.5-X)*13.7,E<2?-6:6).applyQuaternion(T.quaternion).add(_),B=G.children.filter(H=>H!==p);return{mount:N,pivot:R,center:W,front:p,back:B}}),L=6.85;T.top=L,T.bottom=-L;function C(x,E){t.setSize(x,E,!1),T.left=-L*x/E,T.right=-T.left,T.updateProjectionMatrix()}const f=new Fe;function r(x=[0,0,0,0],E=0,N=[],R=-1,D=-1,G=null){m.visible=R<0||R===4,m.position.y=1.23,m.scale.setScalar(.91*(G?.hubScale??1));const p=G?.idle??1;m.rotation.x=.095,g.forEach(({mount:d,pivot:b,center:y,front:X,back:W},B)=>{if(d.visible=R<0||R===B||R===5,!d.visible)return;X.visible=D!==0;for(const et of W)et.visible=D!==1;const H=x[B],Z=qo(B,E),V=R<0?Math.sin(Z)*p:0,oe=G?.models[B];d.position.copy(y),oe&&(f.set(oe.x*16.44,-oe.y*13.7,oe.z).applyQuaternion(T.quaternion),d.position.add(f)),d.position.y+=Wo(V,H),b.scale.setScalar(Xo*Yo(H)*(oe?.scale??1));const Me=N[B]?.pitch||0,we=N[B]?.yaw||0,Be=R<0?Math.sin(Z+.56)*.022*p:0;b.rotation.set(Me+(oe?.pitch??0),we+Be+(oe?.yaw??0),oe?.roll??0,"YXZ")}),t.render(i,T)}function P(){const x=new Set(Object.values(o));i.traverse(E=>{E.geometry&&E.geometry.dispose(),E.material&&x.add(E.material)}),x.forEach(E=>{E.map?.dispose(),E.dispose()}),M.shadow.dispose(),c.dispose(),t.dispose()}return{render:r,size:C,dispose:P}}function Qt(e,n,t,i,...o){return ct(e,new Jr(n,t,12,76),i,...o)}function Gu(e,n){const{ice:t,white:i,silver:o,chrome:a,navy:u,blue:c,sky:T,cobalt:M,red:v,aqua:m,glow:_,snow:g}=n,L=je(ke(e,.153,1.749,.31),-.04,-.564,.208),C=xt("#10264c",.22,.49),f=xt("#b6c7db",.84,.26),r=(B,H,Z,V,oe=.035)=>je(Nn(L,B,H,Z,V,0,0,oe),0,0,-Je/2),P=(B,H,Z,V)=>je(Qt(L,B,H,Z,V,0,0),0,Je/2);function x(B,H){const Z=B.map(([V,oe])=>new dt(oe,V));return je(ct(L,new jr(Z,80),H,0,0,0),0,0,-Je/2)}const E=[],N=[];for(let B=0;B<=24;B++){const H=B/24,Z=.47+.253*H+.508*H**2.65;E.push([-.841+2.254*H,Z]),N.push([-.841+2.254*H,Z-.067])}x(E,i),x(N.reverse(),Pt("#c6d7eb",.14,.38,.3)),P(1.212,.119,c,1.36),P(1.249,.027,a,1.254),P(1.122,.028,t,1.438),P(1.179,.021,M,1.468),r(.523,.2,f,-.823,.058),r(.63,.973,c,-1.34,.146),r(.547,.144,f,-1.811,.059),r(.505,.186,M,-1.916,.083),r(.386,.045,C,-2.009,.022),r(.643,.12,a,-1.041,.029),r(.655,.119,c,-1.116,.025);for(let B=0;B<5;B++)P(.63,.023,C,-1.681+B*.083);for(let B=0;B<12;B++){const H=2*Je*B/12,Z=ct(L,new yt(.18,.043,.02),C,-1.288,.644*Math.cos(H),.644*Math.sin(H));Z.rotation.x=H-Je/2}x([[-.68,.285],[.25,.209],[.716,.267],[.943,.393],[1.025,.392]],C),r(.401,.148,c,.967,.052),r(.37,.11,a,1.063,.049),r(.318,.09,v,1.129,.041),r(.241,.068,u,1.173,.019);for(let B=0;B<3;B++){const H=B===0?1:B===1?8:16;for(let Z=0;Z<H;Z++){const V=2*Je*Z/H,oe=ct(L,new si(.022,8),o,1.209,.086*B*Math.cos(V),.086*B*Math.sin(V));oe.rotation.y=Je/2}}for(let B=0;B<8;B++){const H=Je*B/4,Z=ui(L,.032,a,1.479,1.217*Math.cos(H),1.217*Math.sin(H));Z.scale.x=.32}const R=je(ke(L,-1.143,-1.052,0),0,0,-.229);ye(R,.522,1.42,.51,.148,c,0,0,0,.093),ye(R,.309,1.012,.538,.114,C,-.141,-.078,0,.072),ye(R,.19,.515,.343,.081,v,.292,.13,0,.048);for(let B=0;B<6;B++)ye(R,.46,.039,.537,.017,C,.015,-.537+B*.084,0,.013);ye(R,.571,.108,.561,.053,f,0,-.683,0,.038);const D=ke(e),G=je(ke(D,-1.72,3.062,-.744),-.047,-.13,.184),p=yu(["#594aff","#b22bf9","#ff1356","#ff8e25","#ffcd54"]);ye(G,1.39,1.39,.28,.366,xt("#cc1984",.24,.27),0,0,0,.096),sa(ye(G,1.38,1.38,.107,.347,p,0,0,.116,.046),1.38,1.38);const d=fi(.953,.953,.282);d.holes.push(fi(.782,.782,.217)),fn(G,d,.053,.007,g,0,0,.182),Qt(G,.214,.047,g,0,0,.19),St(G,.06,.04,g,.254,.254,.19);const b=je(ke(D,-2.077,1.022,.939),-.2,.57,-.198);St(b,.672,.235,c,0,0,0);const y=new wn;y.moveTo(-.11,-.63),y.lineTo(.135,-.63),y.lineTo(.135,-.066),y.lineTo(.32,-.066),y.lineTo(.35,.132),y.lineTo(.135,.132),y.bezierCurveTo(.113,.39,.156,.391,.344,.381),y.lineTo(.344,.562),y.bezierCurveTo(-.028,.632,-.125,.526,-.112,.132),y.lineTo(-.28,.132),y.lineTo(-.28,-.066),y.lineTo(-.11,-.066),y.closePath(),fn(b,y,.07,.008,g,0,0,.132);const X=je(ke(D,.849,3.802,-.65),-.18,.43,-.15);ye(X,1.364,1.061,.24,.311,v,0,0,0,.094),oa(X,[[-.214,-.4],[.16,-.4],[-.11,-.692]],v,.179,.022,0,0,0);const W=new wn;return W.moveTo(0,-.321),W.bezierCurveTo(-.815,.206,-.19,.469,0,.209),W.bezierCurveTo(.19,.469,.815,.206,0,-.321),fn(X,W,.066,.017,g,0,0,.157),D}function Hu(e,n){const{navy:t,chrome:i,silver:o,blue:a,cobalt:u,sky:c,aqua:T,white:M,ice:v,red:m}=n,_=xt("#0d1831",.44,.42),g=je(ke(e,-.39,2.007,-.686),-.229,.247,.007);ye(g,4.618,3.568,.219,.292,o,0,0,-.064,.087),ye(g,4.613,3.543,.095,.274,i,0,0,.017,.037),ye(g,4.561,3.506,.081,.253,_,0,0,.064,.035),Un(g,4.331,3.188,.015,.136,Bo(),0,.037,.114),St(g,.031,.016,c,0,1.687,.111),ye(g,.714,.026,.018,.013,i,0,-1.628,.112,.006);const L=ke(e),C=je(ke(L,1.398,.222,1.004),0,.12,0),f=[Pt("#8addff",.35,.19,.6),Pt("#3887ff",.43,.178,.76),a,u],r=[];for(let d=0;d<4;d++){const b=(d-1.5)*.55,y=[.71,1.05,1.684,2.427][d];ye(C,.468,y,.556,.061,f[d],b,y*.5,0,.037),ye(C,.451,.064,.535,.032,i,b,y+.012,0,.023),ye(C,.43,.046,.538,.023,f[d],b,y+.057,0,.019),r.push([b,y+.536,.35])}r.unshift([-.998,1.129,.35]),r.push([1.053,3.331,.35]);for(let d=1;d<r.length;d++)Du(C,r[d-1],r[d],.057,m),d<r.length-1&&ui(C,.058,m,...r[d]);const P=oa(C,[[-.246,-.091],[0,.271],[.246,-.091]],m,.14,.026,1.053,3.331,.35);P.rotation.z=-.562;const x=je(ke(e,-.778,1.932,.937),-.263,.342,.021),E=xt("#29446a",.96,.194);Qt(x,1.002,.098,i,0,0,0),Qt(x,1.011,.055,E,0,0,.057),Qt(x,.96,.026,o,0,0,.083),Qt(x,.933,.018,t,0,0,.064);const N=new gi({color:"#dcf5ff",metalness:0,roughness:.034,ior:1.45,transmission:.97,thickness:.46,clearcoat:.57,clearcoatRoughness:.063,attenuationDistance:1.79,attenuationColor:"#85ceff",specularIntensity:.84}),R=ui(x,.947,N,0,0,0);R.scale.z=.224,R.castShadow=!1;const D=new en({color:"#ffffff",transparent:!0,opacity:.67,depthWrite:!1});for(const[d,b,y,X]of[[.842,.76,1.974,.023],[.79,.35,2.37,.012],[.868,.352,-.642,.015]]){const W=ct(x,new Jr(d,X,8,32,b),D,0,0,.117);W.rotation.z=y,W.castShadow=!1}const G=je(ke(x),0,0,-.602),p=(d,b,y,X,W=.02)=>Nn(G,d,y,X,0,-b,0,W);p(.113,1.233,.434,i),p(.172,1.152,.132,o),p(.186,1.389,.184,i),p(.178,1.806,.834,_,.049);for(let d=0;d<11;d++)p(.183,1.536+d*.058,.025,E,.01);for(const d of[1.452,2.182])p(.191,d,.061,i);return p(.177,2.246,.095,E,.039),L}export{Wu as setup};
