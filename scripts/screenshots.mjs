import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const outDir = '/workspace/screenshots-jarvis'
const base = 'http://127.0.0.1:4173'
const chrome = '/usr/bin/google-chrome'

await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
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
  await page.waitForTimeout(400)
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
    const label = role === 'jefe' ? 'Entrar como Jefe' : 'Entrar como Empleado'
    await page.getByRole('button', { name: label }).click()
  }
  return { context, page }
}

const desk = { width: 1440, height: 900, deviceScaleFactor: 1 }

const login = await openRole(null, desk)
await login.page.waitForTimeout(250)
await shot(login.page, '01-login.png')
await login.context.close()

const jefe = await openRole('jefe', desk)
await waitReady(jefe.page, 'jefe-dashboard', 'Valentina Cruz')
await shot(jefe.page, '02-jefe-dashboard.png')

await jefe.page.goto(base + '/#/jefe/jarvis', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-jarvis', 'Hola, Camila')
await jefe.page.getByRole('button', { name: '¿Quién llegó tarde hoy?' }).click()
await jefe.page.getByText('llegaron tarde', { exact: false }).waitFor({ timeout: 20000 })
await jefe.page.waitForTimeout(400)
await shot(jefe.page, '03-jefe-jarvis.png')

await jefe.page.goto(base + '/#/jefe/reglas', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-reglas', 'Cliente Aurora SAS')
await shot(jefe.page, '04-jefe-reglas.png')

await jefe.page.goto(base + '/#/jefe/reportes', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-reportes', 'Puntualidad de la semana')
await jefe.page.waitForTimeout(800)
await shot(jefe.page, '05-jefe-reportes.png')

await jefe.page.goto(base + '/#/jefe/pcs', { waitUntil: 'networkidle' })
await waitReady(jefe.page, 'jefe-pcs', 'ORI-LAP-01')
await shot(jefe.page, '06-jefe-pcs.png')

await jefe.context.close()

const emp = await openRole('empleado', desk)
await waitReady(emp.page, 'empleado-dashboard', 'Tu resumen de hoy')
await shot(emp.page, '07-empleado-dashboard.png')

await emp.page.goto(base + '/#/empleado/alertas', { waitUntil: 'networkidle' })
await waitReady(emp.page, 'empleado-alertas', 'Reunión sin estar en la ubicación')
await shot(emp.page, '08-empleado-alertas.png')

await emp.page.goto(base + '/#/empleado/whatsapp', { waitUntil: 'networkidle' })
await waitReady(emp.page, 'empleado-whatsapp', 'Carolina Vélez')
await shot(emp.page, '08b-empleado-whatsapp.png')
await emp.context.close()

const mobileOpts = {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
}

const mobLogin = await openRole(null, { width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await mobLogin.page.waitForTimeout(250)
await shot(mobLogin.page, '09-mobile-login.png')
await mobLogin.context.close()

const mobJefe = await openRole('jefe', { width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await waitReady(mobJefe.page, 'jefe-dashboard', 'Así va el día')
await shot(mobJefe.page, '10-mobile-jefe-dashboard.png')
await mobJefe.page.getByRole('button', { name: 'Abrir menú' }).click()
await mobJefe.page.waitForTimeout(400)
await shot(mobJefe.page, '10b-mobile-jefe-menu.png')
await mobJefe.context.close()

const mobEmp = await openRole('empleado', { width: 390, height: 844 }, { deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await waitReady(mobEmp.page, 'empleado-dashboard', 'Tu resumen de hoy')
await shot(mobEmp.page, '11-mobile-empleado-dashboard.png')
await mobEmp.page.goto(base + '/#/empleado/whatsapp', { waitUntil: 'networkidle' })
await waitReady(mobEmp.page, 'empleado-whatsapp', 'Carolina Vélez')
await shot(mobEmp.page, '12-mobile-empleado-whatsapp.png')
await mobEmp.context.close()

await browser.close()
console.log('done')
