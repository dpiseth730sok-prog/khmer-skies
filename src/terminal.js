import {
  T,
  pi,
  V,
  box,
  group,
  soft,
  cyl,
  bar,
  obj,
  ball,
  flat,
  panel,
  texture,
  ao,
  mirror,
  sky,
  light,
  batch,
  palm,
  clouds,
  rnd,
  choice,
} from './kit.js'
import { aircraft } from './plane.js'
const navy = '#102846',
  steel = '#758892',
  ink = '#2c3945',
  brass = '#c1873d',
  cream = '#fff1cc',
  gold = '#ffca52',
  wood = '#965131'
function sign(type) {
  let pass = type === 'pass',
    wide = type === 'gate',
    w = pass ? 1024 : wide ? 1536 : 1024,
    h = pass ? 416 : 384
  return texture(w, h, (c) => {
    c.fillStyle = navy
    c.fillRect(0, 0, w, h)
    function text(s, x, y, size, color = 'white', font = 'Manrope', weight = 800) {
      c.fillStyle = color
      c.font = weight + ' ' + size + 'px ' + font
      c.fillText(s, x, y)
    }
    if (pass) {
      c.fillStyle = '#fff3cd'
      c.fillRect(0, 80, w, h)
      text('KHMER SKIES       /       BOARDING PASS', 39, 53, 34, gold)
      text('KTI    ✈    SAI', 40, 223, 96, navy)
      text('PHNOM PENH               SIEM REAP', 42, 273, 25, navy)
      text('KS 108      •     08A     •     GATE A1', 42, 368, 32, navy)
      for (let i = 777; i < 994; i += 9) {
        c.fillStyle = navy
        c.fillRect(i, 115, 2 + rnd() * 6, 264)
      }
      return
    }
    if (wide) {
      c.fillStyle = gold
      c.fillRect(0, 0, 390, h)
      text('A1', 43, 291, 264, navy)
      text('Siem Reap', 452, 234, 127)
      text('សៀមរាប', 458, 99, 61, gold, 'Khmer')
      text('S A I      •      K S  1 0 8', 462, 322, 43, '#bed1e3')
      text('↑', 1300, 271, 258, gold, 'Arial')
    } else if (type === 'gateback') {
      text('↑    Departures', 45, 253, 109, gold)
    } else if (type === 'desk') {
      text('Boarding passes', 57, 222, 107)
      text('ប័ណ្ណឡើងយន្តហោះ', 61, 319, 56, gold, 'Khmer')
      c.fillStyle = gold
      c.fillRect(61, 64, 134, 12)
    } else {
      text('A1', 58, 273, 216, gold)
      text('BOARDING', 436, 234, 82)
    }
  })
}
export function luggage(p, x, z, col) {
  let a = group(p, x, 0, z)
  for (let i of [-1, 1]) {
    box(a, i * 0.104, 0.86, 0, 0.024, 0.38, 0.024, steel)
    ball(a, 0.19 * i, 0.067, 0, 0.055, 0.068, 0.054, ink, 1)
  }
  box(a, 0, 1.05, 0, 0.25, 0.047, 0.062, ink)
  soft(a, 0, 0.413, 0, 0.504, 0.686, 0.327, 0.064, col)
  for (let i = -2; i <= 2; i++) box(a, i * 0.083, 0.412, 0.166, 0.021, 0.47, 0.013, col)
  for (let i of [-1, 1]) {
    box(a, 0, 0.41, 0.105 * i, 0.508, 0.61, 0.015, ink)
    box(a, i * 0.237, 0.4, 0, 0.013, 0.68, 0.04, steel)
  }
  box(a, 0.092, 0.662, 0.183, 0.116, 0.17, 0.013, cream).rotation.z = 0.14
  return a
}
export function terminal() {
  let scene = new T.Scene(),
    a = group(scene),
    obstacles = [],
    bg = sky(scene)
  light(scene, 33)
  scene.fog = new T.FogExp2('#c8e1e7', 0.0036)
  let obstacle = (x, z, w, d) => obstacles.push([x, z, w / 2, d / 2])
  clouds(a)
  box(a, 0, -0.24, 0, 860, 0.2, 760, '#8aa53f')
  box(a, 0, -0.112, -30, 216, 0.14, 57, '#abb0ab')
  for (let i = -50; i < 50; i += 4) box(a, i, -0.034, -15, 2, 0.01, 0.17, '#fff5d2')
  for (let i = -15; i <= 15; i++) {
    ball(a, i * 14, 0, -132, 20, 5 + 13 * rnd(), 22, choice(['#659094', '#73a2a0', '#688d86']), 1)
    box(a, i * 10, 1.56, -68, 9, 3.1, 5, '#c8c8ba')
  }
  for (let i = -72; i <= 72; i += 2)
    ball(
      a,
      i,
      1,
      -59 - rnd() * 4,
      2 + rnd(),
      1.5 + rnd() * 2,
      2,
      choice(['#497447', '#618144', '#8d9e49']),
      1,
    )
  let plane = aircraft(scene)
  plane.position.set(0.3, 3.52, -26)
  plane.rotation.y = 1.36
  ao(a, 0.3, -26, 42, 8, -0.026, 0.7)
  for (let i of [-1, 1]) {
    let q = aircraft(scene)
    q.position.set(i * 46, 3.52, -35)
    q.rotation.y = 0.7 * i
  }
  for (let x of [-13, 17, 29, -33]) {
    box(a, x, 0.56, -12, 2, 1.1, 1.42, '#ebba32')
    box(a, x - 0.4, 1.45, -12, 0.98, 0.78, 1.34, ink)
    for (let i of [-1, 1]) cyl(a, x + i * 0.69, 0.28, -11.29, 0.32, 0.16, ink).rotation.x = pi / 2
  }
  // Polished terrazzo with dark flecks and warm, thin joints
  const tile = texture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#e6e3d9'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#a49a89'
      c.fillRect(i * 256, 0, 1.5, h)
      c.fillRect(0, i * 256, w, 1.5)
    }
    for (let i = 0; i < 35000; i++) {
      c.fillStyle = choice(['#9b8a7325', '#ffffff75', '#a19e9730'])
      c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  })
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.repeat.set(9, 6)
  let floor = obj(a, new T.PlaneGeometry(54, 36), new T.MeshLambertMaterial({ map: tile }), 0, 0, 10)
  floor.rotation.x = -pi / 2
  floor.receiveShadow = true
  mirror(scene, 54, 36, 0.006, 10)
  for (let i of [-1, 1]) {
    box(a, 4.2 * i, 0.013, 10, 0.07, 0.012, 36, brass)
    box(a, 4.33 * i, 0.013, 10, 0.025, 0.012, 36, brass)
    box(a, i * 26, 4, 10, 1, 8, 36, '#d5b889')
    box(a, i * 25.4, 2.6, 10, 0.3, 5.2, 36, navy)
  }
  for (let x = -27; x <= 27; x += 3) {
    box(a, x, 4.7, -8, 0.108, 9.4, 0.18, ink)
    box(a, x, 4.7, 27, 0.128, 9.4, 0.18, ink)
  }
  for (let y of [0.16, 3.8, 6.7, 8.2]) for (let z of [-8, 27]) box(a, 0, y, z, 54, 0.117, 0.17, ink)
  for (let x of [-23, -8, 8, 23])
    for (let z of [-1.7, 13.2, 26]) {
      obstacle(x, z, 1.86, 1.86)
      ao(a, x, z, 5, 5)
      cyl(a, x, 2.43, z, 0.86, 4.86, '#754027', 32, 0.73)
      for (let i = 0; i < 36; i++) {
        let t = (2 * pi * i) / 36,
          s = Math.sin(t),
          c = Math.cos(t),
          prev = V(x + 0.71 * s, 0, z + 0.71 * c)
        for (let j = 1; j <= 6; j++) {
          let u = (j - 1) / 5,
            r = 0.91 + 5.46 * u * u
          let v = V(x + r * s, 3.85 + 4.4 * Math.sin(u * pi * 0.45), z + r * c)
          bar(a, prev, v, 0.096 + 0.028 * u, i % 3 ? '#d08642' : '#f1bd7b', 6)
          prev = v
        }
      }
      for (let j of [0.18, 0.6, 3.24, 3.36, 3.48]) cyl(a, x, j, z, 0.99, 0.07, brass, 36)
    }
  box(a, 0, 9.35, 10, 56, 0.31, 38, '#bb783d').castShadow = false
  for (let i = -78; i <= 78; i++) {
    let x = i * 0.35
    let rib = box(
      a,
      x,
      8.8 + Math.cos(x * 0.4) * 0.36,
      10,
      0.165,
      0.49,
      37,
      choice(['#c27d3f', '#ce904f', '#a65f30', '#efad64']),
    )
    rib.castShadow = false
    if (i % 10 === 0) box(a, x, 8.08, 10, 0.085, 0.055, 37, flat('#fff5c0'))
  }
  for (let z = -8; z <= 28; z += 2.45) {
    box(a, 0, 8.115, z, 55, 0.18, 0.126, '#713d28').castShadow = false
    for (let x = -22; x <= 22; x += 4) cyl(a, x, 8.0, z, 0.134, 0.08, flat('#fffcd9'))
  }
  // tropical garden islands
  function plant(x, z, h) {
    let r = h * 0.23
    ao(a, x, z, 3.6 * r, 3.6 * r)
    cyl(a, x, 0.39, z, r, 0.77, '#c58b55', 24, r * 0.81)
    cyl(a, x, 0.78, z, r * 1.04, 0.119, '#fbe7c5', 24)
    cyl(a, x, 0.848, z, r * 0.94, 0.035, '#3d4231', 24)
    for (let j = 0; j < 24; j++) {
      let ang = j * 2.4,
        sz = 0.16 + rnd() * 0.26
      let l = ball(
        a,
        x + Math.cos(ang) * r * 0.64,
        0.89 + rnd() * 0.2,
        z + Math.sin(ang) * r * 0.64,
        sz,
        0.16,
        sz,
        choice(['#3d8235', '#75a640', '#95bc39', '#275b39']),
        0,
      )
      l.rotation.z = rnd()
    }
    palm(a, x, 0.84, z, h)
    obstacle(x, z, r * 2, r * 2)
  }
  for (let z of [6, 15, -4, 22])
    for (let x of [-5.65, 5.65]) plant(z === -4 ? x * 2.24 : x, z, z === 6 ? 4.35 : 3.53)
  for (let i of [-1, 1])
    for (let j = 0; j < 5; j++) {
      let x = i * (j === 0 ? 5.1 : 10.6),
        z = j ? j * 6 - 5 : 9.8
      let b = group(a, x, 0, z)
      b.rotation.y = i === 1 ? -0.12 : 0.12
      for (let k = -1; k <= 1; k++) {
        let X = k * 0.82
        for (let k of [-1, 1]) {
          let back = soft(b, X, 0.887, k * 0.252, 0.762, 0.806, 0.15, 0.062, '#184f64')
          back.rotation.x = k * 0.18
          soft(b, X, 0.478, k * 0.51, 0.768, 0.154, 0.64, 0.052, '#256878')
          box(b, X, 0.36, 0.45 * k, 0.095, 0.14, 0.81, '#546775')
          bar(b, V(X + 0.39, 0.68, k * 0.32), V(X + 0.39, 0.67, k * 0.77), 0.036, ink)
        }
        for (let k of [-1, 1]) bar(b, V(X, 0.38, 0), V(X, 0.035, k * 0.66), 0.048, steel)
      }
      ao(b, 0, 0, 4.2, 3)
      obstacle(x, z, 2.48, 1.79)
    }
  // hanging gate and counter, with queuing rails
  const gateX = -2.62,
    gateZ = -3.55
  for (let x of [-2.76, 2.76]) box(a, gateX + x, 6.91, gateZ, 0.06, 3.29, 0.06, ink)
  soft(a, gateX, 5.36, gateZ, 6.36, 1.65, 0.31, 0.065, ink)
  panel(a, gateX, 5.36, gateZ + 0.159, 6.18, 1.51, sign('gate'))
  box(a, gateX, 4.522, gateZ, 6, 0.045, 0.28, flat('#ffe6a1'))
  box(a, gateX, 1.69, -7.93, 2.98, 3.38, 0.49, navy)
  box(a, gateX, 1.52, -7.55, 2.7, 3.04, 0.29, '#76adba')
  for (let k of [-1, 0, 1]) box(a, gateX + k * 1.342, 1.51, -7.36, 0.09, 3.02, 0.08, steel)
  for (let i of [-1, 1]) {
    let X = gateX + i * 1.22
    for (let z of [-5.9, -3.45, -1, 0.99]) {
      cyl(a, X, 0.48, z, 0.039, 0.97, steel)
      cyl(a, X, 0.06, z, 0.18, 0.08, ink)
      cyl(a, X, 0.964, z, 0.081, 0.14, navy)
    }
    box(a, X, 0.891, -2.48, 0.036, 0.12, 6.93, '#1a506d')
    obstacle(X, -2.48, 0.07, 6.93)
  }
  // pass kiosk
  let px = -1.53,
    pz = 7.42
  let desk = group(a, px, 0, pz)
  desk.rotation.y = 0.175
  ao(a, px, pz, 4.1, 1.86)
  soft(desk, 0, 0.56, 0, 2.36, 1.12, 0.91, 0.066, navy)
  for (let j = -15; j <= 15; j++)
    box(desk, j * 0.071, 0.55, 0.456, 0.045, 0.94, 0.053, choice(['#bd783f', '#c99354', '#90502d']))
  box(desk, 0, 0.137, 0, 2.37, 0.054, 0.956, brass)
  soft(desk, 0, 1.117, 0, 2.52, 0.124, 1.09, 0.035, '#faf2df')
  box(desk, 0, 1.043, 0.48, 2.32, 0.03, 0.02, flat('#ffe397'))
  panel(desk, 0, 0.626, 0.493, 1.78, 0.665, sign('desk'))
  let lcd = group(desk, -0.785, 1.509, -0.05)
  lcd.rotation.x = -0.22
  box(lcd, 0, 0, 0, 0.723, 0.43, 0.06, ink)
  box(desk, -0.785, 1.25, -0.12, 0.064, 0.2, 0.096, steel)
  panel(lcd, 0, 0, 0.033, 0.696, 0.394, sign('go'))
  obstacle(px, pz, 2.57, 1.1)
  let ticket = group(scene, px + 0.285, 1.53, pz + 0.22)
  box(ticket, 0, 0, 0, 0.695, 0.282, 0.015, '#d29c37')
  panel(ticket, 0, 0, 0.009, 0.695, 0.282, sign('pass'))
  panel(ticket, 0, 0, -0.009, 0.695, 0.282, sign('pass'), pi)
  let bag = luggage(scene, 2.57, 7.24, '#e67836')
  ao(a, 2.57, 7.24, 0.82, 0.54, 0.024, 0.22)
  for (let side of [-1, 1]) {
    let signs = group(a, side * 14, 0, 7)
    box(signs, 0, 2.45, 0, 0.13, 4.9, 0.23, steel)
    box(signs, 0, 3.74, 0, 4, 1.55, 0.21, navy)
    panel(signs, 0, 3.74, 0.116, 3.94, 1.49, sign('gateback'))
  }
  // rear check-in wall
  for (let x = -20; x <= 20; x += 5) {
    box(a, x, 1, 25.63, 4.6, 2, 2, '#925d41')
    box(a, x, 1.97, 25.63, 4.7, 0.12, 2.1, cream)
    obstacle(x, 25.63, 4.74, 2.1)
    box(a, x, 3.6, 25, 4.45, 1.6, 0.22, navy)
    panel(a, x, 3.6, 24.88, 4.32, 1.5, sign('gateback'), pi)
  }
  batch(a)
  return {
    scene,
    bg,
    ticket,
    bag,
    obstacles,
    gate: V(gateX, 1.4, -4.61),
    bounds: [-24.7, 24.7, -7, 26.3],
    update(t) {
      ticket.position.y = 1.5 + 0.043 * Math.sin(t * 2.53)
      ticket.rotation.set(-0.27, 0.26 + Math.sin(t) * 0.18, -0.083)
    },
  }
}
