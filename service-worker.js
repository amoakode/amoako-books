// The Seneroy AI farm app used to live at this address and kept a copy of itself in
// visitors' browsers. This replaces that copy, clears it, and shows the books instead.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())await caches.delete(k);
  await self.registration.unregister();
  for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url);
})()));
