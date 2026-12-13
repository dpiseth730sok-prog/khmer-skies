import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--disable-dev-shm-usage',
    '--no-sandbox',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
  ],
})
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 760 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(String(e))
    console.error(e)
  })
  // Drive the game's own update loop at 60Hz. Draw only test keyframes on software GPUs.
  await page.route('**/src/main.js*', (route) => route.continue())
  await page.route(/\/main\.js(\?.*)?$/, async (route) => {
    let r = await route.fetch()
    let src = await r.text()
    src = src
      .replace('requestAnimationFrame(render)', '')
      .replace(
        /renderer\.render\(world\.scene,\s*cam\)/,
        'if(window.paint)renderer.render(world.scene,cam)',
      )
    await route.fulfill({
      response: r,
      body:
        src +
        `
 window.runFor=(sec)=>{for(let i=0;i<Math.ceil(sec*60);i++){render(last+1000/60)}}
 window.state=()=>({stage,mode,hasMap,carrying,stamped,score:fly?.state.score,xy:player.toArray(),flight:fly?.state.d,near,bagPos:bag.position.toArray(),yaw})
 window.paintFrame=()=>{window.paint=true;render(last+1);window.paint=false}
 `,
    })
  })
  await page.goto('http://localhost:5173/')
  await page.waitForFunction(() => window.ready)
  const tick = (n) => page.evaluate((n) => window.runFor(n), n)
  const state = async () => {
    let s = await page.evaluate(() => window.state())
    console.log(JSON.stringify(s))
    return s
  }
  const click = (id) => page.evaluate((id) => document.getElementById(id).click(), id)
  const snap = async (name) => {
    await page.evaluate(() => window.paintFrame())
    await page.screenshot({ path: '/tmp/' + name + '.jpg', quality: 90, timeout: 60000 })
  }
  await tick(0.01)
  assert.equal(await page.locator('#place').textContent(), 'ខ្នងផ្សារ')
  if (!process.env.QUICK) await snap('depart')
  await click('help')
  assert(await page.locator('#shade').isVisible())
  await click('close')
  await click('sound')
  await click('sound')
  await page.keyboard.down('w')
  await page.keyboard.down('d')
  await tick(0.94)
  await page.keyboard.up('w')
  await page.keyboard.up('d')
  await tick(0.13)
  assert((await state()).near === 'bag')
  await page.keyboard.press('e')
  assert((await state()).carrying)
  await page.keyboard.press('q')
  assert(!(await state()).carrying)
  await page.keyboard.press('e')
  assert((await state()).carrying)
  await click('marker')
  await tick(4)
  assert((await state()).hasMap)
  await click('marker')
  await tick(3.8)
  if (!process.env.QUICK) await snap('trail')
  await tick(4.2)
  assert.equal((await state()).mode, 1)
  await tick(7)
  if (!process.env.QUICK) await snap('soar')
  await page.keyboard.down('d')
  await tick(0.8)
  await page.keyboard.up('d')
  await tick(34)
  assert.equal((await state()).mode, 2)
  if (!process.env.QUICK) await snap('arrive')
  await click('marker')
  await tick(10)
  assert((await state()).stamped)
  assert(await page.locator('#shade').isVisible())
  await page.locator('[data-do=start]').evaluate((e) => e.click())
  await tick(0.1)
  assert.equal((await state()).stage, 0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => {
    document.getElementById('bag').click()
    document.querySelector('[data-do=start]').click()
  })
  await tick(0.1)
  assert((await state()).xy[2] > 16)
  if (!process.env.QUICK) await snap('phone')
  await click('marker')
  await tick(3)
  assert.equal((await state()).stage, 1)
  await click('marker')
  await tick(8)
  assert.equal((await state()).mode, 1)
  await click('bag')
  await page.locator('[data-do=arrive]').evaluate((e) => e.click())
  await tick(0.1)
  assert.equal((await state()).mode, 2)
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close()
}
