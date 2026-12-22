// Çevrimdışı çalışma: internet varken hep güncel dosya, yokken son indirilen kopya.
const ONBELLEK='gc-v1';
const DOSYALAR=['./','index.html','sorular.html','flash.html','cark.html','excel/index.html',
  'excel/data/answers.js','excel/data/questions.js','duyuru.txt','EvB.jpeg',
  'manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(ONBELLEK).then(c=>c.addAll(DOSYALAR)));
});
// Aynı alan adında başka siteler de var: yalnızca bu sitenin eski önbellekleri silinir.
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(ad=>Promise.all(ad.filter(a=>a.startsWith('gc-')&&a!==ONBELLEK).map(a=>caches.delete(a))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const istek=e.request;
  if(istek.method!=='GET')return;
  const font=FONT.test(istek.url);
  if(!font&&!istek.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(ONBELLEK).then(async c=>{
    const kayitli=()=>c.match(istek,{ignoreSearch:!font});
    if(font){const k=await kayitli();if(k)return k;}
    try{
      const yanit=await fetch(istek);
      if(yanit.ok||yanit.type==='opaque')e.waitUntil(c.put(istek,yanit.clone()));
      return yanit;
    }catch(hata){
      const k=await kayitli();
      if(k)return k;
      throw hata;
    }
  }));
});
