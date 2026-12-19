// Run with node tests/static-update.mjs after npm run build:static.
import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const html = readFileSync('dist/index.html', 'utf8')
const changed = html.replace(/assets\/index-[\w-]+\.js/, 'assets/index-newRelease.js')
assert.notEqual(changed, html)
const server = await preview({preview:{host:'127.0.0.1', port:0, strictPort:true}})
let browser
try {
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/'
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const page = await browser.newPage({viewport:{width:320, height:740}})
  page.setDefaultTimeout(6000)
  const errors = []
  const checks = []
  const documents = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (request.isNavigationRequest()) documents.push(request.url())
  })
  let release = html
  await page.route(url => url.href.startsWith(base + '?check='), route => {
    checks.push(route.request().url())
    return release ? route.fulfill({contentType:'text/html', body:release}) : route.abort('internetdisconnected')
  })
  const button = name => page.getByRole('button', {name, exact:true})
  const update = button('Update SpeakUp')
  const resume = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  async function protectedPage() {
    const before = checks.length
    await resume()
    await settle()
    assert.equal(checks.length, before)
    assert.equal(await update.count(), 0)
  }

  const firstCheck = page.waitForResponse(response => response.url().startsWith(base + '?check='))
  await page.goto(base)
  await firstCheck
  await button('Start speaking').waitFor()
  assert.equal(await update.count(), 0)
  release = undefined
  const failed = page.waitForEvent('requestfailed', request => request.url().startsWith(base + '?check='))
  await resume()
  await failed
  await settle()
  assert.equal(await update.count(), 0)
  release = changed
  await resume()
  await update.waitFor()
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await button('Start speaking').click()
  await button('Close warm-up').waitFor()
  await protectedPage()
  page.once('dialog', dialog => dialog.accept())
  await button('Close warm-up').click()
  await update.waitFor()

  await page.goto(base + '#/exam/flyers?drill=flyers-drill-1')
  await button('Type').click()
  await button('Start practice').click()
  const answer = page.getByRole('textbox', {name:'Type your answer'})
  await answer.fill('I would show them our reading corner.')
  await protectedPage()
  await answer.press('Enter')
  await button('See my report').click()
  await button('Print report').waitFor()
  await protectedPage()
  await page.goto(base + '#/progress')
  await update.waitFor()
  await page.locator('a[href^="#/progress?report="]').first().click()
  await button('Print report').waitFor()
  await protectedPage()

  const path = '#/practice?level=flyers&bank=drills'
  await page.goto(base + path)
  await update.waitFor()
  assert.equal(documents.length, 1)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('speakup.v1')))
  assert.ok(saved)
  release = html
  const refreshed = page.waitForResponse(response => response.url().startsWith(base + '?check='))
  await update.click()
  await page.waitForURL(url => url.searchParams.has('update') && url.hash === path)
  await refreshed
  await page.getByRole('link', {name:'Try this question'}).waitFor()
  assert.equal(await update.count(), 0)
  assert.equal(documents.length, 2)
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('speakup.v1'))), saved)
  await page.getByRole('link', {name:'Try this question'}).click()
  await button('Type').waitFor()
  assert.equal(documents.length, 2, 'The next link must stay on the fresh document')
  assert.ok(new URL(page.url()).searchParams.has('update'))
  assert.deepEqual(errors, [])
  console.log('Pages update checks passed for resume, offline, park, drill, reports and a user-initiated refresh.')
} finally {
  await browser?.close()
  await server.close()
}
