(function(){
  'use strict';
  /* Pendeteksi elemen meluber: bila halaman bisa digeser ke samping, elemen penyebab dibatasi lebarnya */
  var busy=false;
  function fix(){
    busy=false;
    var de=document.documentElement,vw=de.clientWidth;
    if(de.scrollWidth<=vw+1)return;
    var els=document.querySelectorAll('#app-root *'),n=0;
    for(var i=0;i<els.length&&n<40;i++){
      var e=els[i];
      if(e.closest('.overflow-x-auto,pre,table'))continue;
      var r=e.getBoundingClientRect();
      if(r.width>vw+1||r.right>vw+1){e.classList.add('gz-clamp');n++}
    }
  }
  function sched(){if(busy)return;busy=true;setTimeout(function(){requestAnimationFrame(fix)},250)}
  window.addEventListener('resize',sched);
  window.addEventListener('orientationchange',sched);
  window.addEventListener('load',sched);
  try{new MutationObserver(sched).observe(document.getElementById('app-root')||document.body,{childList:true,subtree:true})}catch(e){}
  /* Tinggi viewport sebenarnya untuk browser lama tanpa dvh */
  function vh(){document.documentElement.style.setProperty('--gz-vh',window.innerHeight*0.01+'px')}
  vh();window.addEventListener('resize',vh);
  /* Gambar: lazy-load dan tidak memblok render */
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
    if(n.nodeType!==1)return;
    var im=n.tagName==='IMG'?[n]:n.querySelectorAll?n.querySelectorAll('img'):[];
    Array.prototype.forEach.call(im,function(i){if(!i.loading)i.loading='lazy';if(!i.decoding)i.decoding='async'});
  })})}).observe(document.body,{childList:true,subtree:true});
  /* Modal: Esc menutup tombol Batal bila ada */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var m=document.getElementById('custom-modal');
    if(m&&!m.classList.contains('hidden')){var c=document.getElementById('modal-cancel');if(c&&!c.classList.contains('hidden'))c.click()}
  });
})();
