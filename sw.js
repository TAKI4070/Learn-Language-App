// 中国語トレーナー サービスワーカー（オフライン対応）
const CACHE='zh-trainer-v2',FONTS='zh-trainer-fonts';
const ASSETS=['./','./index.html','./vocab.html','./grammar.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){ // 自分のファイル：オンラインなら最新、オフラインならキャッシュ
    e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(ca=>ca.put(req,c))}return r})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  }else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // フォント：一度読んだら保存
    e.respondWith(caches.open(FONTS).then(ca=>ca.match(req).then(r=>r||fetch(req).then(res=>{ca.put(req,res.clone());return res}))));
  }});
