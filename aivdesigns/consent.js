/* Google Analytics only after the visitor says yes (UK cookie rules). Choice is kept in localStorage. */
(function(){
  var ID='G-NXS4RM1XQD', K='aiv-analytics';
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments);};
  window.aivTrack=function(name,params){ if(localStorage.getItem(K)==='yes') gtag('event',name,params||{}); };
  function load(){
    if(window.__ga) return; window.__ga=1;
    var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID; document.head.appendChild(s);
    gtag('js',new Date()); gtag('config',ID,{anonymize_ip:true});
  }
  function banner(){
    var b=document.createElement('div'); b.className='ck'; b.setAttribute('role','region'); b.setAttribute('aria-label','Cookies');
    b.innerHTML='<p>Can we use analytics cookies to see which pages help people most? <a href="/#privacy">Privacy</a></p><div><button type="button" data-v="no">No thanks</button><button type="button" data-v="yes">Accept</button></div>';
    var st=document.createElement('style');
    st.textContent='.ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 16px;border-radius:12px;background:#090B0E;color:#F4F1EA;font:14px/1.45 Geist,system-ui,sans-serif;box-shadow:0 16px 40px -12px rgba(0,0,0,.5);border:1px solid rgba(244,241,234,.14)}.ck p{margin:0;flex:1 1 240px}.ck a{color:inherit;text-decoration:underline;text-underline-offset:3px}.ck div{display:flex;gap:8px}.ck button{font:600 14px/1 Geist,system-ui,sans-serif;padding:10px 14px;border-radius:999px;cursor:pointer;border:1px solid rgba(244,241,234,.35);background:transparent;color:inherit}.ck button[data-v=yes]{background:#FF4122;border-color:#FF4122;color:#fff}';
    document.head.appendChild(st); document.body.appendChild(b);
    b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v'); if(!v) return; localStorage.setItem(K,v); b.remove(); if(v==='yes') load();});
  }
  var c=null; try{c=localStorage.getItem(K);}catch(e){}
  if(c==='yes') load();
  else if(c!=='no'){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',banner); else banner(); }
  window.aivCookieReset=function(){localStorage.removeItem(K);location.reload();};
})();
