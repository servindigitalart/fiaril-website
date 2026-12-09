import fs from 'node:fs'; import path from 'node:path';
const root=process.argv[2]; const pages=[];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name); e.isDirectory()?walk(p):p.endsWith('.html')&&pages.push(p)}); walk(root);
for(const f of pages.sort()){ let h=fs.readFileSync(f,'utf8'); const u='/'+path.relative(root,f).replace(/index\.html$/,'');
 const main=(h.match(/<main[\s\S]*<\/main>/)||[''])[0];
 const lv=[...main.matchAll(/<h([1-6])\b/g)].map(m=>+m[1]); const skips=[]; lv.forEach((l,i)=>{if(i&&l>lv[i-1]+1)skips.push(lv[i-1]+'>'+l)});
 const text=main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/&\w+;/g,' ').split(/\s+/).filter(Boolean).length;
 const bytes=Buffer.byteLength(h);
 console.log(u.padEnd(70), 'words',String(text).padStart(5),'html',String(Math.round(bytes/1024)).padStart(4)+'KB','outline',lv.join(''), skips.length?'SKIP '+[...new Set(skips)].join(','):'');
}
