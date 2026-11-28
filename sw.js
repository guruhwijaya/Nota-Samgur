// Simpan aplikasi dan pembaca nota supaya bisa dipakai offline.
const SIMPAN='convert-nota-offline-v1';
const CDN=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
const AWAL=['./','index.html','manifest.json','logo-192.png','logo-512.png',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(SIMPAN).then(c=>Promise.allSettled(AWAL.map(u=>c.add(u)))));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),sendiri=u.href.startsWith(self.registration.scope);
  if(e.request.method!=='GET'||(!sendiri&&!CDN.includes(u.hostname)))return;
  e.respondWith((async()=>{
    const c=await caches.open(SIMPAN),ada=await c.match(e.request,{ignoreSearch:sendiri});
    if(ada&&!sendiri)return ada;
    try{
      const r=await fetch(e.request);
      if(r.ok)c.put(e.request,r.clone()).catch(()=>{});
      return r;
    }catch(err){if(ada)return ada;throw err}
  })());
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='POST'||!u.pathname.endsWith('/bagikan'))return;
  e.respondWith((async()=>{
    try{
      const d=await e.request.formData(),c=await caches.open('convert-nota-bagikan');
      await c.delete('titipan-file');await c.delete('titipan-teks');
      const semua=[...d.entries()];
      const f=(semua.find(([,v])=>typeof v!=='string'&&v.size)||[])[1];
      if(f)await c.put('titipan-file',new Response(f));
      const info=semua.map(([k,v])=>typeof v==='string'?k+'=teks':k+'=file '+(v.type||'tanpa jenis')+' '+v.size+' byte').join(', ');
      await c.put('titipan-info',new Response(info||'kosong'));
      const t=[d.get('title'),d.get('text')].filter(Boolean).join('\n');
      if(t)await c.put('titipan-teks',new Response(t));
    }catch(_){}
    return Response.redirect(new URL('./?dibagikan=1',self.registration.scope).href,303);
  })());
});
