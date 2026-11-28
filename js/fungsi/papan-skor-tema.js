(function(){var prev=window.paintLeaderboard;if(typeof prev!=="function")return;
window.paintLeaderboard=function(){var p=document.getElementById("lb-podium"),done=p&&p.getAttribute("data-done");
var r=prev.apply(this,arguments);p=document.getElementById("lb-podium");var l=document.getElementById("lb-list");
if(p&&l){if(done){p.setAttribute("data-still","1");l.setAttribute("data-still","1")}p.setAttribute("data-done","1")}return r};})();
