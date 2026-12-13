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
const stone = ['#86745a', '#87735a', '#766753', '#8b7657', '#968161', '#81715a'],
  dark = '#504632',
  edge = '#af9874',
  moss = '#736d47'
const rock = () => choice(stone)
function spire(p, x, y, z, h) {
  let g = group(p, x, y, z)
  g.scale.setScalar(h / 18)
  for (let i = 0; i < 10; i++) {
    let w = [3.05, 3.18, 3.04, 2.82, 2.55, 2.26, 1.98, 1.64, 1.27, 0.88][i],
      a = i * 1.6
    cyl(g, 0, a + 0.77, 0, w * 0.95, 1.6, rock(), 12, w)
    cyl(g, 0, a, 0, w * 1.09, 0.31, dark, 12)
    cyl(g, 0, a + 0.22, 0, w * 1.08, 0.21, rock(), 12)
    for (let j = 0; j < 12; j++) {
      let t = (j * pi) / 6,
        v = Math.sin(t) * w,
        u = Math.cos(t) * w
      let rad = (j % 3 === 0 ? 1 : 0.64) * w * 0.325
      cyl(g, v, a + 0.82, u, rad * 0.58, 1.67, rock(), 5, rad)
      cyl(g, v, a + 1.84, u, 0.024, 0.82, choice([edge, rock(), moss]), 5, rad * 0.59)
    }
  }
  for (let i of [0, 1, 2]) cyl(g, 0, 16.1 + i * 0.55, 0, 0.66 - i * 0.21, 0.68, rock(), 8, 1 - i * 0.22)
  cyl(g, 0, 17.96, 0, 0.03, 0.93, edge, 7, 0.37)
}
function pavilion(a, x, y, z, k, spireHeight) {
  let p = group(a, x, y, z)
  p.scale.setScalar(k)
  for (let i = 0; i < 4; i++) {
    let r = group(p)
    r.rotation.y = (pi / 2) * i
    box(r, 0, 2.38, 2.55, 4, 4.75, 2.44, rock())
    box(r, 0, 2, 3.786, 1.89, 4, 0.04, '#282523')
    for (let s of [-1, 1]) {
      box(r, s * 1.33, 2.05, 3.87, 0.74, 4.1, 0.67, rock())
      for (let j = 0; j < 5; j++)
        box(r, s * 1.32, 0.24 + j * 0.89, 3.92, 0.81, 0.145, 0.75, choice([edge, dark]))
      for (let j = 0; j <= 4; j++)
        cyl(r, s * (2.02 - 0.405 * j), 4.43 + j * 0.455, 3.76, 0.032, 1.3, rock(), 5, 0.25)
    }
    for (let j = 0; j < 7; j++) box(r, 0, 4.22 + 0.344 * j, 3.13, 4.94 - 0.61 * j, 0.345, 1.96, rock())
  }
  box(p, 0, 2.35, 0, 6.2, 4.7, 6.2, rock())
  for (let i = 0; i < 6; i++)
    box(p, 0, 4.69 + i * 0.26, 0, 7.12 - i * 0.21, 0.29, 7.12 - i * 0.21, rock())
  if (spireHeight) spire(p, 0, 5.91, 0, spireHeight)
}
function gallery(p, x, y, z, w) {
  let a = group(p, x, y, z)
  box(a, 0, 1.43, 0, w, 2.86, 2.8, dark)
  for (let i = -w / 2 + 0.66; i < w / 2; i += 1.46) {
    box(a, i, 1.43, 1.61, 0.45, 2.86, 0.52, rock())
    box(a, i, 2.63, 1.61, 0.69, 0.41, 0.64, edge)
    box(a, i, 0.235, 1.61, 0.78, 0.47, 0.71, rock())
    box(a, i + 0.73, 1.44, 1.41, 0.91, 2.36, 0.04, '#342c22')
  }
  for (let j = 0; j < 6; j++) box(a, 0, 2.98 + j * 0.277, 0, w + 0.36, 0.29, 4.5 - j * 0.62, rock())
}
export function temple(p) {
  for (let j = 0; j < 6; j++) box(p, 0, 0.19 + j * 0.38, 0, 74 - j, 0.39, 37 - j * 0.41, rock())
  for (let i of [-1, 1]) {
    gallery(p, i * 16, 2.26, 13, 27)
    pavilion(p, i * 30, 2.26, 13, 1.14, 4.9)
    for (let j = 0; j < 3; j++) box(p, 0, 2.61 + j * 0.63, 0, 51 - j, 0.65, 24 - j, rock())
    gallery(p, i * 11, 4.22, 7, 21)
    pavilion(p, i * 21, 4.22, 6, 1.12, 13.7)
    pavilion(p, i * 11, 8.27, -5, 1.17, 15.04)
  }
  box(p, 0, 6.3, -3, 30, 4.2, 13, rock())
  for (let i = 0; i < 4; i++) box(p, 0, 7 + i * 0.61, -4, 27 - i, 0.6, 16 - i, rock())
  pavilion(p, 0, 9.2, -4, 1.44, 16.5)
  pavilion(p, 0, 2.28, 13, 1.36, 7.2)
  for (let j = 0; j < 12; j++) box(p, 0, 0.095 + j * 0.19, 21.74 - j * 0.375, 6, 0.19, 0.4, rock())
}
export function angkor() {
  const scene = new T.Scene(),
    a = group(scene),
    bg = sky(scene),
    obstacles = []
  let key = light(scene, 62, 0)
  key.position.set(45, 57, 48)
  key.intensity = 2.48
  scene.fog = new T.FogExp2('#f8e0bd', 0.0041)
  clouds(a)
  box(a, 0, -0.62, 0, 500, 0.8, 480, '#739339')
  box(a, 0, -0.185, 36, 72, 0.14, 24, '#24635d')
  mirror(scene, 72, 24, -0.109, 36, true)
  let b = group(a, 0, 0, -26)
  temple(b)
  for (let i = -6; i < 16; i++)
    for (let j = -3; j <= 3; j++)
      box(
        a,
        j * 1.14,
        -0.116,
        i * 2.24 + 16,
        1.127,
        0.23,
        2.23,
        choice(['#b79e7e', '#beac8d', '#cab490', '#c7b392', '#baa480']),
      )
  for (let s of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      let z = 4 + j * 1.5
      box(a, s * 4.01, 0.08, z, 0.35, 0.42, 1.48, rock())
      if (j % 2 === 0) {
        box(a, s * 4.02, 0.49, z, 0.41, 0.97, 0.51, rock())
        cyl(a, s * 4.02, 1.07, z, 0.09, 0.34, rock(), 5, 0.35)
      }
    }
    bar(a, V(s * 4.03, 0.77, 3), V(s * 4.03, 0.77, 51), 0.16, rock(), 8)
    for (let i = 0; i < 10; i++) {
      let x = s * (11 + rnd() * 19),
        z = -2 + rnd() * 24
      let h = 6 + rnd() * 9
      palm(a, x, -0.22, z, h, true)
      ao(a, x, z, 7, 7, -0.209)
      obstacles.push([x, z, 0.46, 0.46])
    }
    for (let i = 0; i < 85; i++) {
      let x = s * (28 + rnd() * 68),
        z = rnd() * 123 - 56,
        h = 4 + rnd() * 9
      cyl(a, x, h * 0.33, z, 0.4, h * 0.69, dark, 7)
      ball(
        a,
        x,
        h * 0.77,
        z,
        3 + rnd() * 4,
        h * 0.43,
        3 + rnd() * 4,
        choice(['#416231', '#739034', '#265435', '#598038']),
        1,
      )
    }
    for (let j = 0; j < 36; j++) {
      let x = s * (4.8 + rnd() * 18),
        z = rnd() * 22 + 25
      cyl(a, x, -0.081, z, 0.19 + rnd() * 0.37, 0.026, '#548439', 8)
      if (j % 3 === 0)
        for (let k = 0; k < 7; k++)
          ball(a, x + 0.12 * Math.sin(k), 0.045, z + 0.12 * Math.cos(k), 0.1, 0.147, 0.086, '#ffb4ab')
    }
  }
  for (let i = 0; i < 88; i++)
    ball(
      a,
      rnd() * 158 - 79,
      0,
      -65 + rnd() * 18,
      5,
      4 + rnd() * 13,
      6,
      choice(['#32573a', '#426e3f', '#69804a']),
      1,
    )
  let stamp = group(scene, 0, 1.4, 5)
  for (let i of [-1, 1]) {
    cyl(a, i * 1.95, 0.56, 5, 0.39, 1.49, rock(), 8)
    cyl(a, i * 1.95, 1.35, 5, 0.52, 0.18, edge, 8)
    obstacles.push([i * 1.95, 5, 0.44, 0.44])
  }
  cyl(stamp, 0, 0, 0, 0.48, 0.126, '#ffc94e', 20).rotation.x = pi / 2
  cyl(stamp, 0, 0, 0.071, 0.39, 0.03, '#c67726', 20).rotation.x = pi / 2
  for (let j = -2; j <= 2; j++) {
    let h = 0.38 - Math.abs(j) * 0.084
    box(stamp, j * 0.109, -0.15 + h * 0.5, 0.103, 0.08, h, 0.065, flat('#ffe585'))
  }
  box(stamp, 0, -0.18, 0.108, 0.56, 0.07, 0.06, flat('#ffe585'))
  batch(a)
  return {
    scene,
    bg,
    stamp,
    obstacles,
    bounds: [-29, 29, -3.65, 50.6],
    update(t) {
      stamp.rotation.y = t * 1.5
      stamp.position.y = 1.43 + Math.sin(t * 2) * 0.08
    },
  }
}
