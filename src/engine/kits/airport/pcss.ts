// @ts-nocheck
// PCSS (Percentage-Closer Soft Shadows) untuk three.js — resep TheMasonX/UnityPCSS (MIT),
// metode Randima Fernando (NVIDIA, 2005), diport ke ShaderChunk three.js.
//
// Cara kerja:
//   1. Blocker search — sampel shadow map di cakram Poisson 32 titik (dirotasi per piksel
//      dengan interleaved gradient noise), rata-ratakan kedalaman blocker di depan receiver.
//   2. Penumbra — lebar penumbra sebanding jarak blocker→receiver: kontak dekat = tajam,
//      bayangan benda tinggi/jauh dari lantai = lembut.
//   3. Filter — PCF 32 titik Poisson dengan radius sebesar penumbra hasil langkah 2.
//
// Integrasi: renderer.shadowMap.type = THREE.BasicShadowMap (sampler depth mentah,
// bukan sampler2DShadow), lalu patchPCSS(THREE) SEBELUM material pertama dikompilasi.
// light.shadow.radius dipakai ulang sebagai pengali ukuran cahaya (light size):
// radius 1 = bawaan; naikkan untuk penumbra lebih lebar, turunkan untuk lebih tajam.

function poissonDisc(count, seed = 1234567) {
  // Dart-throwing deterministik di cakram satuan.
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = [];
  let minDist = 0.32;
  while (pts.length < count) {
    let placed = false;
    for (let tries = 0; tries < 400 && !placed; tries++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= minDist * minDist)) {
        pts.push([x, y]); placed = true;
      }
    }
    if (!placed) minDist *= 0.92;
  }
  return pts;
}

export function pcssGLSL({ samples = 32, searchTexels = 16, penumbraScale = 0.10 } = {}) {
  const pts = poissonDisc(samples)
    .map(([x, y]) => `vec2(${x.toFixed(5)}, ${y.toFixed(5)})`)
    .join(',\n\t\t\t');
  return /* glsl */`
	#else // SHADOWMAP_TYPE_BASIC — diganti PCSS

	// Cakram Poisson ${samples} titik (dibangkitkan deterministik, lihat pcss.js)
	const vec2 PCSS_POISSON[${samples}] = vec2[${samples}](
			${pts}
	);

	float pcssIGN( vec2 position ) {
		return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
	}

	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {

		float shadow = 1.0;

		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;

		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;

		if ( frustumTest ) {

			float receiver = shadowCoord.z;
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;

			// Rotasi cakram per piksel: kekurangan sampel tampil sebagai grain halus, bukan pita.
			float phi = pcssIGN( gl_FragCoord.xy ) * 6.28318530718;
			float c = cos( phi ), s = sin( phi );
			mat2 rot = mat2( c, s, - s, c );

			// shadowRadius = pengali ukuran cahaya (light size).
			float searchRadius = ${searchTexels.toFixed(1)} * texelSize.x * shadowRadius;

			// 1) Blocker search
			float blockerSum = 0.0;
			float blockerCount = 0.0;
			for ( int i = 0; i < ${samples}; i ++ ) {
				vec2 uv = shadowCoord.xy + rot * PCSS_POISSON[i] * searchRadius;
				float depth = textureLod( shadowMap, uv, 0.0 ).r;
				if ( depth < receiver ) {
					blockerSum += depth;
					blockerCount += 1.0;
				}
			}

			if ( blockerCount > 0.0 ) {

				float avgBlocker = blockerSum / blockerCount;

				// 2) Penumbra dari jarak blocker→receiver (kedalaman ortho ternormalisasi).
				//    Kontak (jarak ~0) → radius minimum 1 texel = tajam.
				float penumbra = clamp( ( receiver - avgBlocker ) * ${penumbraScale.toFixed(3)} * shadowRadius,
					texelSize.x, searchRadius );

				// 3) PCF selebar penumbra
				shadow = 0.0;
				for ( int i = 0; i < ${samples}; i ++ ) {
					vec2 uv = shadowCoord.xy + rot * PCSS_POISSON[i] * penumbra;
					float depth = textureLod( shadowMap, uv, 0.0 ).r;
					shadow += step( receiver, depth );
				}
				shadow /= ${samples}.0;

			}

		}

		return mix( 1.0, shadow, shadowIntensity );

	}

	#endif

	`;
}

export function patchPCSS(THREE, options) {
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
  // Sumber three.js: "#else // SHADOWMAP_TYPE_BASIC"; build membuang komentarnya.
  let start = chunk.indexOf('#else // SHADOWMAP_TYPE_BASIC');
  if (start < 0) {
    const m = chunk.match(/#else\s+float getShadow\( sampler2D/);
    start = m ? m.index : -1;
  }
  const end = chunk.indexOf('#if NUM_SUN_LIGHT_SHADOWS', start);
  if (start < 0 || end < 0) throw new Error('patchPCSS: penanda chunk tidak ditemukan (versi three berubah?)');
  THREE.ShaderChunk.shadowmap_pars_fragment =
    chunk.slice(0, start) + pcssGLSL(options) + chunk.slice(end);
}
