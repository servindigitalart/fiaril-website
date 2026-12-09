import fs from 'node:fs';
const dir=process.argv[2];
for (const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&/^(m|d)/.test(f)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))) {
  const r=JSON.parse(fs.readFileSync(dir+'/'+f,'utf8')); if(!r.categories) { console.log(f,'ERROR', r.runtimeError?.code); continue; }
  const c=k=>Math.round(r.categories[k].score*100), a=k=>r.audits[k];
  const bytes=a('total-byte-weight').numericValue, res=(a('resource-summary')?.details?.items||[]).filter(i=>['script','image','font','stylesheet','document','other'].includes(i.resourceType)).map(i=>`${i.resourceType}:${Math.round(i.transferSize/1024)}`).join(' ');
  const fails=Object.values(r.audits).filter(x=>x.score!==null&&x.score<0.9&&['seo','accessibility','best-practices'].some(cat=>r.categories[cat].auditRefs.some(ref=>ref.id===x.id&&ref.weight>0))).map(x=>x.id);
  console.log([f.replace('.json',''), r.finalDisplayedUrl.replace('https://fiarilorthopedics.com.mx',''), 'P'+c('performance'),'A'+c('accessibility'),'BP'+c('best-practices'),'SEO'+c('seo'),
   'LCP '+(a('largest-contentful-paint').numericValue/1000).toFixed(1)+'s','FCP '+(a('first-contentful-paint').numericValue/1000).toFixed(1)+'s','TBT '+Math.round(a('total-blocking-time').numericValue)+'ms','CLS '+a('cumulative-layout-shift').numericValue.toFixed(3),'SI '+(a('speed-index').numericValue/1000).toFixed(1)+'s','KB '+Math.round(bytes/1024), res, 'LCPel:'+(a('largest-contentful-paint-element')?.details?.items?.[0]?.items?.[0]?.node?.nodeLabel||'').slice(0,40), fails.length?'FAILS:'+fails.join(','):''].join(' | '));
}
