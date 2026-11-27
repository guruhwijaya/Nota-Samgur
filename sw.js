self.addEventListener('install',()=>self.skipWaiting());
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
