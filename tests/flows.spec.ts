import {expect,test} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {dateOffset,getWindows} from '../src/data'

test('quote updates, a service preselects, and a request persists',async({page})=>{
  await page.goto('/')
  await page.getByRole('link',{name:'Get an estimate for vacation rental turnover'}).click()
  await expect(page.getByLabel('Cleaning service')).toHaveValue('turnover')
  const estimate=page.locator('.amount')
  const before=await estimate.textContent()
  await page.getByLabel('Inside oven').check()
  await expect(estimate).not.toHaveText(before??'')
  await page.getByRole('button',{name:'Choose a date'}).click()
  const date=[1,2,3].map(dateOffset).find(d=>getWindows(d).length)!
  await page.locator('#booking').getByLabel('Property ZIP code').fill('78130')
  await page.getByLabel('Preferred date').fill(date)
  await page.getByRole('radio',{name:getWindows(date)[0]}).check()
  await page.getByRole('button',{name:'Review request'}).click()
  await expect(page.getByText('No payment.',{exact:false})).toBeVisible()
  await page.getByRole('button',{name:'Save demo request'}).click()
  await expect(page.getByRole('heading',{name:'Demo request saved'})).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading',{name:'Demo request saved'})).toBeVisible()
})

test('Zip checker gives supported and unsupported results',async({page})=>{
  await page.goto('/')
  const zip=page.locator('#service-areas').getByLabel('Property ZIP code')
  await zip.fill('78130')
  await page.getByRole('button',{name:'Check coverage'}).click()
  await expect(page.getByText('New Braunfels is in the example service area.')).toBeVisible()
  await zip.fill('00000')
  await page.getByRole('button',{name:'Check coverage'}).click()
  await expect(page.getByText(/outside the demo’s coverage/)).toBeVisible()
})

test('home fits viewport, loads branding and passes targeted accessibility checks',async({page})=>{
  await page.goto('/')
  await expect(page.getByRole('heading',{level:1})).toHaveText('Professional cleaning for homes and rentals.')
  await expect.poll(()=>page.locator('.hero-photo img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  if(page.viewportSize()!.width<800){
    await page.getByRole('button',{name:'Open navigation'}).click()
    await page.getByRole('navigation').getByRole('link',{name:'Services',exact:true}).click()
    await expect(page.getByRole('button',{name:'Open navigation'})).toBeVisible()
  }
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()
  expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([])
})
