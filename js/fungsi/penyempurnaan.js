(function(){
  'use strict';
  /* 1. localStorage aman (mode privat / penyimpanan penuh tidak lagi memicu error) */
  try{
    var _s=Storage.prototype.setItem,_g=Storage.prototype.getItem;
    Storage.prototype.setItem=function(k,v){try{return _s.call(this,k,v)}catch(e){}};
    Storage.prototype.getItem=function(k){try{return _g.call(this,k)}catch(e){return null}};
  }catch(e){}
  /* 2. Penjaga error global: satu error tidak membuat halaman macet */
  var last=0;
  function soft(msg){var n=Date.now();if(n-last<8000)return;last=n;try{if(window.toast)toast('Ada gangguan kecil, tampilan dipulihkan. Muat ulang bila perlu.','info')}catch(e){}}
  window.addEventListener('error',function(e){if(e&&e.target&&e.target!==window)return;soft()});
  window.addEventListener('unhandledrejection',function(e){soft();});
  /* 3. Indikator offline / online */
  var net=document.createElement('div');net.id='gz7-net';net.setAttribute('role','status');net.setAttribute('aria-live','polite');
  function setNet(){net.textContent=navigator.onLine?'Kembali online':'Kamu sedang offline. Progres tetap disimpan di perangkat.';net.classList.add('on');if(navigator.onLine)setTimeout(function(){net.classList.remove('on')},2200)}
  window.addEventListener('online',setNet);window.addEventListener('offline',setNet);
  /* 4. Tombol kembali ke atas */
  var top=document.createElement('button');top.id='gz7-top';top.type='button';top.setAttribute('aria-label','Kembali ke atas');top.textContent='\u2191';
  top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
  var tick=false;window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;top.classList.toggle('on',window.scrollY>600&&document.body.getAttribute('data-view')!=='test')})},{passive:true});
  /* 5. Pintasan keyboard saat mengerjakan soal: 1-5 / A-E memilih jawaban */
  document.addEventListener('keydown',function(e){
    var v=document.body.getAttribute('data-view');if(v!=='test'&&v!=='quiz')return;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
    var k=e.key.toLowerCase(),i=/^[1-5]$/.test(k)?+k-1:'abcde'.indexOf(k);
    if(k.length!==1||i<0)return;
    var r=document.querySelectorAll('[role=radio]:not([disabled])');
    if(r[i]){r[i].click();e.preventDefault()}
  });
  function boot(){document.body.appendChild(net);document.body.appendChild(top)}
  if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
