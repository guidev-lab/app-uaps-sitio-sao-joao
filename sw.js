const CACHE_NAME='vacina-app-shell-v16';
const APP_SHELL=[
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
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

  // Navegações: app shell imediatamente quando já existe cache,
  // atualizando o HTML em segundo plano. Na primeira abertura, usa a rede.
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

      if(cached){
        event.waitUntil(networkPromise.catch(()=>{}));
        return cached;
      }

      try{
        return await networkPromise;
      }catch{
        return caches.match('/index.html');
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
    icon:'/icon-192.png',
    badge:'/icon-192.png',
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
