// Service worker for Tusim: makes the site installable and keeps the app shell available offline.
var CACHE = "tusim-v6";
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(["/","/manifest.json","/icon-192.png"]);}).catch(function(){}));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){
    for (var i=0;i<cs.length;i++){ if ("focus" in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(location.origin+"/");
  }));
});
self.addEventListener("fetch", function(e){
  var r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).catch(function(){return caches.match(r).then(function(m){return m||caches.match("/");});}));
});
