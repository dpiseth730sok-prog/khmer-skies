// Build a short, collision-free walk to within arm's reach. The grid is local to
// the current player so the first step is safe even alongside a counter.
export function route(player, target, valid) {
  const size = 0.43,
    from = [player.x, player.z],
    goal = [target.x, target.z]
  const distance = ([x, z]) => Math.hypot(x - goal[0], z - goal[1])
  function clear(a, b, margin = 0) {
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.16)
    for (let i = 1; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n
      if (
        !valid(x, z) ||
        (margin &&
          (!valid(x - margin, z) ||
            !valid(x + margin, z) ||
            !valid(x, z - margin) ||
            !valid(x, z + margin)))
      )
        return false
    }
    return true
  }
  let queue = [{ p: from, x: 0, z: 0 }],
    seen = new Set([0])
  const dirs = [
    [0, -1],
    [1, 0],
    [-1, 0],
    [0, 1],
    [1, -1],
    [-1, -1],
    [1, 1],
    [-1, 1],
  ]
  for (let i = 0; i < queue.length; i++) {
    let v = queue[i]
    if (distance(v.p) < 1.75) {
      let path = []
      for (let n = v; n; n = n.parent) path.unshift(n.p)
      let result = []
      for (let j = 0; j < path.length - 1; ) {
        let k = path.length - 1
        while (k > j + 1 && !clear(path[j], path[k], 0.13)) k--
        result.push(path[k])
        j = k
      }
      result.push(goal)
      return result
    }
    for (let [dx, dz] of dirs) {
      let x = v.x + dx,
        z = v.z + dz,
        key = x * 1024 + z
      if (seen.has(key)) continue
      let p = [from[0] + x * size, from[1] + z * size]
      if (!valid(...p) || (dx && dz && (!valid(v.p[0], p[1]) || !valid(p[0], v.p[1])))) continue
      seen.add(key)
      queue.push({ x, z, p, parent: v })
    }
  }
  return [goal]
}
