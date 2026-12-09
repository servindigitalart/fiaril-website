import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2]; const out=[];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name); e.isDirectory()?walk(p):p.endsWith('.html')&&out.push(p)});
walk(root);
const g=(h,re)=>{const m=h.match(re);return m?m[1]:'—'};
for(const f of out.sort()){const h=fs.readFileSync(f,'utf8');
 const url='/'+path.relative(root,f).replace(/index\.html$/,'');
 const h1s=[...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').trim());
 const h2=(h.match(/<h2[\s>]/g)||[]).length;
 const imgs=[...h.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]); const noalt=imgs.filter(i=>!/\balt=/.test(i)).length; const emptyalt=imgs.filter(i=>/\balt=""/.test(i)).length;
 const ld=[...h.matchAll(/application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{const j=JSON.parse(m[1]);return [].concat(j).map(x=>x['@type']).join('+')}catch{return 'INVALID'}}).join(',')||'—';
 const t=g(h,/<title>([^<]*)<\/title>/), d=g(h,/<meta name="description" content="([^"]*)"/);
 console.log([url,t,t.length,d.length,g(h,/rel="canonical" href="([^"]*)"/),g(h,/name="robots" content="([^"]*)"/),h1s.length+':'+(h1s[0]||'').slice(0,60),h2,imgs.length+'/'+noalt+'/'+emptyalt,ld,g(h,/og:image" content="([^"]*)"/).replace('https://fiarilorthopedics.com.mx','')].join(' | '));
}
