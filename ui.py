"""Serve staging/ locally before running. Test data is fictional."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in (390,1440):
  t=b.new_page(viewport={'width':width,'height':880})
  errors=[]
  t.on('pageerror',lambda err:errors.append(str(err)))
  def audit():
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
   t.add_script_tag(path='node_modules/axe-core/axe.min.js')
   violations=t.evaluate("async()=> (await axe.run(document,{runOnly:{type:'rule',values:['button-name','image-alt','label','document-title','html-has-lang','link-name','select-name']}})).violations")
   assert not violations,violations
  t.goto('http://127.0.0.1:8779/')
  audit()
  t.locator('[data-go=quick]').click()
  t.locator('#add').click()
  t.locator('[data-more]').click()
  t.locator('#defer').check()
  t.locator('[data-go=checkout]').click()
  t.locator('[data-go=receipt]').click()
  t.locator('#response').select_option('lost')
  assert 'Hold' in t.locator('#decision').inner_text()
  t.locator('#response').select_option('ok')
  assert 'Release' in t.locator('#decision').inner_text()
  audit()
  t.goto('http://127.0.0.1:8779/operations-index.html')
  for k in ('sync','timeout','retry','duplicate'):t.locator('[data-action='+k+']').click()
  assert 'Ready for fulfillment' in t.locator('main').inner_text()
  audit()
  t.screenshot(path=f'operations-{width}.png')
  assert not errors,errors
  t.close()
 b.close()
