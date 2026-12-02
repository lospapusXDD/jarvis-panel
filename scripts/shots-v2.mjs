import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const outDir = '/workspace/screenshots-jarvis/v2'
const base = 'http://127.0.0.1:4173'
const chrome = '/usr/bin/google-chrome'
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=medium'],
  headless: true,
})

async function shot(page, name) {
  const path = join(outDir, name)
  await page.screenshot({ path, fullPage: false })
  console.log('saved', path)
}

async function waitReady(page, testid, text) {
  await page.getByTestId(testid).waitFor({ state: 'visible', timeout: 20000 })
  if (text) await page.getByText(text, { exact: false }).first().waitFor({ timeout: 20000 })
  await page.waitForTimeout(700) // let count-ups / staggers finish
}

async function openRole(role, viewport, extras = {}) {
  const context = await browser.newContext({
    viewport,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    ...extras,
  })
  const page = await context.newPage()
  await page.goto(base + '/#/login', { waitUntil: 'networkidle' })
  await page.getByTestId('login-card').waitFor()
  if (role) {
    if (role === 'empleado') {
      await page.getByRole('button', { name: 'empleado', exact: true }).click()
      await page.waitForTimeout(300)
    }
    const label = role === 'jefe' ? 'Entrar como jefe' : 'Entrar como empleado'
    await page.getByRole('button', { name: label }).click()
  }
  return { context, page }
}

const desk = { width: 1440, height: 900, deviceScaleFactor: 1 }

const login = await openRole(null, desk)
await login.page.waitForTimeout(800)
await shot(login.page, '01-login.png')
await login.context.close()

const jefe = await openRole('jefe', desk)
await waitReady(jefe.page, 'jefe-dashboard', 'El pulso de Orión')
await shot(jefe.page, '02-jefe-dashboard.png')

await jefe.page.goto(base + '/#/jefe/jarvis', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-jarvis', 'Hola, Camila')
await jefe.page.getByRole('button', { name: '¿Quién llegó tarde hoy?' }).click()
await jefe.page.getByText('llegaron tarde', { exact: false }).waitFor({ timeout: 20000 })
await jefe.page.waitForTimeout(500)
await shot(jefe.page, '03-jefe-jarvis.png')

await jefe.page.goto(base + '/#/jefe/reglas', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-reglas', 'Cliente Aurora SAS')
await shot(jefe.page, '04-jefe-reglas.png')

await jefe.page.goto(base + '/#/jefe/pcs', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-pcs', 'ORI-LAP-01')
await jefe.page.waitForTimeout(600)
await shot(jefe.page, '05-jefe-pcs.png')

await jefe.page.goto(base + '/#/jefe/reportes', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-reportes', 'Puntualidad de la semana')
await jefe.page.waitForTimeout(900)
await shot(jefe.page, '06-jefe-reportes.png')
await jefe.context.close()

const emp = await openRole('empleado', desk)
await waitReady(emp.page, 'empleado-dashboard', 'Tu día en el núcleo')
await emp.page.waitForTimeout(400)
await shot(emp.page, '07-empleado-dashboard.png')
await emp.context.close()

const mob = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const mLogin = await openRole(null, { width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await mLogin.page.waitForTimeout(700)
await shot(mLogin.page, '08-mobile-login.png')
await mLogin.context.close()

const mJefe = await openRole('jefe', { width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await waitReady(mJefe.page, 'jefe-dashboard', 'El pulso de Orión')
await shot(mJefe.page, '09-mobile-jefe-dashboard.png')
await mJefe.context.close()

await browser.close()
console.log('shots done')
