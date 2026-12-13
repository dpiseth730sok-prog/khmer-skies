import { T, V, pi, box, group, ball, bar, cyl, obj, batch, panel, texture, flat } from './kit.js'
export function aircraft(p, flying = false) {
  const jet = group(p),
    white = '#f9faf5',
    blue = '#12336d',
    red = '#e63b42',
    gold = '#f7bd44',
    dark = '#132941'
  const shell = group(jet)
  const sections = [
    [-16, 0.08, -0.46],
    [-15.62, 0.76, -0.32],
    [-14.6, 1.38, -0.17],
    [-13.3, 1.73, -0.05],
    [-11.7, 1.84, 0],
    [8.7, 1.84, 0],
    [11.6, 1.52, 0.23],
    [14.8, 0.78, 0.8],
    [17, 0.16, 1.14],
  ]
  const lathe = new T.LatheGeometry(
    sections.map(([s, r]) => new T.Vector2(r, s)),
    32,
  )
  lathe.rotateX(pi / 2)
  let pt = lathe.attributes.position
  for (let i = 0; i < pt.count; i++) pt.setY(i, pt.getY(i) + sections[i % sections.length][2])
  lathe.computeVertexNormals()
  obj(shell, lathe, white, 0, 0, 0)
  for (let i of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      if (j === 13 || j === 14) continue
      ball(shell, i * 1.805, 0.32, -10.55 + j * 0.62, 0.07, 0.211, 0.144, dark, 1)
    }
    for (let j of [-11.55, 9.65]) {
      box(shell, i * 1.796, 0.01, j, 0.05, 1.84, 0.92, '#98aabb')
      box(shell, i * 1.833, 0.01, j, 0.04, 1.77, 0.84, white)
      ball(shell, i * 1.868, 0.34, j, 0.035, 0.21, 0.14, dark, 1)
    }
    for (let j = 0; j < 4; j++) {
      let a = (j + 0.4) * 0.375
      let wind = ball(
        shell,
        i * Math.sin(a) * 1.36,
        0.52,
        -13.6 - 1.22 * Math.cos(a),
        0.52,
        0.32,
        0.22,
        dark,
        1,
      )
      wind.rotation.y = -i * a
    }
    box(shell, i * 1.646, -0.83, -1, 0.05, 0.15, 20, red)
    box(shell, i * 1.48, -1.07, -1, 0.05, 0.25, 20, blue)
    bar(shell, V(0, -0.46, -2.1), V(i * 15, 0.05, 5.3), 0.23, white, 8)
    function foil(points, y, height, col) {
      let s = new T.Shape()
      points.forEach(([x, z], j) => s[j ? 'lineTo' : 'moveTo'](i * x, -z))
      s.closePath()
      let g = new T.ExtrudeGeometry(s, { depth: height, bevelEnabled: false })
      g.rotateX(-pi / 2)
      return obj(shell, g, col, 0, y, 0)
    }
    foil(
      [
        [0.5, -3.8],
        [15.7, 4.5],
        [15.7, 5.8],
        [5, 3],
        [0.5, 3.5],
      ],
      -0.64,
      0.28,
      white,
    )
    foil(
      [
        [0, 11],
        [6.9, 15.6],
        [6.9, 16.8],
        [0, 15.1],
      ],
      0.78,
      0.2,
      white,
    )
    if (flying) {
      box(shell, 15.67 * i, 0.11, 5.16, 0.17, 1.78, 1.34, blue).rotation.x = 0.34
      box(shell, 15.67 * i, 0.65, 5.36, 0.18, 0.28, 1.32, red).rotation.x = 0.34
      ball(shell, i * 15.8, 0.96, 5.22, 0.13, 0.13, 0.13, flat(i === 1 ? '#13ff93' : '#ff3220'))
    }
    let g = group(shell, i * 5.25, -1.42, -1.69)
    cyl(g, 0, 0, 0, 1.05, 3.4, blue, 24, 0.86).rotation.x = -pi / 2
    cyl(g, 0, 0, -1.75, 1.07, 0.27, white, 24).rotation.x = pi / 2
    cyl(g, 0, 0, -1.9, 0.93, 0.1, '#1d2431', 24).rotation.x = pi / 2
    ball(g, 0, 0, -1.95, 0.26, 0.26, 0.13, '#8697ac', 1)
    box(g, 0, 1.08, 0.64, 0.42, 0.96, 2.4, '#9faeba')
    if (!flying) {
      for (let [x, z] of [
        [0.24, -11],
        [2.9, 2.3],
      ]) {
        bar(shell, V(i * x, -0.4, z), V(x * i, -3, z), 0.125, '#7d8d95')
        cyl(shell, i * x, -3, z, 0.54, 0.61, '#222532', 14).rotation.z = pi / 2
        cyl(shell, i * x, -3, z, 0.26, 0.64, '#a3afae').rotation.z = pi / 2
      }
    }
  }
  let shape = new T.Shape()
  shape.moveTo(0, 1)
  shape.lineTo(4.65, 7.4)
  shape.lineTo(6.65, 7.4)
  shape.lineTo(7.5, 0.95)
  shape.closePath()
  let fin = new T.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false })
  fin.rotateY(-pi / 2)
  obj(shell, fin, blue, 0.125, 0, 9)
  box(shell, 0, 6.86, 14.54, 0.28, 0.54, 2.36, red)
  for (let side of [-1, 1])
    for (let j = -2; j <= 2; j++)
      ball(
        shell,
        0.15 * side,
        4.1 + 0.62 * Math.cos(j * 0.62),
        13.76 + 0.6 * Math.sin(j * 0.62),
        0.05,
        0.87,
        0.25,
        gold,
        1,
      ).rotation.x = j * 0.57
  const logo = texture(1024, 128, (c, w, h) => {
    c.fillStyle = '#153874'
    c.font = 'italic 800 94px Manrope,Arial'
    c.textAlign = 'center'
    c.fillText('Khmer Skies', w / 2, 102)
    c.fillStyle = '#dc2f39'
    c.fillRect(147, 32, 78, 17)
    c.fillRect(169, 60, 61, 11)
  })
  for (let i of [1, -1]) panel(shell, i * 1.59, 0.981, -5, 10, 1.1, logo, (i * pi) / 2)
  batch(shell)
  return jet
}
