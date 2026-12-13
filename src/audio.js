let ac,
  master,
  air,
  filter,
  turbine,
  wind,
  enabled = false
export function tone(n = 600, l = 0.28, v = 0.13, type = 'sine', delay = 0, end = n) {
  if (!enabled) return
  let osc = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + delay
  osc.type = type
  osc.frequency.setValueAtTime(n, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + l)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(v, t + 0.018)
  g.gain.exponentialRampToValueAtTime(0.0001, t + l)
  osc.connect(g).connect(master)
  osc.start(t)
  osc.stop(t + l + 0.02)
}
export function toggleSound() {
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = 0
    master.connect(ac.destination)
    let buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
      d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    wind = ac.createBufferSource()
    wind.buffer = buf
    wind.loop = true
    filter = ac.createBiquadFilter()
    filter.frequency.value = 500
    air = ac.createGain()
    air.gain.value = 0.14
    wind.connect(filter).connect(air).connect(master)
    wind.start()
    let hum = ac.createOscillator()
    hum.frequency.value = 76
    turbine = ac.createGain()
    turbine.gain.value = 0.001
    hum.connect(turbine).connect(master)
    hum.start()
  }
  ac.resume()
  enabled = !enabled
  master.gain.setTargetAtTime(enabled ? 0.68 : 0, ac.currentTime, 0.08)
  tone(657)
  tone(881, 0.52, 0.11, 'sine', 0.18)
  return enabled
}
let next = 0
export function ambience(t, mode, step, paused) {
  if (!enabled) return
  let fly = mode === 1
  turbine.gain.setTargetAtTime(fly && !paused ? 0.063 : 0.002, ac.currentTime, 0.15)
  filter.frequency.setTargetAtTime(
    (fly ? 620 : mode === 2 ? 960 : 380) + 77 * Math.sin(t * 1.7),
    ac.currentTime,
    0.17,
  )
  air.gain.setTargetAtTime(paused ? 0.035 : fly ? 0.43 : mode === 2 ? 0.11 : 0.127, ac.currentTime, 0.15)
  if (paused) return
  if (step) tone(118, 0.14, 0.1, 'triangle', 0, 48)
  if (t > next) {
    next = t + 6 + Math.random() * 5
    if (mode === 0) {
      tone(1540, 0.32, 0.042, 'sine', 0, 2260)
      tone(2320, 0.21, 0.03, 'sine', 0.25, 1820)
      tone(1980, 0.34, 0.03, 'sine', 0.53, 2430)
    }
    if (mode === 2) {
      tone(1750, 0.25, 0.028, 'sine', 0, 2480)
      tone(2400, 0.19, 0.026, 'sine', 0.22, 1500)
    }
  }
}
