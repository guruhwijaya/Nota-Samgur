self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='POST'||!u.pathname.endsWith('/bagikan'))return;
  e.respondWith((async()=>{
    try{
      const d=await e.request.formData(),c=await caches.open('convert-nota-bagikan');
      await c.delete('titipan-file');await c.delete('titipan-teks');
      const f=d.get('nota');
      if(f&&f.size)await c.put('titipan-file',new Response(f));
      const t=[d.get('title'),d.get('text')].filter(Boolean).join('\n');
      if(t)await c.put('titipan-teks',new Response(t));
    }catch(_){}
    return Response.redirect(new URL('./?dibagikan=1',self.registration.scope).href,303);
  })());
});
