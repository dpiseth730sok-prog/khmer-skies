import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { T }
export const V = (x, y, z) => new T.Vector3(x, y, z),
  pi = Math.PI,
  clamp = T.MathUtils.clamp
let seed = 418
export function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const choice = (a) => a[Math.floor(rnd() * a.length)]
export function group(p, x = 0, y = 0, z = 0) {
  let a = new T.Group()
  p?.add(a)
  a.position.set(x, y, z)
  return a
}
const geos = {},
  materials = {}
export function obj(p, g, col, x, y, z) {
  let mat = col.isMaterial ? col : (materials[col] ??= new T.MeshLambertMaterial({ color: col }))
  let a = new T.Mesh(g, mat)
  p.add(a)
  a.position.set(x, y, z)
  a.castShadow = a.receiveShadow = !col.isMaterial
  return a
}
const cube = new T.BoxGeometry(1, 1, 1)
export function box(p, x, y, z, w, h, d, col, ang = 0) {
  let a = obj(p, cube, col, x, y, z)
  a.scale.set(w, h, d)
  a.rotation.y = ang
  return a
}
export function soft(p, x, y, z, w, h, d, r, col) {
  let id = 'b' + [w, h, d, r].join()
  return obj(p, (geos[id] ??= new RoundedBoxGeometry(w, h, d, 1, r)), col, x, y, z)
}
export function cyl(p, x, y, z, r, h, col, n = 12, r2 = r) {
  let id = 'c' + n + ',' + (r2 / r).toFixed(3)
  let a = obj(p, (geos[id] ??= new T.CylinderGeometry(1, r2 / r, 1, n)), col, x, y, z)
  a.scale.set(r, h, r)
  return a
}
export function ball(p, x, y, z, w, h, d, col, t = 0) {
  let a = obj(
    p,
    (geos['s' + t] ??= t === 3 ? new T.SphereGeometry(1, 20, 12) : new T.IcosahedronGeometry(1, t)),
    col,
    x,
    y,
    z,
  )
  a.scale.set(w, h, d)
  return a
}
export function bar(p, v, u, r, col, n = 8, r2 = r) {
  let dir = u.clone().sub(v),
    pt = v.clone().lerp(u, 0.5)
  let a = cyl(p, ...pt, r, dir.length(), col, n, r2)
  a.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize())
  return a
}
export function flat(c) {
  return (materials['f' + c] ??= new T.MeshBasicMaterial({ color: c }))
}
export function batch(gr) {
  gr.updateWorldMatrix(true, true)
  let inv = gr.matrixWorld.clone().invert(),
    bins = new Map()
  gr.traverse((a) => {
    if (
      !a.isMesh ||
      a.isInstancedMesh ||
      a.material.map ||
      a.material.transparent ||
      a.isReflector ||
      a.userData.moving
    )
      return
    let key = a.geometry.uuid + a.material.type + a.castShadow
    if (!bins.has(key)) bins.set(key, [])
    bins.get(key).push(a)
  })
  for (let arr of bins.values()) {
    if (arr.length < 2) continue
    let a = arr[0],
      m = a.material.clone()
    m.color.set(0xffffff)
    let i = new T.InstancedMesh(a.geometry, m, arr.length)
    i.castShadow = a.castShadow
    i.receiveShadow = a.receiveShadow
    arr.forEach((v, j) => {
      i.setMatrixAt(j, new T.Matrix4().multiplyMatrices(inv, v.matrixWorld))
      i.setColorAt(j, v.material.color)
      v.removeFromParent()
    })
    gr.add(i)
  }
}
export function texture(w, h, fn) {
  let can = document.createElement('canvas')
  can.width = w
  can.height = h
  fn(can.getContext('2d'), w, h)
  let t = new T.CanvasTexture(can)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function panel(p, x, y, z, w, h, map, angle = 0) {
  let a = obj(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.12 }),
    x,
    y,
    z,
  )
  a.rotation.y = angle
  return a
}
const aoMap = texture(64, 64, (c) => {
  let g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#20152aff')
  g.addColorStop(0.55, '#28152295')
  g.addColorStop(1, '#24132000')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
const shadows = {},
  plane = new T.PlaneGeometry(1, 1)
export function ao(p, x, z, w, d, y = 0.024, o = 0.45) {
  let a = obj(
    p,
    plane,
    (shadows[o] ??= new T.MeshBasicMaterial({
      map: aoMap,
      transparent: true,
      opacity: o,
      depthWrite: false,
    })),
    x,
    y,
    z,
  )
  a.scale.set(w, d, 1)
  a.rotation.x = -pi / 2
  return a
}
export function mirror(p, w, h, y, z, wet = false) {
  let m = new Reflector(new T.PlaneGeometry(w, h), {
    clipBias: 0.002,
    textureWidth: wet ? 768 : 480,
    textureHeight: wet ? 512 : 288,
    color: 0xaaaaaa,
    multisample: 0,
  })
  m.material.transparent = true
  m.material.depthWrite = false
  m.renderOrder = 1
  m.material.fragmentShader = m.material.fragmentShader
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );', 'vec4 base = texture2DProj( tDiffuse, vUv );')
    .replace('blendOverlay( base.rgb, color ), 1.0', wet ? 'base.rgb, .57' : 'base.rgb, .17')
  m.rotation.x = -pi / 2
  m.position.set(0, y, z)
  p.add(m)
  return m
}
export function sky(scene, far = 1500) {
  const sky = new T.Mesh(
    new T.SphereGeometry(far, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `
varying vec3 v;
void main(){
vec3 n=normalize(v);float h=clamp(n.y*1.65,0.,1.);vec3 col=mix(vec3(1.,.904,.736),vec3(.233,.697,.987),smoothstep(-.04,.27,h));col=mix(col,vec3(.019,.266,.714),pow(h,.82)); float d=distance(n,normalize(vec3(.77,.49,-.52)));
col+=vec3(1.,.69,.35)*(.75*exp(-d*4.)+1.4*exp(-d*33.));gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`,
    }),
  )
  scene.add(sky)
  return sky
}
export function light(scene, range = 32, center = -1) {
  let sun = new T.DirectionalLight(0xffe3ac, 2.16)
  sun.target.position.set(0, 0, center)
  sun.position.set(55, 39, center - 40)
  scene.add(sun, sun.target, new T.HemisphereLight(0xe1f3ff, 0xffdfc3, 1.61))
  let fill = new T.DirectionalLight(0xfff4d8, 0.68)
  fill.position.set(-10, 14, 22)
  scene.add(fill)
  if (range) {
    sun.castShadow = true
    let sh = sun.shadow
    Object.assign(sh.camera, {
      left: -range,
      right: range,
      top: range,
      bottom: -range,
      near: 0.1,
      far: 190,
    })
    sh.mapSize.set(2048, 2048)
    sh.bias = -0.00025
    sh.normalBias = 0.025
    sh.radius = 2
    sh.autoUpdate = false
    sh.needsUpdate = true
  }
  return sun
}
export function clouds(gr, n = 30) {
  for (let i = 0; i < n; i++) {
    let a = (pi * 2 * i) / n,
      x = 290 * Math.sin(a),
      z = 290 * Math.cos(a),
      y = 17 + rnd() * 65
    for (let j = 0; j < 10; j++) {
      let w = 5 + rnd() * 13
      ball(
        gr,
        x + (rnd() - 0.5) * 80,
        y + w * 0.36,
        z + (rnd() - 0.5) * 38,
        w * 1.5,
        w * 0.74,
        w,
        flat(j % 3 ? '#fffdf1' : '#fff7e7'),
        1,
      )
    }
  }
}
export function palm(p, x, y, z, h, small = false) {
  let a = group(p, x, y, z),
    r = h * 0.036
  let mid = V(0.045 * h, h, 0)
  bar(a, V(0, 0, 0), mid, r * 0.63, '#62412b', 9, r)
  for (let i = 0; i < 12; i++) {
    let v = mid.clone().multiplyScalar((i + 0.4) / 12)
    cyl(a, ...v, r * (1.08 - i * 0.03), h * 0.022, '#9b764a', 9)
  }
  for (let j = 0; j < 13; j++) {
    let angle = j * 2.4,
      t = V(Math.sin(angle), 0, Math.cos(angle)),
      len = h * (0.27 + 0.16 * rnd()),
      lift = h * (0.13 + (j % 4) * 0.064),
      color = choice(['#528138', '#32663f', '#236244', '#638838', '#95ab43'])
    let at = (u) =>
      mid
        .clone()
        .addScaledVector(t, len * u)
        .add(V(0, lift * u - h * 0.32 * u * u, 0))
    bar(a, mid, at(0.55), h * 0.006, color, 5)
    let count = small ? 4 : 8
    for (let k = 0; k < count; k++) {
      let u = (k + 0.2) / count,
        width = Math.sin(pi * (0.13 + 0.78 * u)) * h * 0.077,
        b = at(u),
        e = at(u + 1 / count)
      let leaf = box(a, ...b.clone().lerp(e, 0.5), width * 2, h * 0.008, b.distanceTo(e) * 1.16, color)
      leaf.rotation.order = 'YXZ'
      leaf.rotation.y = angle
      leaf.rotation.x = -Math.atan2(e.y - b.y, len / count)
      leaf.rotation.z = 0.13 * Math.sin(j)
    }
  }
}
