import { chromium } from 'playwright'
let b = await chromium.launch({
  channel: 'chrome',
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
  ],
})
let page = await b.newPage({ viewport: { width: 1240, height: 760 } })
page.on('console', (m) => console.log(m.text().slice(0, 250)))
page.on('pageerror', (e) => console.log(e))
page.on('requestfailed', (r) => console.log(r.url()))
for (let shot of process.argv.slice(2)) {
  if (shot === 'mobile') await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://localhost:5173/?' + (shot === 'mobile' || shot === 'init' ? '' : 'cam=' + shot))
  await page.waitForFunction(() => window.ready, null, { timeout: 45000 }).catch(() => {})
  await page.waitForTimeout(500)
  await page.screenshot({ path: '/tmp/' + shot + '.jpg', quality: 91, timeout: 60000 })
}
await b.close()
