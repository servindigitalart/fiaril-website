import fs from 'node:fs'; import path from 'node:path';
const root=process.argv[2]; const pages=[];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name); e.isDirectory()?walk(p):p.endsWith('.html')&&pages.push(p)}); walk(root);
const urlOf=f=>'/'+path.relative(root,f).replace(/index\.html$/,'');
const set=new Set(pages.map(urlOf)); const inbound={}; set.forEach(u=>inbound[u]=new Set());
const ext=new Map(), broken=[], params=new Map(), noslash=new Set();
for(const f of pages){const from=urlOf(f); const h=fs.readFileSync(f,'utf8');
 for(const m of h.matchAll(/<a\b[^>]*href="([^"]+)"/g)){let href=m[1].replace(/&amp;/g,'&');
  if(/^(mailto|tel):/.test(href)){ext.set(href,(ext.get(href)||0)+1);continue}
  if(/^https?:/.test(href)){ if(href.includes('fiarilorthopedics.com.mx')) href=new URL(href).pathname+new URL(href).search; else {ext.set(href,(ext.get(href)||0)+1);continue}}
  if(href.startsWith('#'))continue;
  const u=new URL(href,'https://x'+from); const p=decodeURI(u.pathname);
  if(u.search){params.set(p+u.search,(params.get(p+u.search)||0)+1)}
  if(!p.endsWith('/')&&!/\.\w+$/.test(p)) noslash.add(from+' -> '+p);
  if(/\.\w+$/.test(p)){ if(!fs.existsSync(path.join(root,p))) broken.push(from+' -> '+p); continue}
  if(!set.has(p)) broken.push(from+' -> '+p); else if(p!==from) inbound[p].add(from);
 }}
console.log('== inbound counts'); Object.entries(inbound).sort((a,b)=>a[1].size-b[1].size).forEach(([u,s])=>console.log(s.size,u, s.size<4?[...s].join(','):''));
console.log('== broken',broken); console.log('== no trailing slash',[...noslash]);
console.log('== params'); [...params].slice(0,40).forEach(x=>console.log(x)); console.log('total distinct param urls',params.size);
console.log('== external'); [...ext].forEach(x=>console.log(x));
