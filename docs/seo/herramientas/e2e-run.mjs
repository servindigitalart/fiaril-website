import { chromium } from 'playwright-core'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const B='http://localhost:4399', CAP=process.argv[2];
const cap=()=>fs.existsSync(CAP)?JSON.parse(fs.readFileSync(CAP,'utf8')):[];
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage(); const results=[];
const ok=(name,fn)=>results.push(fn().then(()=>`PASS ${name}`,e=>`FAIL ${name}: ${e.message.split('\n')[0]}`));
async function fill(sel, fields){ for(const [n,v] of Object.entries(fields)){ const el=page.locator(`${sel} [name="${n}"]`).first(); const t=await el.getAttribute('type');
  if(t==='radio') await page.check(`${sel} input[name="${n}"][value="${v}"]`,{force:true}); else if(t==='checkbox') await page.check(`${sel} [name="${n}"]`,{force:true}); else if(t==='file') await el.setInputFiles(v); else await el.fill(v);} }
async function submitAndWait(sel){ await page.waitForTimeout(3300); await page.click(`${sel} button[type=submit]`); await page.waitForSelector('[data-sent]:not([hidden]), [data-status][data-state="error"], [data-status][data-state="invalid"]',{timeout:15000}); }
const run=async(name,fn)=>{ try{ await fn(); results.push('PASS '+name);}catch(e){results.push('FAIL '+name+': '+e.message.split('\n')[0]);} };
await fetch(B+'/__mode?fail=0');
await run('cotizacion con ?producto= llega al correo con producto y ref', async()=>{
  await page.goto(B+'/cotizacion/?producto=pfna-femur-titanio');
  assert.equal(await page.inputValue('[data-hidden="producto_slug"]'),'pfna-femur-titanio');
  assert.ok((await page.inputValue('[data-hidden="producto"]')).includes('PFNA'));
  assert.ok(await page.isChecked('input[name="interes"]:checked'));
  await fill('form[data-form=cotizacion]',{nombre:'Prueba E2E',institucion:'Hospital de prueba',perfil:'compras',email:'solicitante@example.com',telefono:'+52 55 0000 0000',privacidad:'si'});
  await submitAndWait('form[data-form=cotizacion]');
  assert.ok(await page.isVisible('[data-sent]')); const folio=await page.textContent('[data-sent-folio]'); assert.match(folio,/^COT-\d{6}-[A-Z0-9]{6}$/);
  const m=cap().at(-1); assert.deepEqual(m.to,['ecolunga@fiarilorthopedics.com.mx']); assert.deepEqual(m.cc,['emedrano@fiarilorthopedics.com.mx','iperez@fiarilorthopedics.com.mx']);
  assert.equal(m.replyTo,'solicitante@example.com'); assert.equal(m.subject,'[FIARIL] Nueva solicitud de cotización — Prueba E2E');
  assert.ok(m.text.includes('ref. pfna-femur-titanio')); assert.ok(m.text.includes(folio));
});
await run('slug manipulado se ignora', async()=>{
  await page.goto(B+'/cotizacion/?producto=__proto__'); assert.equal(await page.inputValue('[data-hidden="producto_slug"]'),'');
});
await run('contacto', async()=>{
  await page.goto(B+'/contacto/'); await fill('form[data-form=contacto]',{nombre:'Prueba Contacto',email:'c@example.com',motivo:'informacion',mensaje:'Mensaje de prueba E2E',privacidad:'si'});
  await submitAndWait('form[data-form=contacto]'); assert.ok(await page.isVisible('[data-sent]'));
  const m=cap().at(-1); assert.deepEqual(m.to,['emedrano@fiarilorthopedics.com.mx']); assert.deepEqual(m.cc,['iperez@fiarilorthopedics.com.mx']); assert.equal(m.replyTo,'c@example.com'); assert.equal(m.subject,'[FIARIL] Nuevo mensaje de contacto — Prueba Contacto');
});
await run('candidatura con PDF adjunto', async()=>{
  await page.goto(B+'/bolsa-de-trabajo/'); await fill('form[data-form=candidatura]',{nombre:'Prueba Candidata',email:'e@example.com',area:'Ventas',mensaje:'Prueba E2E',cv:'cv.pdf',privacidad:'si'});
  await submitAndWait('form[data-form=candidatura]'); assert.ok(await page.isVisible('[data-sent]'));
  const m=cap().at(-1); assert.deepEqual(m.to,['emedrano@fiarilorthopedics.com.mx']); assert.equal(m.attachments.length,1); assert.match(m.attachments[0].filename,/^CV-Prueba-Candidata-EMP-\d{6}-[A-Z0-9]{6}\.pdf$/);
});
await run('privacidad (ARCO)', async()=>{
  await page.goto(B+'/privacidad/derechos/'); await fill('form[data-form=privacidad]',{nombre:'Prueba ARCO',email:'a@example.com',derecho:'acceso',mensaje:'Prueba E2E',privacidad:'si'});
  await submitAndWait('form[data-form=privacidad]'); assert.ok(await page.isVisible('[data-sent]'));
  const m=cap().at(-1); assert.deepEqual(m.to,['ecolunga@fiarilorthopedics.com.mx']); assert.equal(m.cc,undefined); assert.equal(m.subject,'[FIARIL] Solicitud de privacidad — Acceso');
});
await run('error del proveedor: sin confirmación y datos conservados', async()=>{
  await fetch(B+'/__mode?fail=1'); const before=cap().length;
  await page.goto(B+'/contacto/'); await fill('form[data-form=contacto]',{nombre:'Prueba Fallo',email:'f@example.com',motivo:'otro',mensaje:'Debe fallar',privacidad:'si'});
  await submitAndWait('form[data-form=contacto]'); assert.ok(!(await page.isVisible('[data-sent]'))); assert.equal(await page.inputValue('[name=nombre]'),'Prueba Fallo'); assert.equal(cap().length,before);
  await fetch(B+'/__mode?fail=0');
});
await run('doble clic produce un solo correo', async()=>{
  const before=cap().length; await page.goto(B+'/contacto/'); await fill('form[data-form=contacto]',{nombre:'Prueba Doble',email:'d@example.com',motivo:'otro',mensaje:'Doble clic',privacidad:'si'});
  await page.waitForTimeout(3300); await page.dblclick('form[data-form=contacto] button[type=submit]'); await page.waitForSelector('[data-sent]:not([hidden])'); await page.waitForTimeout(500); assert.equal(cap().length,before+1);
});
await run('envío demasiado rápido se rechaza', async()=>{
  const before=cap().length; await page.goto(B+'/contacto/'); await fill('form[data-form=contacto]',{nombre:'Bot',email:'b@example.com',motivo:'otro',mensaje:'rápido',privacidad:'si'});
  await page.click('form[data-form=contacto] button[type=submit]'); await page.waitForSelector('[data-status][data-state="error"]'); assert.equal(cap().length,before);
});
console.log(results.join('\n')); await browser.close();
