/* Alhuda live chat widget (customer side). Self-contained, no external dependencies. */
(function(){
"use strict";
var URL_="https://aulwgntjxvfajdppawss.supabase.co",ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1bHdnbnRqeHZmYWpkcHBhd3NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjAwNjEsImV4cCI6MjExMzEzNjA2MX0.kcMnL-cWfZkpbO8hfZ7tBHdOmdZJxrU0WF4VpIJkflI";
var ls={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var L=function(){return ls.get("ah_lang")==="en"?"en":"ar"};
var S={ar:{title:"خدمة العملاء",sub:"نرد عليك في أقرب وقت",ph:"اكتب رسالتك…",send:"إرسال",name:"اسمك",phone:"رقم الجوال (اختياري)",start:"ابدأ المحادثة",hello:"👋 مرحباً! اكتب سؤالك وسيرد عليك أحد موظفي الهدى أدفانس.",err:"تعذر الإرسال، حاول مرة أخرى",aria:"محادثة مع خدمة العملاء",wait:"ردودنا تصلك هنا — يمكنك إغلاق النافذة والعودة لاحقاً."},
en:{title:"Customer service",sub:"We reply as soon as possible",ph:"Type your message…",send:"Send",name:"Your name",phone:"Mobile (optional)",start:"Start chat",hello:"👋 Hello! Ask your question and our team will reply here.",err:"Could not send, try again",aria:"Chat with customer service",wait:"Replies appear here — you can close this and come back later."}};
var s=function(k){return S[L()][k]};
var tok=ls.get("ah_chat_tok");
function mk(){var a=new Uint8Array(20);(window.crypto||window.msCrypto).getRandomValues(a);return Array.prototype.map.call(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
var msgs=[],last=0,seen=+ls.get("ah_chat_seen")||0,open=false,timer=null,busy=false;
var css=document.createElement("style");css.textContent=
".ahc-b{position:fixed;inset-inline-start:14px;bottom:86px;z-index:45;width:54px;height:54px;border-radius:50%;background:#1b1b1b;color:#ffc128;border:0;font-size:25px;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer;display:grid;place-items:center}"+
"@media(min-width:800px){.ahc-b{bottom:22px}}"+
".ahc-b i{position:absolute;top:-3px;inset-inline-end:-3px;background:#e11d48;color:#fff;border-radius:99px;font:700 11px/1 inherit;min-width:19px;height:19px;display:grid;place-items:center;padding:0 4px;font-style:normal}"+
".ahc-p{position:fixed;z-index:70;inset-inline-start:0;bottom:0;width:100%;height:100%;max-height:100dvh;background:#fff;display:none;flex-direction:column}"+
"@media(min-width:600px){.ahc-p{inset-inline-start:18px;bottom:18px;width:360px;height:520px;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);overflow:hidden}}"+
".ahc-p.on{display:flex}"+
".ahc-h{background:#ffc128;padding:12px 14px;display:flex;align-items:center;gap:10px}.ahc-h b{font-size:16px;display:block}.ahc-h small{font-size:12px;opacity:.75}.ahc-h button{margin-inline-start:auto;background:rgba(0,0,0,.1);border:0;border-radius:10px;width:36px;height:36px;font-size:18px;cursor:pointer}"+
".ahc-m{flex:1;overflow-y:auto;padding:12px;background:#f3f4f6;display:flex;flex-direction:column;gap:8px}"+
".ahc-m div{max-width:82%;padding:9px 12px;border-radius:14px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word}"+
".ahc-m .c{align-self:flex-end;background:#ffc128;color:#111;border-end-end-radius:4px}.ahc-m .s{align-self:flex-start;background:#fff;color:#111;border:1px solid #e5e7eb;border-end-start-radius:4px}.ahc-m .n{align-self:center;background:none;border:0;color:#6b7280;font-size:12.5px;text-align:center;max-width:92%}"+
".ahc-m small{display:block;font-size:10.5px;opacity:.55;margin-top:3px}"+
".ahc-f{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e7eb;background:#fff;padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ahc-f input,.ahc-f textarea{flex:1;border:1px solid #d1d5db;border-radius:12px;padding:10px 12px;font:inherit;font-size:15px;min-width:0;resize:none;max-height:90px}.ahc-f button{background:#1b1b1b;color:#ffc128;border:0;border-radius:12px;padding:0 16px;font-weight:700;font-size:14px;cursor:pointer}"+
".ahc-i{padding:18px;display:flex;flex-direction:column;gap:10px;background:#fff}.ahc-i input{border:1px solid #d1d5db;border-radius:12px;padding:12px;font:inherit;font-size:15px}.ahc-i button{background:#1b1b1b;color:#ffc128;border:0;border-radius:12px;padding:13px;font-weight:700;font-size:15px;cursor:pointer}";
document.head.appendChild(css);
var b=document.createElement("button");b.className="ahc-b";b.innerHTML="💬<i hidden></i>";b.type="button";
var p=document.createElement("div");p.className="ahc-p";p.setAttribute("role","dialog");
document.body.appendChild(b);document.body.appendChild(p);
function esc(x){return String(x).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function rpc(fn,body){return fetch(URL_+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:ANON,Authorization:"Bearer "+ANON,"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function badge(){var n=msgs.filter(function(m){return m.sender==="s"&&m.id>seen}).length,i=b.querySelector("i");i.hidden=!n||open;i.textContent=n}
function bt(d){var t=new Date(d);return t.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}
function shell(){
  b.setAttribute("aria-label",s("aria"));p.dir=L()==="ar"?"rtl":"ltr";
  p.innerHTML='<div class="ahc-h"><div><b>'+s("title")+'</b><small>'+s("sub")+'</small></div><button type="button" id="ahc-x" aria-label="close">✕</button></div>'+
  (tok&&ls.get("ah_chat_name")?'<div class="ahc-m" id="ahc-m"></div><form class="ahc-f" id="ahc-f"><textarea id="ahc-t" rows="1" maxlength="1000" placeholder="'+s("ph")+'"></textarea><button>'+s("send")+'</button></form>':
  '<form class="ahc-i" id="ahc-i"><p style="margin:0;color:#374151">'+s("hello")+'</p><input id="ahc-n" required maxlength="60" placeholder="'+s("name")+'" autocomplete="name"><input id="ahc-ph" inputmode="tel" dir="ltr" maxlength="30" placeholder="'+s("phone")+'" autocomplete="tel"><button>'+s("start")+'</button></form>');
  p.querySelector("#ahc-x").onclick=close;
  var fi=p.querySelector("#ahc-i");
  if(fi){var a=null;try{a=JSON.parse(ls.get("ah_acct")||"null")}catch(e){}
    if(a){if(a.owner)p.querySelector("#ahc-n").value=a.owner;if(a.phone)p.querySelector("#ahc-ph").value=a.phone}
    fi.onsubmit=function(e){e.preventDefault();ls.set("ah_chat_name",p.querySelector("#ahc-n").value.trim());ls.set("ah_chat_phone",p.querySelector("#ahc-ph").value.trim());if(!tok){tok=mk();ls.set("ah_chat_tok",tok)}shell();draw();sched();var t=p.querySelector("#ahc-t");if(t)t.focus()}}
  var f=p.querySelector("#ahc-f");
  if(f){var t=p.querySelector("#ahc-t");
    t.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event("submit",{cancelable:true}))}};
    f.onsubmit=function(e){e.preventDefault();var v=t.value.trim();if(!v||busy)return;busy=true;t.disabled=true;
      rpc("store_chat_send",{p_token:tok,p_name:ls.get("ah_chat_name")||"",p_phone:ls.get("ah_chat_phone")||"",p_body:v}).then(function(){t.value="";return poll()}).catch(function(){alert(s("err"))}).then(function(){busy=false;t.disabled=false;t.focus();sched()})}}
}
function draw(){var m=p.querySelector("#ahc-m");if(!m)return;var near=m.scrollHeight-m.scrollTop-m.clientHeight<80;
  m.innerHTML='<div class="n">'+s("hello")+'<br>'+s("wait")+'</div>'+msgs.map(function(x){return'<div class="'+x.sender+'">'+esc(x.body)+'<small>'+bt(x.created_at)+'</small></div>'}).join("");
  if(near||!m.dataset.d){m.scrollTop=m.scrollHeight;m.dataset.d=1}}
function poll(){if(!tok)return Promise.resolve();
  return rpc("store_chat_fetch",{p_token:tok,p_after:last}).then(function(r){if(r&&r.length){r=r.filter(function(x){return!msgs.some(function(m){return m.id===x.id})});r.forEach(function(x){msgs.push(x);if(x.id>last)last=x.id});if(open){var mx=msgs.length?msgs[msgs.length-1].id:0;if(mx>seen){seen=mx;ls.set("ah_chat_seen",seen)}}draw();if(!open&&r.some(function(x){return x.sender==="s"}))try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}badge()}).catch(function(){})}
function sched(){clearTimeout(timer);if(!tok)return;timer=setTimeout(function(){if(document.hidden){sched();return}poll().then(sched)},open?2500:15000)}
function openP(){open=true;p.classList.add("on");shell();draw();if(tok){var mx=msgs.length?msgs[msgs.length-1].id:0;if(mx>seen){seen=mx;ls.set("ah_chat_seen",seen)}poll().then(sched)}badge();document.body.style.overflow=innerWidth<600?"hidden":""}
function close(){open=false;p.classList.remove("on");document.body.style.overflow="";badge();sched()}
b.onclick=function(){open?close():openP()};
b.setAttribute("aria-label",s("aria"));
if(tok)poll().then(sched);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&tok)poll().then(sched)});
window.addEventListener("storage",function(e){if(e.key==="ah_lang"){b.setAttribute("aria-label",s("aria"));if(open){shell();draw()}}});
})();
