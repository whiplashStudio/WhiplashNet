'use strict';
const CACHE='whiplash-low-poly-offline-v9';
const CORE=[
 '/WhiplashNet/',
 '/WhiplashNet/trophies.html',
 '/WhiplashNet/privacy.html',
 '/WhiplashNet/cookies.html',
 '/WhiplashNet/assets/whiplash-home-redesign.css',
 '/WhiplashNet/assets/whiplash-console-ui.css',
 '/WhiplashNet/play/low-poly-infinite.html',
 '/WhiplashNet/play/versions/1.3.0.html',
 '/WhiplashNet/play/versions/1.2.0.html',
 '/WhiplashNet/games/low-poly-infinite.html',
 '/WhiplashNet/assets/site-trust.js?v=1',
 '/WhiplashNet/assets/site-trust.css?v=1',
 '/WhiplashNet/manifest.webmanifest',
 '/WhiplashNet/assets/whiplash-app-icon.svg',
 '/WhiplashNet/assets/vendor/three.module.js'
];
const REMOTE=[
 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE);
 for(const url of REMOTE){
  try{const response=await fetch(url,{mode:'cors',cache:'reload'});if(response.ok)await cache.put(url,response);}catch(error){console.warn('Optional offline dependency not cached',url,error);}
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('whiplash-low-poly-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin===self.location.origin&&url.pathname.startsWith('/WhiplashNet/')){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   // HTML navigations are network-first so a newly published game build is not
   // hidden behind an older offline copy. Fall back to cache only when offline.
   if(request.mode==='navigate'){
    try{
     const response=await fetch(request,{cache:'no-store'});
     if(response.ok)await cache.put(request,response.clone());
     return response;
    }catch(error){
     return (await cache.match(request,{ignoreSearch:true}))||
      (await cache.match('/WhiplashNet/play/low-poly-infinite.html'))||Response.error();
    }
   }
   const cached=await cache.match(request,{ignoreSearch:true});
   if(cached)return cached;
   try{const response=await fetch(request);if(response.ok)cache.put(request,response.clone());return response;}
   catch(error){return Response.error();}
  })());
 }else if(REMOTE.some(remote=>url.href===remote)){
  event.respondWith((async()=>{const cached=await caches.match(request.url);if(cached)return cached;return fetch(request);})());
 }
});
