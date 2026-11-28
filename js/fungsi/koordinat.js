(function(){
  "use strict";
  var MN="\u2212",NS="http://www.w3.org/2000/svg";
  function num(v){return v<0?MN+(-v):String(v)}
  function X(v){return 180+v*20}
  function Y(v){return 180-v*20}
  function lbl(x,y,t,a,fill,fs,w){
    return '<text class="gz-static" x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+(fs||9)+'" font-weight="'+(w||600)+'" fill="'+(fill||"#3d424b")+'" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">'+t+'</text>';
  }
  function install(){
    if(typeof svgImg!=="function")return;
    window.gridSvg=gridSvg=function(x,y){
      var s="",i,p;
      for(i=-8;i<=8;i++){
        p=180+i*20;
        s+='<line class="gz-static" x1="'+p+'" y1="20" x2="'+p+'" y2="340" stroke="'+(i?"#e7e8eb":"#3d424b")+'" stroke-width="'+(i?1:1.6)+'"/>'
         +'<line class="gz-static" x1="20" y1="'+p+'" x2="340" y2="'+p+'" stroke="'+(i?"#e7e8eb":"#3d424b")+'" stroke-width="'+(i?1:1.6)+'"/>';
      }
      /* label digambar SETELAH semua garis, beri halo putih, dan pakai tanda minus yang jelas */
      for(i=-8;i<=8;i++){
        if(!i)continue;
        s+=lbl(180+i*20,194,num(i),"middle")+lbl(172,183-i*20,num(i),"end");
      }
      s+=lbl(172,194,"0","end")+lbl(338,172,"x","middle","#3d424b",12,700)+lbl(190,32,"y","start","#3d424b",12,700);
      s+='<circle class="gz-static" cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="#dc2626"/>'
       +lbl(X(x)+8,Y(y)-8,"A","start","#dc2626",14,700)
       +'<g data-gzp="'+x+','+y+'"></g>';
      return svgImg(360,360,s);
    };
  }
  install();window.addEventListener("load",install);

  /* ---- animasi pembahasan: titik A berpindah mengikuti langkah ---- */
  var RE=/\(\s*([-\u2212]?\d+)\s*,\s*([-\u2212]?\d+)\s*\)/g;
  function toN(s){return +s.replace(MN,"-")}
  function positions(steps,k,start){
    var out=[start],cur=start,i,t,m,f;
    for(i=0;i<=k;i++){
      t=String(steps[i]||"");f=null;RE.lastIndex=0;
      while((m=RE.exec(t))){
        if(/[=:]\s*[A-Za-z\u2032']*\s*$/.test(t.slice(Math.max(0,m.index-16),m.index)))f=[toN(m[1]),toN(m[2])];
      }
      if(f&&Math.abs(f[0])<=8&&Math.abs(f[1])<=8)cur=f;
      out.push(cur);
    }
    return out;
  }
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
  function setup(h){
    var svg=h.querySelector(".gz-svg svg"),mk=svg&&svg.querySelector("[data-gzp]");
    if(!mk){h.setAttribute("data-gzmv","0");return}
    h.setAttribute("data-gzmv","1");
    var st=mk.getAttribute("data-gzp").split(",").map(Number),prevLen=0;
    var trail=el("g",{}),dot=el("g",{"class":"gz-dot"}),tag=el("text",{"font-size":"12","font-weight":"700",fill:"#dc2626",stroke:"#fff","stroke-width":"3","stroke-linejoin":"round","paint-order":"stroke"});
    dot.appendChild(el("circle",{r:"7",fill:"#dc2626",stroke:"#fff","stroke-width":"2.5"}));
    dot.appendChild(tag);
    dot.style.transform="translate("+X(st[0])+"px,"+Y(st[1])+"px)";
    svg.appendChild(trail);svg.appendChild(dot);
    function render(){
      var k=h._k;if(typeof k!=="number"||k<0||!h._steps)return;
      var P=positions(h._steps,k,st),last=P[P.length-1],pts=[P[0]],i,moved,sx,sy;
      for(i=1;i<P.length;i++)if(P[i][0]!==pts[pts.length-1][0]||P[i][1]!==pts[pts.length-1][1])pts.push(P[i]);
      trail.innerHTML="";
      for(i=1;i<pts.length;i++){
        var a=pts[i-1],b=pts[i];
        trail.appendChild(el("line",{"class":"gz-seg"+(i===pts.length-1&&pts.length>prevLen?" new":""),x1:X(a[0]),y1:Y(a[1]),x2:X(b[0]),y2:Y(b[1]),stroke:"#dc2626","stroke-width":"2","stroke-opacity":".55",pathLength:"1","stroke-linecap":"round"}));
        trail.appendChild(el("circle",{cx:X(b[0]),cy:Y(b[1]),r:"3",fill:"#fff",stroke:"#dc2626","stroke-width":"1.5",opacity:i===pts.length-1?"0":".8"}));
      }
      prevLen=pts.length;
      moved=last[0]!==st[0]||last[1]!==st[1];
      dot.style.transform="translate("+X(last[0])+"px,"+Y(last[1])+"px)";
      tag.textContent=moved?"A\u2032 ("+num(last[0])+", "+num(last[1])+")":"";
      tag.setAttribute("text-anchor",X(last[0])>250?"end":"start");
      tag.setAttribute("x",X(last[0])>250?-10:10);
      tag.setAttribute("y",Y(last[1])<44?20:-10);
    }
    var cap=h.querySelector(".gz-cap");
    new MutationObserver(render).observe(cap,{childList:true,subtree:true,characterData:true});
    render();
  }
  var q=false;
  new MutationObserver(function(){
    if(q)return;q=true;
    requestAnimationFrame(function(){q=false;
      document.querySelectorAll(".gz-anim:not([data-gzmv])").forEach(setup);
    });
  }).observe(document.body,{childList:true,subtree:true});
})();
