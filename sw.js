const CACHE_NAME='vacina-app-shell-v24';
const APP_SHELL=[
  '/',
  '/index.html',
  '/app.js?v=24',
  '/manifest.webmanifest',
  '/assets/ze-gotinha-app-icon.svg?v=21',
  '/assets/ze-gotinha-notification-icon.webp?v=21',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/assets/ze-gotinha-notification-icon.webp?v=20',
  '/assets/ze-gotinha-notification-badge.png?v=20',
  '/app-config.json'
];

async function getAppConfig(){
  try{
    const response=await fetch('/app-config.json',{cache:'no-store'});
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    return await response.json();
  }catch{
    return {appName:'Aplicativo'};
  }
}

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(APP_SHELL))
      .then(()=>self.skipWaiting())
  );
});


self.addEventListener('message',event=>{
  if(event.data?.type==='SKIP_WAITING'){
    self.skipWaiting();
  }
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;

  const url=new URL(request.url);

  // Nunca intercepta Supabase, Google OAuth ou outros domínios externos.
  if(url.origin!==self.location.origin)return;

  // Navegação online: buscar HTML atualizado antes do cache.
  // Se a rede falhar ou estiver lenta, manter o app funcional offline.
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cached=await caches.match('/index.html');
      const networkPromise=fetch(request,{cache:'no-store'})
        .then(async response=>{
          if(response&&response.ok){
            const cache=await caches.open(CACHE_NAME);
            await cache.put('/index.html',response.clone());
          }
          return response;
        });
      if(!cached){
        try{return await networkPromise}
        catch{return Response.error()}
      }
      let timeoutId;
      const timeout=new Promise(resolve=>{
        timeoutId=setTimeout(()=>resolve(null),1800);
      });
      try{
        const fresh=await Promise.race([networkPromise,timeout]);
        if(fresh&&fresh.ok)return fresh;
        if(!fresh)event.waitUntil(networkPromise.catch(()=>{}));
        return cached;
      }catch{
        return cached;
      }finally{
        clearTimeout(timeoutId);
      }
    })());
    return;
  }

  // Arquivos locais estáticos: cache primeiro, atualizando quando possível.
  event.respondWith(
    caches.match(request).then(cached=>{
      const network=fetch(request).then(response=>{
        if(response && response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
        }
        return response;
      }).catch(()=>cached);
      return cached||network;
    })
  );
});


self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    let payload={};
    try{
      payload=event.data?event.data.json():{};
    }catch{
      payload={body:event.data?.text()||'Você recebeu uma nova notificação.',url:'/'};
    }

    const config=await getAppConfig();
    const title=payload.title||config.appName||'Aplicativo';
    const options={
    body:payload.body||'',
    icon:'/assets/ze-gotinha-notification-icon.webp?v=20',
    badge:'/assets/ze-gotinha-notification-badge.png?v=20',
    tag:payload.tag||undefined,
    renotify:true,
    data:{
      url:payload.url||'/',
      type:payload.type||null,
      childId:payload.childId||null,
      vaccineCode:payload.vaccineCode||null
    }
  };

    await self.registration.showNotification(title,options);
  })());
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const targetUrl=new URL(event.notification.data?.url||'/',self.location.origin).href;

  event.waitUntil((async()=>{
    const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if('focus' in client){
        await client.navigate(targetUrl).catch(()=>{});
        return client.focus();
      }
    }
    if(clients.openWindow)return clients.openWindow(targetUrl);
  })());
});
