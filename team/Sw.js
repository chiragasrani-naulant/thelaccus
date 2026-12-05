self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',()=>{});

async function logo(){
  try{
    const c=new OffscreenCanvas(192,192),x=c.getContext('2d');
    x.fillStyle='#0a0a0a';x.beginPath();x.roundRect(0,0,192,192,44);x.fill();
    x.fillStyle='#f7f5f2';x.beginPath();x.roundRect(48,48,96,96,26);x.fill();
    x.fillStyle='#0a0a0a';x.beginPath();x.roundRect(80,80,32,32,9);x.fill();
    const b=await c.convertToBlob({type:'image/png'}),u=new Uint8Array(await b.arrayBuffer());
    let s='';u.forEach(v=>s+=String.fromCharCode(v));
    return 'data:image/png;base64,'+btoa(s);
  }catch(e){return undefined}
}

self.addEventListener('push',e=>{
  let d={};
  try{const p=e.data.json();d=p.data||p.notification||p}catch(x){d={title:'Laccus',body:e.data?e.data.text():''}}
  e.waitUntil((async()=>{
    const list=await clients.matchAll({type:'window',includeUncontrolled:true});
    if(list.some(c=>c.visibilityState==='visible'&&c.focused))return;   // app is open, it alerts by itself
    const call=d.kind==='call',icon=await logo();
    await self.registration.showNotification(d.title||'Laccus',{
      body:d.body||'',tag:d.tag||'laccus',renotify:true,icon,badge:icon,
      requireInteraction:call,vibrate:call?[300,150,300,150,300]:[120],
      data:{link:d.link||'/team/'}
    });
  })());
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const link=(e.notification.data&&e.notification.data.link)||'/team/';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if('focus' in c)return c.focus()}
    return clients.openWindow(link);
  }));
});
