(function(){
  'use strict';
  /* Panah kiri/kanan mengganti langkah animasi saat fokus ada di dalamnya */
  document.addEventListener('keydown',function(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    var a=e.target&&e.target.closest&&e.target.closest('.gz-anim');
    if(!a)return;
    var b=a.querySelector('[data-a='+(e.key==='ArrowLeft'?'prev':'next')+']');
    if(b&&!b.disabled){b.click();e.preventDefault()}
  });
  /* Animasi menjeda sendiri saat tab disembunyikan, hemat baterai */
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden)return;
    document.querySelectorAll('.gz-anim [data-a=play]').forEach(function(p){
      if(p.querySelector('svg polygon'))return; /* ikon play = sudah jeda */
      p.click();
    });
  });
})();
