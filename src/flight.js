import {
  T,
  V,
  pi,
  clamp,
  box,
  cyl,
  group,
  ball,
  flat,
  batch,
  sky,
  light,
  rnd,
  choice,
  bar,
  obj,
} from './kit.js'
import { aircraft } from './plane.js'
import { temple } from './angkor.js'
export function flight() {
  let scene = new T.Scene(),
    bg = sky(scene, 1740),
    a = group(scene)
  light(scene, 0)
  scene.fog = new T.FogExp2('#d2e6eb', 0.0027)
  let jet = aircraft(scene, true),
    length = 1560
  jet.scale.setScalar(0.43)
  box(a, 0, -3, -740, 1600, 4, 2550, '#78a757')
  let river = (t) => 155 * Math.sin(t / 182) + 41
  let green = ['#678e3c', '#a4b545', '#b9be58', '#8db440', '#5e9948', '#c6bc69', '#8eae48', '#7da942']
  for (let j = 0; j < 38; j++)
    for (let k = -7; k <= 7; k++) {
      let x = k * 60,
        z = -j * 52
      box(a, x, -0.6, z, 59.13, 0.53, 51, choice(green))
      if (rnd() < 0.39 && Math.abs(x - river(-z)) > 70 && !(z > -190 && Math.abs(x) < 40))
        for (let l = 0; l < 4; l++) {
          let X = x + rnd() * 23,
            Y = z + rnd() * 12
          box(a, X, 1.8, Y, 4, 4.3, 5, choice(['#ecdfbb', '#b09766', '#997152']))
          cyl(a, X, 5, Y, 0.01, 2.7, choice(['#a04424', '#693f38']), 4, 5).rotation.y = 0.75
        }
      for (let i = 0; i < 4; i++) {
        let h = 1 + rnd() * 4
        if (Math.abs(x - river(-z)) < 58 || (z > -164 && Math.abs(x) < 32)) continue
        ball(
          a,
          x + rnd() * 60 - 30,
          h * 0.52,
          z + 23,
          2.1,
          h,
          2.3,
          choice(['#194f37', '#247148', '#32682d', '#739242']),
        )
      }
    }
  for (let i = 0; i < 120; i++) {
    let x = (i % 2 === 0 ? 1 : -1) * (320 + rnd() * 300)
    ball(
      a,
      x,
      -14,
      -rnd() * 2070,
      40 + rnd() * 133,
      45 + rnd() * 110,
      66 + rnd() * 35,
      choice(['#346a50', '#587c59', '#307864']),
      1,
    )
  }
  for (let j = 0; j < 85; j++) {
    let x = (rnd() - 0.5) * 790,
      z = -rnd() * 2010,
      y = 114 + rnd() * 92
    for (let i = 0; i < 6; i++)
      ball(
        a,
        x + rnd() * 40,
        y + rnd() * 8,
        z + rnd() * 19,
        12 + rnd() * 18,
        9 + rnd() * 9,
        20,
        '#fffbf0',
        1,
      )
  }
  for (let j = 0; j <= 92; j++) {
    let z = -j * 19,
      x = river(-z)
    if (j > 9) {
      box(a, x, -0.13, z, 61, 0.18, 40, '#319cb6', Math.atan((river(-z - 19) - x) / 19))
      for (let k = 0; k < 4; k++)
        box(a, x + rnd() * 32 - 16, 0.016, z + rnd() * 18, 2 + rnd() * 8, 0.04, 1.13, flat('#9bd9da'))
    }
  }
  box(a, 0, 0.18, -50, 41, 0.6, 241, '#495564')
  for (let i = 0; i < 20; i++) {
    box(a, 0, 0.51, 65 - 12 * i, 0.52, 0.03, 6, flat('#f9ffff'))
    for (let s of [-1, 1]) box(a, 19 * s, 0.52, 65 - 12 * i, 0.4, 0.04, 3, flat('#fffce3'))
  }
  for (let i = 0; i < 6; i++) {
    box(a, 71, 4, -i * 32, 37, 9, 29, '#9ea5a9')
    box(a, 52, 5, -i * 32, 1, 5, 27, '#326382')
  }
  let destination = group(a, 0, 1, -1700)
  destination.scale.setScalar(2.86)
  temple(destination)
  let rings = [
    [0, 48, 260],
    [-48, 72, 495],
    [45, 52, 742],
    [90, 87, 963],
    [-25, 62, 1204],
    [0, 52, 1435],
  ].map(([x, y, d]) => {
    let m = group(scene, x, y, -d)
    let circle = obj(m, new T.TorusGeometry(20, 0.93, 8, 56), flat('#ffbb25'), 0, 0, 0)
    obj(m, new T.TorusGeometry(21.1, 0.32, 6, 56), flat('#ffffcf'), 0, 0, 0)
    for (let j = 0; j < 12; j++) {
      let t = (j * pi) / 6
      box(m, Math.sin(t) * 19, Math.cos(t) * 19, 0, 0.63, 1.44, 0.4, flat('#fff5c1')).rotation.z = -t
    }
    return { m, d, x, y, circle }
  })
  batch(a)
  let state = {}
  function reset() {
    Object.assign(state, { x: 0, y: 3, d: 0, vx: 0, vy: 0, score: 0, index: 0 })
    rings.forEach(({ m }) => (m.visible = true))
  }
  reset()
  function play(dt, dx, dy, boost, cam, onRing) {
    let s = state,
      old = s.d
    let speed = clamp(20 + s.d * 0.24, 20, boost ? 76 : 43)
    s.d += dt * speed
    s.vx = T.MathUtils.damp(s.vx, dx * 48, 4.3, dt)
    s.vy = T.MathUtils.damp(s.vy, dy * 34, 4.3, dt)
    s.x = clamp(s.x + s.vx * dt, -164, 164)
    if (s.d < 200) {
      let f = T.MathUtils.smoothstep(s.d, 42, 200)
      s.y = 3 + 45 * f
      s.x = clamp(s.x, -90 * f, 90 * f)
    } else s.y = clamp(s.y + s.vy * dt, 29, 114)
    jet.position.set(s.x, s.y, -s.d)
    jet.rotation.order = 'YXZ'
    jet.rotation.set(
      s.d < 200 ? 0.25 * Math.sin(pi * clamp((s.d - 42) / 158, 0, 1)) : s.vy * 0.006,
      -s.vx * 0.006,
      -s.vx * 0.012,
      'YXZ',
    )
    let r = rings[s.index]
    if (r && old < r.d && s.d >= r.d) {
      let hit = Math.hypot(s.x - r.x, s.y - r.y) < 21
      r.m.visible = false
      if (hit) s.score++
      s.index++
      onRing(hit)
    }
    for (let { m } of rings) m.rotation.z += dt * 0.24
    cam.position.set(s.x - s.vx * 0.09, s.y + 5.32, 19 - s.d)
    cam.lookAt(s.x + s.vx * 0.24, s.y + 0.64 + s.vy * 0.11, -s.d - 12)
    bg.position.copy(cam.position)
    return s.d >= length
  }
  return { scene, bg, jet, state, reset, play, length, rings }
}
