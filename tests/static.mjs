// Run after npm run build:static. This exercises the actual production files,
// including hash navigation, with no Next.js server or speech credentials.
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true } })
let browser
try {
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/'
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const page = await browser.newPage({ viewport: { width: 320, height: 740 } })
  page.setDefaultTimeout(10000)
  const problems = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') problems.push(msg.text()) })
  page.on('response', response => {
    if (response.status() >= 400) problems.push('HTTP ' + response.status() + ' ' + response.url())
  })
  page.on('request', request => {
    const url = request.url()
    if (url.startsWith('http') && (!url.startsWith(base) || url.includes('/api/'))) problems.push(url)
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const fits = async () => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url())
  }
  await page.goto(base)
  const manifestUrl = await page.locator('link[rel=manifest]').evaluate(link => link.href)
  assert.equal(manifestUrl, base + 'manifest.webmanifest')
  const manifest = await (await page.request.get(manifestUrl)).json()
  assert.equal(new URL(manifest.start_url, manifestUrl).href, base)
  assert.equal(new URL(manifest.scope, manifestUrl).href, base)
  for (const icon of manifest.icons) {
    const size = await page.evaluate(async src => {
      const image = new Image()
      image.src = src
      await image.decode()
      return image.width + 'x' + image.height
    }, new URL(icon.src, manifestUrl).href)
    assert.equal(size, icon.sizes)
  }
  await button('Start speaking').waitFor()
  assert.equal(await page.evaluate(() => document.baseURI), base)
  assert.ok(await page.locator('header img').first().evaluate(image => image.naturalWidth > 0))
  await fits()
  await page.getByRole('link', { name: 'Quick practice' }).click()
  await page.waitForURL(base + '#/practice*')
  await page.getByRole('heading', { level: 1 }).first().waitFor()
  await fits()
  for (const path of ['/progress', '/vocabulary']) {
    await page.locator('header a[href="#' + path + '"]').click()
    await page.waitForURL(base + '#' + path)
    await page.getByRole('heading', { level: 1 }).first().waitFor()
    await fits()
  }
  await page.goto(base + '#/exam/ket?mode=exam&set=1')
  await page.reload()
  await button('Check microphone').waitFor()
  assert.match(await page.locator('main').innerText(), /KET — A2 Key for Schools/)
  await page.getByLabel('Choose a test set').selectOption('2')
  await page.waitForURL(base + '#/exam/ket?mode=exam&set=2')
  await page.goto(base + '#/exam/fce?part=2&set=4')
  await page.getByText(/FCE — B2 First for Schools/).first().waitFor()
  await button('Type').click()
  await button('Start practice').click()
  await page.getByRole('button', {name: /Enlarge picture 2/}).waitFor()
  await fits()
  await page.goto(base + '#/practice?level=first&bank=drills')
  await page.getByRole('combobox', {name:'Topic'}).selectOption('Science & Tech')
  await page.getByRole('link', {name:'Try this question'}).click()
  await page.getByText('One question · Science & Tech').waitFor()
  const answer = page.getByRole('textbox', { name: 'Type your answer' })
  const card = page.getByTestId('instant-feedback')
  async function gradedTurn(text, scorePattern, next) {
    await answer.fill(text)
    await answer.press('Enter')
    await card.waitFor()
    assert.match(await card.getByRole('status').innerText(), scorePattern)
    assert.equal(await card.locator('p[dir="auto"]').textContent(), text)
    await card.getByText('Detailed advice', {exact:true}).waitFor()
    await card.getByRole('button', { name:'Hear example', exact:true }).waitFor()
    await fits()
    await button(next).click()
  }
  await button('Type').click()
  await button('Start practice').click()
  await gradedTurn('We could test our robot outdoors because the path is uneven.', /Band [0-5]\b/, 'See my report')
  await button('Print report').waitFor()
  assert.equal(await page.locator('[data-turn-review]').count(), 1)
  await fits()
  await page.goto(base + '#/exam/pet?part=2&set=1')
  await page.getByText(/PET — B1 Preliminary for Schools/).first().waitFor()
  await button('Type').click()
  await button('Start practice').click()
  const photo = page.locator('main img').first()
  await photo.waitFor()
  await photo.evaluate(image => image.decode())
  assert.ok((await photo.getAttribute('src')).endsWith('.webp'))
  await fits()
  for (const [slug, label] of [['cae','CAE — C1 Advanced'],['cpe','CPE — C2 Proficiency']]) {
    await page.goto(base + '#/exam/'+slug+'?part=2&set=3')
    await page.getByText(label,{exact:false}).first().waitFor()
    await button('Type').click()
    await button('Start practice').click()
    await page.getByRole('button', {name: /Enlarge picture 2/}).waitFor()
    await fits()
    if (slug === 'cae') {
      await button('Picture 1').click()
      await button('Picture 3').click()
      await page.getByText('Comparing pictures 1 and 3').waitFor()
    }
  }
  await page.goto(base + '#/exam/flyers?part=1')
  await page.getByText(/A2 Flyers/).first().waitFor()
  await button('Type').click()
  await button('Start practice').click()
  await gradedTurn('The dog is on the bench.', /[1-5] shields?\b/, 'Next')
  await gradedTurn('My kite is above the tree.', /[1-5] shields?\b/, 'See my report')
  await button('Print report').waitFor()
  await page.getByRole('heading', {name:'Turn-by-turn review'}).waitFor()
  assert.equal(await page.locator('[data-turn-review]').count(), 2)
  await fits()
  assert.deepEqual(problems, [])
  console.log('Static subpath passed: navigation, aliases, test sets, comparisons, topic drills, photographs, typed practice and report.')
} finally {
  await browser?.close()
  await server.close()
}
