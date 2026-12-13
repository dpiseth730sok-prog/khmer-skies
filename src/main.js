import { T, pi, V, clamp } from './kit.js'
import { route } from './routes.js'
import { ridge } from './ridge.js'
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const canvas = renderer.domElement
document.body.prepend(canvas)
const cam = new T.PerspectiveCamera(65, 1, 0.035, 2200)
function resize() {
  cam.aspect = innerWidth / innerHeight
  cam.fov = cam.aspect < 1 ? 82 : 66
  cam.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
}
addEventListener('resize', resize)
resize()
await Promise.all([document.fonts.load('800 32px Manrope'), document.fonts.load('600 32px Khmer')])
import { angkor } from './angkor.js'
import { flight } from './flight.js'
import { icon, mount, $ } from './ui.js'
import { ambience, tone, toggleSound } from './audio.js'
import { installWorldTaste } from './world-taste-hook.js'
mount()
const camp = ridge(),
  params = new URLSearchParams(location.search)
let fly,
  wat,
  world = camp,
  mode = 0,
  hasMap = false,
  carrying = false,
  stamped = false,
  stage = 0,
  look = -0.06,
  yaw = 0,
  keys = new Set(),
  time = 0,
  step = 0,
  scale = 1,
  shot = false,
  walkTo = null,
  speedWalk = false,
  joyX = 0,
  joyY = 0,
  boost = false
const player = V(0, 1.72, 12),
  vel = new T.Vector2(),
  cursor = new T.Vector2(),
  ray = new T.Raycaster()
cam.rotation.order = 'YXZ'
const mobile = () => matchMedia('(pointer:coarse),(max-width:820px)').matches
const region = ['Khnong Phsar · Cambodia', 'Khnong Phsar → Siem Reap', 'Siem Reap · Cambodia']
const place = ['ខ្នងផ្សារ', 'Khmer Skies', 'Angkor Wat']
const goals = [
  'Pick up the trail map',
  'Hike to the viewpoint',
  'Fly to Siem Reap',
  'Find the Angkor stamp',
  'Explore Angkor Wat',
]
const symbols = ['route', 'mountain', 'plane', 'temple', 'check']
const verbs = ['Pick up trail map', 'Fly to Angkor Wat', 'Boost', 'Collect temple stamp', '']
const bag = camp.bag,
  groundPos = bag.position.clone()
let target = camp.map.position,
  near = '',
  toastId
$('goal').title = 'View journey'
for (let i = -9; i <= 81; i++) {
  let el = document.createElement('i')
  el.style.left = i * 15 + 'px'
  if (i % 3 === 0) el.className = 'big'
  if (i % 9 === 0) {
    let label = document.createElement('span')
    label.style.left = i * 15 + 'px'
    label.textContent = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(((i / 9) % 8) + 8) % 8]
    $('ticks').append(label)
  }
  $('ticks').append(el)
}
function updateUI() {
  $('hud').classList.toggle('flying', mode === 1)
  stage = stamped ? 4 : mode === 2 ? 3 : mode === 1 ? 2 : hasMap ? 1 : 0
  target = [camp.map.position, camp.viewpoint, null, wat?.stamp.position, null][stage]
  $('crest').innerHTML = icon(['mountain', 'plane', 'temple'][mode])
  $('place').lang = mode === 0 ? 'km' : 'en'
  $('place').textContent = place[mode]
  $('region').textContent = region[mode]
  $('symbol').innerHTML = icon(symbols[stage])
  $('glyph').innerHTML = icon(symbols[stage])
  $('task').textContent = goals[stage]
  $('mission').textContent = stamped ? 'Journey complete' : 'Journey  0' + (stage + 1) + ' / 04'
  $('progress').innerHTML = [0, 1, 2, 3]
    .map((i) => '<i class="' + (i <= stage ? 'achieved' : '') + '"></i>')
    .join('')
  $('tips').innerHTML =
    mode === 1
      ? '<span><kbd>A D</kbd> Steer</span><span><kbd>W S</kbd> Climb / dive</span><span><kbd>Shift</kbd> Boost</span>'
      : '<span><kbd>W A S D</kbd> Move</span><span>' +
        icon('mouse') +
        ' Drag to look</span><span><kbd>E</kbd> Interact</span>'
  $('compass').hidden = $('point').hidden = mode === 1
  $('meters').hidden = mode !== 1
  $('bag').classList.toggle('has', hasMap || carrying)
  $('drop').hidden = !carrying || mode !== 0
  $('action').innerHTML = icon(symbols[stage])
  $('action').ariaLabel = verbs[stage] || 'View journey'
  $('marker').hidden = !target
  $('marker').ariaLabel = verbs[stage] || 'Waypoint'
  $('hint').hidden = true
  near = ''
}
function toast(s) {
  clearTimeout(toastId)
  $('toast').textContent = s
  $('toast').hidden = false
  toastId = setTimeout(() => ($('toast').hidden = true), 3200)
}
function success() {
  tone(659)
  tone(831, 0.35, 0.1, 'sine', 0.1)
  tone(990, 0.48, 0.11, 'sine', 0.21)
}
function view() {
  cam.position.copy(player)
  if (mode === 0) cam.position.y += camp.height(player.x, player.z)
  cam.position.y += Math.sin(step * 2) * 0.024 * clamp(vel.length() * 0.3, 0, 1)
  cam.rotation.set(look, yaw, 0, 'YXZ')
  cam.updateMatrixWorld()
}
function onFoot(m) {
  mode = m
  world = m ? (wat ??= angkor()) : camp
  walkTo = null
  cam.near = 0.035
  resize()
  player.set(!m && cam.aspect < 0.7 ? 0.2 : 0, 1.72, m ? 42 : cam.aspect < 0.7 ? 16.8 : 12)
  vel.set(0, 0)
  yaw = 0
  look = m ? 0.116 : -0.06
  view()
  updateUI()
}
function takeoff() {
  stamped = false
  if (wat) wat.stamp.visible = true
  fly ??= flight()
  fly.reset()
  mode = 1
  world = fly
  walkTo = null
  boost = false
  cam.near = 0.16
  resize()
  fly.play(0, 0, 0, false, cam, () => {})
  updateUI()
  success()
  toast(
    mobile()
      ? 'Steer with the joystick · Hold plane to boost'
      : 'W / S to climb or dive · Aim for the gold rings',
  )
}
function arrive() {
  onFoot(2)
  success()
  toast('Welcome to Angkor Wat  ·  ' + fly.state.score + ' / 6 rings')
}
function reset() {
  closeDialog()
  if (fly) fly.reset()
  hasMap = stamped = carrying = false
  camp.map.visible = true
  bag.visible = true
  if (wat) wat.stamp.visible = true
  camp.scene.add(bag)
  bag.position.copy(groundPos)
  bag.scale.setScalar(1)
  bag.rotation.set(0, 0, 0)
  onFoot(0)
  toast('Journey restarted')
}
function distance(v) {
  return Math.hypot(v.x - player.x, v.z - player.z)
}
function valid(x, z) {
  let [l, r, b, f] = world.bounds
  if (x < l || x > r || z < b || z > f) return false
  if (mode === 2 && z > 2.62 && Math.abs(x) > 3.48) return false
  return !world.obstacles.some(([X, Z, w, d]) => Math.abs(x - X) < w + 0.31 && Math.abs(z - Z) < d + 0.31)
}
function carry() {
  if (mode !== 0) return
  walkTo = null
  if (carrying) {
    let u = player.clone()
    for (let j = 0; j < 18; j++) {
      let a = yaw + j * 0.36
      u.set(player.x - 1.22 * Math.sin(a), 0, player.z - 1.22 * Math.cos(a))
      if (valid(u.x, u.z)) break
    }
    camp.scene.add(bag)
    u.y = camp.height(u.x, u.z)
    bag.position.copy(u)
    bag.scale.setScalar(1)
    bag.rotation.set(0, yaw, 0)
    carrying = false
    toast('Backpack dropped')
  } else if (distance(bag.position) < 2.42) {
    camp.scene.add(cam)
    cam.add(bag)
    bag.position.set(Math.min(0.5, cam.aspect * 0.49), -0.66, -0.83)
    bag.rotation.set(0.08, -0.42, -0.16)
    bag.scale.setScalar(0.36)
    carrying = true
    toast(mobile() ? 'Backpack picked up' : 'Backpack picked up · Q to drop')
  } else {
    approach('bag')
    return
  }
  tone(132, 0.2, 0.15, 'triangle')
  updateUI()
  guide()
}
function interact(what = near) {
  if (!$('shade').hidden || mode === 1) return
  if (what === 'bag') {
    carry()
    return
  }
  if (!target) {
    showBag()
    return
  }
  if (distance(target) > 2.41) {
    approach('goal')
    return
  }
  walkTo = null
  if (stage === 0) {
    hasMap = true
    camp.map.visible = false
    toast('Map collected · Follow the trail to the flag')
    success()
    updateUI()
  } else if (stage === 1) {
    if (carrying) bag.visible = false
    takeoff()
  } else if (stage === 3) {
    stamped = true
    wat.stamp.visible = false
    success()
    updateUI()
    showBag()
  }
}
function approach(type) {
  let v = type === 'bag' ? bag.position : target
  if (!v) return
  if (distance(v) <= 2.41) {
    interact(type)
    return
  }
  // From camp, follow the bends in the footpath. Free walkers and backpack
  // pickups can start anywhere and use the collision-aware route instead.
  let pts = route(player, v, valid)
  if (stage === 1 && type === 'goal' && player.z > 5) {
    const entry = V(camp.trail(4), 0, 4)
    pts = route(player, entry, valid)
    for (let z = 2; z > v.z; z -= 2) pts.push([camp.trail(z), z])
    pts.push([v.x, v.z])
  }
  walkTo = { type, pts, wait: 0 }
  vel.set(0, 0)
}
function typeTarget(type) {
  return type === 'bag' ? bag.position : target
}
function move(dt, dx, dz) {
  if (dx || dz) walkTo = null
  if (walkTo) {
    let goal = walkTo.pts[0] || [typeTarget(walkTo.type).x, typeTarget(walkTo.type).z],
      x = goal[0] - player.x,
      z = goal[1] - player.z,
      d = Math.hypot(x, z)
    if (distance(typeTarget(walkTo.type)) <= 2.21) {
      let type = walkTo.type
      walkTo = null
      interact(type)
      return
    }
    if (d < 0.26) {
      walkTo.pts.shift()
      vel.set(0, 0)
      return
    }
    const aim = stage === 1 && walkTo.type === 'goal' && walkTo.pts.length > 2 ? walkTo.pts[2] : goal
    let a = Math.atan2(player.x - aim[0], player.z - aim[1]),
      delta = Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw))
    yaw += delta * (1 - Math.exp(-dt * 8))
    look = T.MathUtils.damp(look, 0.015, 4, dt)
  }
  let speed = speedWalk ? 6.2 : walkTo ? 4.95 : 3.85
  let v = walkTo
    ? new T.Vector2(walkTo.pts[0][0] - player.x, walkTo.pts[0][1] - player.z).normalize()
    : new T.Vector2(dx, dz).clampLength(0, 1).rotateAround(new T.Vector2(), -yaw)
  vel.lerp(v.multiplyScalar(speed), 1 - Math.exp(-dt * 13))
  if (walkTo && walkTo.pts.length > 1)
    vel.setLength(
      Math.min(
        vel.length(),
        Math.hypot(walkTo.pts[0][0] - player.x, walkTo.pts[0][1] - player.z) / Math.max(0.001, dt),
      ),
    )
  let prev = player.clone(),
    n = Math.max(1, Math.ceil((vel.length() * dt) / 0.14))
  for (let j = 0; j < n; j++) {
    let x = player.x + (vel.x * dt) / n,
      z = player.z + (vel.y * dt) / n
    if (valid(x, player.z)) player.x = x
    if (valid(player.x, z)) player.z = z
  }
  if (walkTo) {
    walkTo.wait = prev.distanceTo(player) < 0.007 ? walkTo.wait + dt : 0
    if (walkTo.wait > 0.45) {
      walkTo = null
      toast('Path blocked · Walk around the obstacle')
    }
  }
  let before = Math.floor(step / pi)
  step += prev.distanceTo(player) * 4.1
  view()
  return before !== Math.floor(step / pi)
}
function guide() {
  let angle = ((((-yaw * 180) / pi) % 360) + 360) % 360
  $('ticks').style.transform = 'translateX(' + -angle * 3 + 'px)'
  const d = target ? distance(target) : Infinity
  let bagNear =
    mode === 0 && !carrying && distance(bag.position) < 2.41 && (distance(bag.position) < d || d > 2.41)
  let action = bagNear ? 'bag' : d <= 2.41 ? 'goal' : ''
  if (near !== action) {
    near = action
    $('hint').hidden = !near
    let label = bagNear ? 'Pick up backpack' : verbs[stage]
    $('hint').innerHTML = (mobile() ? '' : '<kbd>E</kbd>') + label
    $('action').innerHTML = icon(bagNear ? 'bag' : symbols[stage])
  }
  if (!target) return
  const mark = $('marker'),
    v = target.clone()
  v.y = mode === 2 ? 3.16 : target.y + (hasMap ? 1.92 : 0.86)
  let p = v.clone().project(cam),
    behind = p.z > 1
  let x = (0.5 + p.x * 0.5) * innerWidth,
    y = (0.5 - p.y * 0.5) * innerHeight
  if (!hasMap) y = Math.min(y, (0.5 - target.clone().project(cam).y * 0.5) * innerHeight - 76)
  if (behind) {
    x = p.x > 0 ? 0 : innerWidth
    y = innerHeight * 0.5
  }
  let edge = x < 50 || x > innerWidth - 50 || behind
  mark.classList.toggle('edge', edge)
  mark.style.left = clamp(x, 44, innerWidth - 44) + 'px'
  mark.style.top = clamp(y, 123, innerHeight - 126) + 'px'
  $('distance').textContent = edge
    ? (x < innerWidth / 2 ? '◀  ' : '') + Math.ceil(d) + ' m' + (x > innerWidth / 2 ? '  ▶' : '')
    : Math.ceil(d) + ' m'
  mark.hidden = near === 'goal'
}
function clearInput() {
  keys.clear()
  joyX = joyY = 0
  boost = false
  $('stick').style.transform = 'none'
  drag = null
}
function closeDialog() {
  $('shade').hidden = true
  clearInput()
}
function dialog(content) {
  clearInput()
  walkTo = null
  $('shade').hidden = false
  $('content').innerHTML = content
  $('content')
    .querySelectorAll('[data-do]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          let f = b.dataset.do
          closeDialog()
          if (f === 'start') reset()
          if (f === 'fly') takeoff()
          if (f === 'arrive') arrive()
          if (f === 'goal') approach('goal')
        }),
    )
}
const button = (act, s, secondary = false) =>
  '<button class="go ' + (secondary ? 'secondary' : '') + '" data-do="' + act + '">' + s + '</button>'
function showBag() {
  dialog(
    '<small>Khmer Skies · Travel bag</small><h2>' +
      (stamped ? 'Journey complete' : 'Your journey') +
      '</h2>' +
      (hasMap
        ? '<div class="pass"><b>Khnong Phsar ' +
          icon('plane') +
          ' Angkor Wat</b>CAMBODIA &nbsp; / &nbsp; SCENIC FLIGHT</div>'
        : '<p>Find the map on the camp table, then hike to the Cambodian flag to start your flight.</p>') +
      [
        ['route', 'Trail map', hasMap ? 'Collected' : 'At camp'],
        ['bag', 'Hiking backpack', carrying ? (mode === 0 ? 'Carrying' : 'On board') : 'Optional'],
        ['ring', 'Flight rings', (fly && hasMap ? fly.state.score : 0) + ' / 6'],
        ['temple', 'Angkor Wat stamp', stamped ? 'Collected' : 'At temple'],
      ]
        .map(([i, l, v]) => '<div class="row">' + icon(i) + l + '<b>' + v + '</b></div>')
        .join('') +
      (mode === 1
        ? button('resume', 'Continue flying') + button('arrive', 'Skip to Angkor Wat', true)
        : button(target ? 'goal' : 'resume', target ? 'Walk to waypoint' : 'Keep exploring')) +
      (mode === 2 ? button('fly', 'Fly again', true) : '') +
      button('start', 'Restart at Khnong Phsar', true),
  )
}
function help() {
  dialog(
    '<small>Khmer Skies · Field guide</small><h2>How to play</h2><p>Travel from Khnong Phsar to Angkor Wat on a fictional sightseeing route. Select a gold marker to walk to it automatically.</p><div class="row">' +
      icon('mouse') +
      'Walk & look</div><p>' +
      (mobile()
        ? 'Use the left stick to walk. Drag the scene to turn. Tap the yellow button to interact.'
        : 'WASD or arrow keys to walk, Shift to run. Drag to look, or turn with J / L. Press E to interact and Q to drop the backpack.') +
      '</p><div class="row">' +
      icon('plane') +
      'Flight school</div><p>' +
      (mobile()
        ? 'Move the stick left and right to steer, up and down to change altitude. Hold the plane button to boost.'
        : 'A / D steer, W climbs, S dives, Shift boosts.') +
      ' Your flight starts in the air above the ridge. Try to hit all six rings. Open the bag to skip the flight.</p>' +
      button('resume', 'Got it'),
  )
}
$('close').onclick = closeDialog
$('shade').onclick = (e) => {
  if (e.target === $('shade')) closeDialog()
}
$('help').onclick = help
$('goal').onclick = $('bag').onclick = showBag
$('drop').onclick = carry
$('marker').onclick = () => approach('goal')
$('hint').onclick = () => interact()
$('sound').onclick = () => {
  let on = toggleSound(),
    label = on ? 'Mute sound' : 'Enable sound'
  $('sound').innerHTML = icon(on ? 'sound' : 'muted')
  $('sound').title = label + ' (M)'
  $('sound').ariaLabel = label
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('Fullscreen unavailable in this browser')
  }
}
let drag = null
canvas.onpointerdown = (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0 }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id || mode === 1) return
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  drag.d += Math.abs(dx) + Math.abs(dy)
  drag.x = e.clientX
  drag.y = e.clientY
  if (drag.d > 4) {
    walkTo = null
    yaw -= dx * 0.0044
    look = clamp(look - dy * 0.004, -1.37, 1.37)
  }
}
canvas.onpointerup = (e) => {
  if (drag?.d < 8 && mode !== 1) {
    cursor.set((e.clientX * 2) / innerWidth - 1, 1 - (e.clientY * 2) / innerHeight)
    ray.setFromCamera(cursor, cam)
    if (mode === 0 && !carrying && ray.intersectObject(bag, true).length) approach('bag')
    else if (
      target &&
      (ray.intersectObject(mode === 2 ? wat.stamp : hasMap ? camp.banner : camp.map, true).length || near)
    )
      interact()
  }
  drag = null
}
canvas.onpointercancel = () => (drag = null)
function pad(e) {
  let r = $('pad').getBoundingClientRect()
  let v = new T.Vector2(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
    .divideScalar(36)
    .clampLength(0, 1)
  joyX = v.x
  joyY = -v.y
  $('stick').style.transform = 'translate(' + joyX * 29 + 'px,' + -joyY * 29 + 'px)'
}
$('pad').onpointerdown = (e) => {
  $('pad').setPointerCapture(e.pointerId)
  pad(e)
}
$('pad').onpointermove = (e) => {
  if ($('pad').hasPointerCapture(e.pointerId)) pad(e)
}
$('pad').onlostpointercapture = () => {
  joyX = joyY = 0
  $('stick').style.transform = 'none'
}
$('action').onpointerdown = (e) => {
  if (mode === 1) {
    boost = true
    $('action').setPointerCapture(e.pointerId)
  } else interact()
}
$('action').onlostpointercapture = () => (boost = false)
window.onblur = clearInput
window.onkeydown = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  let k = e.key.toLowerCase()
  if (k === 'escape') {
    closeDialog()
    return
  }
  if (!$('shade').hidden) {
    if (!e.repeat && (k === 'b' || k === 'h')) closeDialog()
    return
  }
  keys.add(k)
  if (e.repeat) return
  if (k === 'e') interact()
  if (k === 'q' && carrying) carry()
  if (k === 'b') showBag()
  if (k === 'h') help()
  if (k === 'm') $('sound').click()
  if (k === 'f') $('full').click()
}
window.onkeyup = (e) => keys.delete(e.key.toLowerCase())
const pressed = (...ks) => (ks.some((k) => keys.has(k)) ? 1 : 0)
let last = performance.now()
function render(now) {
  let dt = Math.min(0.18, (now - last) / 1000) * scale
  last = now
  let paused = !$('shade').hidden
  if (!paused) {
    time += dt
    let dx = clamp(pressed('d', 'arrowright') - pressed('a', 'arrowleft') + joyX, -1, 1),
      dz = clamp(pressed('w', 'arrowup') - pressed('s', 'arrowdown') + joyY, -1, 1)
    speedWalk = pressed('shift')
    let foot = false
    if (!shot && mode === 1) {
      let done = fly.play(dt, dx, dz, boost || speedWalk, cam, (hit) => {
        if (hit) {
          success()
          toast('Ring collected  ·  ' + fly.state.score + ' / 6')
        }
      })
      let st = fly.state
      $('meters').innerHTML =
        icon('ring') +
        st.score +
        ' / 6 &nbsp; | &nbsp; ALT ' +
        Math.round(st.y) +
        ' m &nbsp; | &nbsp; ' +
        Math.floor((st.d * 100) / fly.length) +
        '%'
      if (done) arrive()
    } else if (!shot) {
      yaw += dt * 1.72 * (pressed('j') - pressed('l'))
      foot = move(dt, dx, -dz)
      if (mode !== 1) guide()
    }
    if (shot && mode === 1) {
      fly.jet.position.y = 48 + 0.7 * Math.sin(time)
      fly.jet.rotation.z = 0.09 * Math.sin(time * 0.7)
    }
    world.update?.(time)
    world.bg.position.copy(cam.position)
    ambience(time, mode, foot, false)
    renderer.render(world.scene, cam)
  } else ambience(time, mode, false, true)
  requestAnimationFrame(render)
}
onFoot(0)
if (params.get('hud') === '0' || params.has('cam')) $('hud').hidden = true
installWorldTaste({
  cameras: {
    hero: { position: [0, 1.72, 12], target: [0, 1.12, 2] },
    wide: { position: [1.2, 2.1, -3], target: [0, 2, -21] },
    ground: { position: [0, 1.72, 42], target: [0, 10, -26] },
    away: { position: [-12, 1.72, 13], target: [2, 9, -23] },
    motion: { position: [0, 53, -256], target: [0, 48, -280] },
  },
  setTimeScale: (v) => (scale = v),
  setView: ({ position, target }, name) => {
    shot = true
    mode = ['ground', 'away'].includes(name) ? 2 : name === 'motion' ? 1 : 0
    world = mode === 0 ? camp : mode === 2 ? (wat ??= angkor()) : (fly ??= flight())
    if (mode === 1) fly.jet.position.set(0, 48, -274)
    cam.position.set(...position)
    cam.lookAt(...target)
    cam.updateMatrixWorld()
    world.bg.position.copy(cam.position)
    renderer.render(world.scene, cam)
  },
})
render(performance.now())
window.ready = 1
