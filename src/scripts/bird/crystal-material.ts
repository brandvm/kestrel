import * as THREE from 'three';

/** Pink salt: opaque, waxy rock salt with red-orange bands, white mineral streaks and a fine
 *  crystalline grain (ported from rootlight/crystal-hummingbird, the bird's source page). */
export function createPinkSalt() {
  const m = new THREE.MeshPhysicalMaterial({
  color: 0xe9a294, roughness: 0.5, metalness: 0,
  clearcoat: 0.25, clearcoatRoughness: 0.35,
  sheen: 0.6, sheenColor: new THREE.Color(0xffd5c8), sheenRoughness: 0.45,
  flatShading: true,
});
m.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vObjPos;
float h3(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s/0.96875; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 rqP = vObjPos;
  float rqN = fb(rqP*1.4 + fb(rqP*0.8)*1.5);
  float rqVeins = 1.0 - smoothstep(0.0, 0.045, abs(rqN - 0.5));
  float rqVeins2 = 1.0 - smoothstep(0.0, 0.02, abs(fb(rqP*2.6 + 11.0) - 0.5));
  float rqCloud = smoothstep(0.4, 0.8, fb(rqP*3.2 + 4.0));
  float rqDeep = smoothstep(0.46, 0.74, fb(rqP*0.9 + 7.0));
  float rqGrain = vn(rqP*55.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.36, 0.30), rqDeep*0.55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.93, 0.89), clamp(rqVeins*0.75 + rqVeins2*0.4 + rqCloud*0.3, 0.0, 1.0));
  diffuseColor.rgb *= 0.9 + 0.2*rqGrain;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + (rqGrain - 0.5)*0.4 - rqVeins*0.15, 0.15, 1.0);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  vec3 rqJit = vec3(vn(vObjPos*90.0), vn(vObjPos*90.0 + 5.3), vn(vObjPos*90.0 + 9.1)) - 0.5;
  normal = normalize(normal + rqJit*0.3);`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += vec3(0.95, 0.48, 0.40) * (0.05 + 0.07*rqCloud);`);
};
  return m;
}

/** Moss, petals and blossoms carry their colour (with baked AO) as vertex colours. */
export const DECOR: Record<string, THREE.MeshStandardMaterialParameters> = {
  Moss: { roughness: 0.95 },
  Petal: { roughness: 0.65, emissive: 0xff8a78, emissiveIntensity: 0.08 },
  Blossom: { roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.06 },
};
