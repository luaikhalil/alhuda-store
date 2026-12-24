/* Alhuda visitor analytics: anonymous (random id, no IP, no personal data). */
(function(){
"use strict";
var URL_="https://aulwgntjxvfajdppawss.supabase.co",ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1bHdnbnRqeHZmYWpkcHBhd3NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjAwNjEsImV4cCI6MjExMzEzNjA2MX0.kcMnL-cWfZkpbO8hfZ7tBHdOmdZJxrU0WF4VpIJkflI";
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}function st(k,v){try{localStorage.setItem(k,v)}catch(e){}}
if(/[?&]notrack/.test(location.search)){st("ah_notrack","1")}if(g("ah_notrack")==="1")return;
if(navigator.doNotTrack==="1")return;
var sid=null;try{sid=sessionStorage.getItem("ah_sid")}catch(e){}
var ret=g("ah_seen")==="1";
if(!sid){var a=new Uint8Array(12);crypto.getRandomValues(a);sid=Array.prototype.map.call(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("");try{sessionStorage.setItem("ah_sid",sid)}catch(e){}}
st("ah_seen","1");
var dev=/Mobi|Android|iPhone/i.test(navigator.userAgent)?"mobile":(/iPad|Tablet/i.test(navigator.userAgent)?"tablet":"desktop");
var ref="";try{if(document.referrer){var h=new URL(document.referrer).hostname;if(h!==location.hostname)ref=h.replace(/^www\./,"")}}catch(e){}
var q=new URLSearchParams(location.search);if(!ref&&q.get("src"))ref=q.get("src").slice(0,40);
function send(type,path,data){try{fetch(URL_+"/rest/v1/rpc/store_track",{method:"POST",keepalive:true,headers:{apikey:ANON,Authorization:"Bearer "+ANON,"Content-Type":"application/json"},body:JSON.stringify({p_sid:sid,p_type:type,p_path:path||location.hash||"#/",p_data:data||"",p_dev:dev,p_lang:g("ah_lang")==="en"?"en":"ar",p_ref:ref,p_ret:ret})}).catch(function(){})}catch(e){}}
var lastH=null;
function route(){var h=location.hash||"#/";if(h===lastH)return;lastH=h;var m=h.match(/^#\/([^/]*)\/?(.*)$/)||[];var r=m[1]||"",arg=m[2]||"";
  if(r==="search"){var s="";try{s=decodeURIComponent(arg)}catch(e){s=arg}send("search","#/search",s)}
  if(r==="checkout")send("checkout",h);
  if(r==="done"){var k="ah_o_"+arg,dn=false;try{dn=sessionStorage.getItem(k)}catch(e){}if(!dn){try{sessionStorage.setItem(k,"1")}catch(e){}send("order",h)}}
  send("view",r==="search"?"#/search":r==="done"?"#/done":h)}
window.addEventListener("hashchange",route);
route();
setInterval(function(){if(!document.hidden)send("ping",location.hash||"#/")},30000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)send("ping")});
window.AHT={add:function(id){send("add",location.hash||"#/",String(id))}};
})();
