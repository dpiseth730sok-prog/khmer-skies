import {
  T,
  V,
  pi,
  clamp,
  rnd,
  choice,
  group,
  obj,
  box,
  soft,
  ball,
  bar,
  cyl,
  flat,
  texture,
  panel,
  ao,
  batch,
  light,
} from './kit.js'
const { sin, cos, abs, max, exp } = Math
const smooth = T.MathUtils.smoothstep
const trail = (z) => 1.82 * sin((z - 9) * -0.246) + 0.37 * sin((z - 9) * 0.72)
const pathWidth = (z) => 0.82 + 0.14 * sin(0.58 * z) + 0.87 * exp(-((z - 8) ** 2) / 10)
function height(x, z) {
  const camp = smooth(Math.hypot(x, (z - 8) * 0.81), 4, 11)
  const edge = max(0, Math.hypot((x - 1.8 * sin(z * 0.23)) * 0.95, max(0, -z - 18, z - 15)) - 5)
  return (
    camp *
    (0.32 * sin(0.37 * x + 0.16 * z) +
      0.18 * cos(0.62 * z - 0.24 * x) +
      2.18 * smooth(-z, 1, 20) -
      edge ** 1.45 * 0.15 +
      0.21 * cos(x * 0.95) * sin(z * 0.67) * smooth(abs(x), 2, 8))
  )
}

// Build the mountain silhouettes around the entire horizon. Nearer slopes
// have deeper shadows, finer tree lines and less mist along the crest.
function sunrise(scene) {
  const bg = obj(
    scene,
    new T.SphereGeometry(1750, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `
 varying vec3 dir;
 float hash(vec2 p){vec3 h=fract(p.xyx*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){
 vec3 n=normalize(dir);float y=n.y;
 float d=distance(n,normalize(vec3(.275,.23,-1.)));
 vec3 c=mix(vec3(1.,.66,.47),vec3(1.,.88,.72),smoothstep(.08,.26,y));
 c=mix(c,vec3(.43,.77,.89),smoothstep(.17,.53,y));
 c=mix(c,vec3(.15,.43,.73),smoothstep(.46,1.,y));
 vec2 p=n.xz/max(.09,y)*vec2(2.,5.);
 float cloud=noise(p)*.55+.25*noise(2.55*p)+.13*noise(5.*p)+.07*noise(11.*p);
 c=mix(c,vec3(1.,.93,.84),smoothstep(.56,.79,cloud)*smoothstep(.15,.36,y)*.79);
 c+=vec3(.27,.16,.03)*exp(-d*3.)+vec3(.26,.23,.09)*exp(-d*13.);
 c=mix(c,vec3(1.,1.,.92),1.-smoothstep(.045,.047,d));
 vec2 uv=normalize(n.xz);
 for(int i=0;i<6;i++){
 float f=float(i);vec2 q=uv*(4.+f*.4)+f*28.45;
 float a=noise(q)*.16+noise(q*2.1)*.067+noise(q*5.2)*.028+noise(q*13.)*.013+noise(q*37.)*.006+noise(q*117.)*.004;
 float h=.034+a-.042*f-.05*exp(-d*3.);
 vec3 tint=mix(vec3(.77,.60,.58),vec3(.055,.255,.29),f*.2);
 tint+=vec3(.3,.19,.07)*exp(-d*3.7);
 tint=mix(tint,vec3(1.,.88,.73),.46*smoothstep(.01,.125,.85*(.155-.042*f-y)+.15*(h-y)));
 c=mix(c,tint,smoothstep(-.001,.001,h-y));
 }
 gl_FragColor=vec4(c,1.);
 }`,
    }),
    0,
    0,
    0,
  )
  return bg
}
function terrain(parent) {
  const colors = [],
    positions = [],
    inds = []
  let w = 238,
    d = 294
  const dirt = new T.Color('#d69459'),
    gold = new T.Color('#dbc053'),
    grass = new T.Color('#7eaa3d')
  for (let j = 0; j <= d; j++)
    for (let i = 0; i <= w; i++) {
      let x = (i - w / 2) * 0.25 + 0.14 * (rnd() - 0.5),
        z = (j - d / 2) * 0.25 - 2 + 0.14 * (rnd() - 0.5),
        y = height(x, z)
      let edge = abs(x - trail(z)) - pathWidth(z),
        patch = sin(0.7 * x + z * 0.59) + cos(x * 0.88 - z * 0.28) + 0.65 * sin(z * 1.4 + x * 0.77)
      let c = grass.clone().lerp(gold, clamp(0.43 + patch * 0.166 + 0.1 * rnd(), 0, 1))
      c.lerp(dirt, 1 - smooth(edge + rnd() * 0.24, -0.06, 0.25))
      c.multiplyScalar((0.82 + 0.25 * rnd()) * (1 - smooth(abs(x), 6, 20) * 0.5))
      positions.push(x, y - 0.01, z)
      colors.push(...c)
      let k = j * (w + 1) + i
      if (i * j) inds.push(k - w - 2, k - 1, k, k - w - 2, k, k - w - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(inds)
  g.computeVertexNormals()
  obj(
    parent,
    g,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    0,
    0,
    0,
  ).receiveShadow = true
}
function meadow(scene) {
  let pts = [],
    colors = []
  for (let j = 0; j < 33500; j++) {
    let x = rnd() * 29 - 14.5,
      z = rnd() * 49 - 28
    let edge = abs(x - trail(z)) - pathWidth(z)
    if (edge < 0.1 + rnd() * 0.25) continue
    let growth = (0.14 + 0.21 * rnd()) * (0.75 + 0.35 * sin(2 * x + z) + 0.18 * cos(z * 1.53 - x))
    let y = height(x, z) - 0.035
    let tone = new T.Color(choice(['#a1bc35', '#f3c24b', '#87b237', '#c8c745', '#f9d568']))
    for (let i = 0; i < 4; i++) {
      let a = i * 2.4 + j,
        h = growth * (0.5 + 0.72 * rnd()),
        u = x + cos(a) * 0.085,
        v = z + sin(a) * 0.085,
        dx = 0.034 * cos(a),
        dz = 0.034 * sin(a)
      pts.push(
        u - dx,
        y,
        v - dz,
        u + dx,
        y,
        v + dz,
        u + h * (0.4 + sin(a) * 0.43),
        y + h,
        v + h * 0.36 * cos(a),
      )
      colors.push(...tone.clone().multiplyScalar(0.34), ...tone.clone().multiplyScalar(0.45), ...tone)
    }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const breeze = { value: 0 }
  let mat = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (s) => {
    s.uniforms.breeze = breeze
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
 vec3 transformed=position;
 if(gl_VertexID%3==2) transformed.x+=.052*sin(position.x*2.+position.z-3.3*breeze);
 `,
      )
  }
  obj(scene, geo, mat, 0, 0, 0)
  return breeze
}
function tree(g, x, z, h) {
  let a = group(g, x, height(x, z) - 0.34, z)
  let trunk = '#59402d'
  let fork = V(h * 0.06, h * 0.48, 0)
  bar(a, V(), fork, h * 0.044, trunk, 7, h * 0.075)
  for (let i = 0; i < 6; i++) {
    let t = i * 2.4,
      r = i ? h * 0.36 : 0
    let tip = V(cos(t) * r, h * (i ? 0.59 + rnd() * 0.17 : 0.91), sin(t) * r)
    bar(a, fork, tip, h * 0.017, trunk, 7, h * 0.032)
    for (let k = 0; k < (abs(x) > 10 ? 3 : 7); k++) {
      let o = k * 2.4,
        b = h * (0.14 + 0.092 * rnd())
      ball(
        a,
        tip.x + cos(o) * b * 0.8,
        tip.y + h * rnd() * 0.15,
        tip.z + sin(o) * b * 0.8,
        b * 1.3,
        b * 0.87,
        b * 1.2,
        choice(['#386443', '#759036', '#568034', '#8ea33b', '#456d33']),
        abs(x) > 10 ? 0 : 1,
      )
    }
  }
}
function campsite(g, x, z, color, angle) {
  let a = group(g, x, height(x, z), z)
  a.rotation.y = angle
  const radius = 1.64
  const flysheet = obj(a, new T.SphereGeometry(radius, 18, 8, 0, pi * 2, 0, pi * 0.54), color, 0, 0, 0)
  flysheet.scale.z = 1.23
  cyl(a, 0, 0, 0, radius, 0.19, '#204147', 18).scale.z = 1.23
  for (let s of [-1, 1]) {
    let prev
    for (let j = 0; j <= 20; j++) {
      let t = (pi * j) / 20,
        b = V(1.22 * cos(t), 1.675 * sin(t), s * 1.43 * cos(t))
      if (j) bar(a, prev, b, 0.032, '#403636')
      prev = b
    }
    bar(a, V(1.1 * s, 0.98, 0.71), V(s * 2.06, 0.03, 1.73), 0.011, '#fff2a2')
    cyl(a, s * 2.06, 0.05, 1.73, 0.043, 0.26, '#5c3b31')
  }
  for (let i = 0; i < 2; i++) {
    const hood = obj(
      a,
      new T.SphereGeometry(
        1.665 + i * 0.012,
        18,
        10,
        -0.56 + i * 0.095,
        1.12 - i * 0.19,
        0.69 + i * 0.125,
        0.88 - i * 0.125,
      ),
      i ? '#203343' : '#f9dd81',
      0,
      0,
      0,
    )
    hood.scale.z = 1.23
  }
  ao(a, 0, 0, 5, 5, 0.045, 0.64)
}
function station(g, scene) {
  let x = -1.59,
    z = 7.48
  let a = group(g, x, 0, z)
  a.rotation.y = 0.17
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) box(a, s * 0.78, 0.43, 0.34 * t, 0.096, 0.91, 0.096, '#673e29')
    box(a, s * 0.78, 0.71, 0, 0.14, 0.14, 1, '#664027')
  }
  for (let i = -2; i <= 2; i++)
    box(a, 0, 0.905, 0.196 * i, 2, 0.115, 0.188, i % 2 ? '#ad6940' : '#bd7944')
  ao(a, 0, 0, 2.95, 1.76)
  // Enamel mug and a small lantern beside the map.
  cyl(a, 0.71, 1.059, 0.16, 0.085, 0.19, '#ebede2')
  cyl(a, 0.71, 1.155, 0.16, 0.076, 0.004, '#6b3a20')
  obj(a, new T.TorusGeometry(0.056, 0.014, 6, 12), '#efeee2', 0.806, 1.064, 0.16)
  for (let i of [0, 0.32]) cyl(a, -0.75, 1.016 + i, -0.14, 0.135, 0.097, '#204849')
  cyl(a, -0.75, 1.16, -0.14, 0.109, 0.28, flat('#ffe3a0'))
  for (let i of [-1, 1]) cyl(a, -0.75 + i * 0.111, 1.17, -0.14, 0.013, 0.36, '#344842')
  obj(a, new T.TorusGeometry(0.12, 0.012, 6, 16, pi), '#263648', -0.75, 1.38, -0.14)
  let m = group(scene, x, 1.4, z)
  const art = texture(768, 510, (c, w, h) => {
    c.fillStyle = '#fff2c9'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#a0c768'
    c.fillRect(24, 24, w - 48, h - 48)
    c.strokeStyle = '#67bfca'
    c.lineWidth = 72
    c.beginPath()
    c.moveTo(10, 180)
    c.bezierCurveTo(340, 410, 490, 14, 750, 270)
    c.stroke()
    for (let i = 0; i < 26; i++) {
      let x = rnd() * 670 + 40,
        y = rnd() * 365 + 105
      c.fillStyle = '#39785a'
      c.beginPath()
      c.moveTo(x, y - 28)
      c.lineTo(x - 24, y)
      c.lineTo(x + 24, y)
      c.fill()
    }
    c.lineWidth = 13
    c.strokeStyle = '#fff5ca'
    c.setLineDash([21, 12])
    c.beginPath()
    c.moveTo(104, 413)
    c.bezierCurveTo(480, 450, 216, 80, 574, 156)
    c.stroke()
    c.fillStyle = '#e95131'
    c.beginPath()
    c.arc(574, 127, 60, 0, pi * 2)
    c.lineTo(574, 238)
    c.fill()
    c.fillStyle = '#fff9d8'
    c.beginPath()
    c.arc(574, 127, 22, 0, pi * 2)
    c.fill()
    for (let i = 1; i < 3; i++) {
      c.fillStyle = '#60462b42'
      c.fillRect(256 * i, 0, 9, h)
    }
  })
  let chart = panel(m, 0, 0, 0, 0.89, 0.59, art)
  chart.material.side = T.DoubleSide
  m.rotation.x = -0.18
  return m
}
function pack(scene) {
  let b = group(scene, 2.57, height(2.57, 7.24), 7.24)
  ao(b, 0, 0, 1.55, 1.05, 0.018, 0.84)
  let band = '#243f49'
  soft(b, 0, 0.43, 0, 0.68, 0.88, 0.42, 0.115, '#ef5b21')
  soft(b, 0, 0.29, 0.237, 0.47, 0.37, 0.17, 0.061, '#ff942f')
  soft(b, 0, 0.71, 0.14, 0.69, 0.25, 0.32, 0.07, '#ff8727')
  for (let s of [-1, 1]) {
    soft(b, s * 0.32, 0.26, 0, 0.19, 0.46, 0.32, 0.058, band)
    box(b, s * 0.19, 0.68, 0.31, 0.047, 0.32, 0.025, band)
    box(b, s * 0.19, 0.602, 0.327, 0.082, 0.046, 0.022, '#e4c28c')
  }
  bar(b, V(-0.45, 0.94, 0), V(0.45, 0.94, 0), 0.141, '#38949e', 16)
  for (let s of [-1, 1]) bar(b, V(0.24 * s, 0.94, 0), V(0.31 * s, 0.94, 0), 0.151, band, 16)
  soft(b, 0, 0.32, 0.327, 0.105, 0.105, 0.016, 0.008, '#fff3c9').rotation.z = pi * 0.25
  b.traverse((child) => {
    child.castShadow = false
  })
  return b
}
function trailSign(g, x, z) {
  let a = group(g, x, height(x, z), z)
  a.rotation.y = -0.28
  for (let s of [-1, 1]) box(a, s * 0.76, 0.94, 0, 0.134, 2.12, 0.14, '#6b422c')
  soft(a, 0, 1.66, 0.09, 2.24, 0.96, 0.144, 0.061, '#70402a')
  panel(
    a,
    0,
    1.66,
    0.164,
    2.18,
    0.89,
    texture(1024, 416, (c, w, h) => {
      c.fillStyle = '#184448'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#efc478'
      c.lineWidth = 6
      c.strokeRect(14, 14, w - 28, h - 28)
      c.fillStyle = '#fff6d8'
      c.textAlign = 'center'
      c.font = '600 154px Khmer'
      c.fillText('ខ្នងផ្សារ', w / 2, 207)
      c.font = '800 64px Manrope'
      c.letterSpacing = '10px'
      c.fillStyle = '#ffce72'
      c.fillText('KHNONG PHSAR', w / 2, 335)
    }),
  )
  for (let i of [-1, 1])
    for (let j of [-1, 1]) ball(a, i * 1.011, 1.66 + j * 0.38, 0.168, 0.023, 0.023, 0.017, '#efc478')
}
function flag(scene, g, v) {
  let { x, y, z } = v
  cyl(g, x, y + 2.04, z, 0.045, 4.22, '#684631')
  ball(g, x, y + 4.2, z, 0.081, 0.081, 0.081, '#ffd066', 1)
  let cloth = texture(512, 320, (c, w, h) => {
    c.fillStyle = '#113c9d'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#dd173b'
    c.fillRect(0, 80, w, 160)
    c.fillStyle = '#fff8eb'
    for (let j = 0; j < 4; j++) c.fillRect(140 + j * 5, 221 - j * 7, 232 - j * 10, 6)
    c.fillRect(162, 178, 188, 22)
    for (let i of [-1, 0, 1]) {
      let u = 256 + i * 65
      c.fillRect(u - 21, 153, 42, 45)
      for (let j = 0; j < 10; j++) c.fillRect(u - 21 + j * 2, 155 - j * (i ? 4 : 6), 42 - j * 4, 7)
    }
    c.fillStyle = '#dd173b'
    for (let j = -5; j <= 5; j++) c.fillRect(253 + 16 * j, 186, 6, 13)
  })
  let fabric = new T.PlaneGeometry(1.84, 1.15, 18, 5)
  let banner = obj(
    scene,
    fabric,
    new T.MeshBasicMaterial({ map: cloth, side: T.DoubleSide }),
    x + 0.92,
    y + 3.54,
    z,
  )
  banner.frustumCulled = false
  let p = fabric.attributes.position
  return {
    banner,
    animate(t) {
      for (let i = 0; i < p.count; i++) {
        let u = p.getX(i) + 0.92
        p.setZ(i, u * (0.085 * sin(u * 6 - 5 * t) + 0.12 * sin(2.3 * t)))
        p.setY(i, (0.5 - Math.floor(i / 19) / 5) * 1.15 + u * (0.055 * sin(u * 4 - 3 * t) - 0.074))
      }
      p.needsUpdate = true
    },
  }
}
export function ridge() {
  const scene = new T.Scene(),
    g = group(scene),
    bg = sunrise(scene)
  const sun = light(scene, 32)
  sun.position.set(32, 27, -66)
  sun.intensity = 2.75
  scene.fog = new T.FogExp2('#ffd9ab', 0.011)
  terrain(scene)
  const wind = meadow(scene)
  const obstacles = [
    [-1.59, 7.48, 1.05, 0.61],
    [3.42, 5.21, 1.13, 0.39],
  ]
  for (let [x, z, r] of [
    [-6.89, 4.94, 0.79],
    [-7, 10, 0.9],
    [7.25, 7.2, 1.19],
  ]) {
    tree(g, x, z, r * 6.6)
    obstacles.push([x, z, 0.32, 0.32])
  }
  for (let i = 0; i < 165; i++) {
    let x = (rnd() > 0.5 ? 1 : -1) * (11 + rnd() * 15),
      z = rnd() * 54 - 30
    tree(g, x, z, 2.3 + 3.9 * rnd())
  }
  for (let i = 0; i < 670; i++) {
    let z = rnd() * 47 - 25,
      x = trail(z) + (rnd() > 0.5 ? 1 : -1) * (pathWidth(z) + rnd() ** 3 * 6.2 - 0.22)
    let s = 0.03 + rnd() ** 3 * 0.119
    if (abs(x) > 4.5 && rnd() < 0.15) s = 0.37 + rnd() * 0.76
    ball(
      g,
      x,
      height(x, z),
      z,
      s * 1.31,
      s * 0.7,
      s,
      choice(['#a86e4c', '#d8a46c', '#945736', '#856451']),
      0,
    ).rotation.y = rnd() * pi
    if (s > 0.35) obstacles.push([x, z, s * 0.89, s * 0.89])
  }
  for (let i = 0; i < 370; i++) {
    let z = rnd() * 39 - 22,
      x = trail(z) + (rnd() > 0.5 ? 1 : -1) * (pathWidth(z) + 0.29 + 4 * rnd())
    let y = height(x, z),
      h = 0.24 + rnd() * 0.19
    cyl(g, x, y + h * 0.42, z, 0.009, h * 1.25, '#639236', 4)
    ball(g, x, y + h, z, 0.049, 0.045, 0.049, choice(['#ffe06b', '#ff8025', '#fff3cf']))
  }
  campsite(g, -4.36, 6.17, '#ff8b1c', 0.89)
  campsite(g, -5.46, 1.53, '#38a397', 1.08)
  obstacles.push([-4.36, 6.17, 1.67, 1.67], [-5.46, 1.53, 1.6, 1.62])
  trailSign(g, 3.42, 5.21)
  let map = station(g, scene),
    bag = pack(scene)
  let viewpoint = V(trail(-19), 0, -19)
  viewpoint.y = height(viewpoint.x, viewpoint.z)
  let wave = flag(scene, g, viewpoint)
  obstacles.push([viewpoint.x, viewpoint.z, 0.08, 0.08])
  for (let j = 0; j < 14; j++) {
    let x = viewpoint.x + rnd() * 1.2 - 0.6,
      z = viewpoint.z + rnd() - 0.5
    ball(g, x, height(x, z), z, 0.24, 0.13 + rnd() * 0.14, 0.19, choice(['#7f4a2c', '#956647']))
  }
  const birds = []
  for (let j = 0; j < 9; j++) {
    const a = group(scene)
    for (let s of [-1, 1]) box(a, s * 0.35, 0, 0, 0.74, 0.062, 0.19, flat('#533e39'))
    birds.push(a)
  }
  batch(g)
  return {
    scene,
    bg,
    height,
    map,
    bag,
    viewpoint,
    banner: wave.banner,
    trail,
    obstacles,
    bounds: [-8.25, 8.25, -23, 17],
    update(t) {
      wind.value = t
      wave.animate(t)
      map.rotation.y = 0.27 + 0.3 * sin(t * 1.8)
      map.position.y = 1.41 + 0.073 * sin(2.7 * t)
      birds.forEach((a, i) => {
        let angle = i * 0.058 + t * 0.079 - 0.48
        a.position.set(sin(angle) * 63, 14 + sin(i * 26) * 1.73 + cos(t * 0.61), -cos(angle) * 63)
        a.rotation.y = -angle
        a.children.forEach((wing, j) => {
          wing.rotation.z = (j ? 1 : -1) * (0.24 + sin(t * 3.1 + i * 1.8) * 0.32)
          wing.position.y = abs(wing.scale.x) * 0.5 * sin(wing.rotation.z) * (j ? 1 : -1)
        })
      })
    },
  }
}
