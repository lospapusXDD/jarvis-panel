import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const base = 'http://127.0.0.1:4173'
const chrome = '/usr/bin/google-chrome'
const dir = '/tmp/jarvis-vid'
await mkdir(dir, { recursive: true })

const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=medium'],
  headless: true,
})

const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  locale: 'es-CO',
  timezoneId: 'America/Bogota',
  recordVideo: { dir, size: { width: 1280, height: 720 } },
})
const page = await context.newPage()

await page.goto(base + '/#/login', { waitUntil: 'networkidle' })
await page.getByTestId('login-card').waitFor()
await page.waitForTimeout(1600)
await page.getByRole('button', { name: 'empleado', exact: true }).click()
await page.waitForTimeout(900)
await page.getByRole('button', { name: 'jefe', exact: true }).click()
await page.waitForTimeout(700)
await page.getByRole('button', { name: 'Entrar como jefe' }).click()
await page.getByTestId('jefe-dashboard').waitFor({ timeout: 20000 })
await page.getByText('El pulso de Orión').waitFor()
await page.waitForTimeout(2200)
await page.mouse.wheel(0, 280)
await page.waitForTimeout(1200)
await page.getByRole('link', { name: 'Jarvis' }).click()
await page.getByTestId('jefe-jarvis').waitFor({ timeout: 20000 })
await page.waitForTimeout(600)
await page.getByRole('button', { name: '¿Quién llegó tarde hoy?' }).click()
await page.getByText('llegaron tarde', { exact: false }).waitFor({ timeout: 20000 })
await page.waitForTimeout(1600)
await page.getByRole('link', { name: 'Equipos' }).click()
await page.getByTestId('jefe-pcs').waitFor({ timeout: 20000 })
await page.getByText('ORI-LAP-01').waitFor()
await page.waitForTimeout(2000)

const vid = page.video()
await context.close()
const raw = vid ? await vid.path() : null
await browser.close()
console.log('RAW_VIDEO', raw)
