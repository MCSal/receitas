/* Receitas: abre sem internet com a última versão guardada e vai buscar a nova quando há rede. */
const CACHE='receitas-v10';
const FICHEIROS=['./','index.html','supabase.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHEIROS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^receitas-v/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?c.match('index.html'):undefined)));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));return}
  if(u.origin!==location.origin)return; // os dados vão sempre à rede
  e.respondWith(new Promise(ok=>{
    let feito=false;const fim=x=>{if(!feito){feito=true;ok(x||Response.error())}};
    const t=setTimeout(()=>guardado(r).then(m=>m&&fim(m)),3000);
    (r.mode==='navigate'?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r,{cache:'no-cache'})).then(x=>{clearTimeout(t);if(x.ok){const k=x.clone();caches.open(CACHE).then(c=>c.put(r,k))}fim(x)}).catch(()=>{clearTimeout(t);guardado(r).then(fim)});
  }));
});
