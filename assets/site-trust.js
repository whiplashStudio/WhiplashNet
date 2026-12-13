(function(){
  'use strict';
  var key='wiplash_privacy_notice_seen_v1';
  function addTrustUI(){
    if(document.querySelector('.wiplash-trust-footer')) return;
    var footer=document.createElement('div');
    footer.className='wiplash-trust-footer';
    footer.innerHTML='<span>© '+new Date().getFullYear()+' Whiplash Studios</span><a href="/WhiplashNet/privacy.html">Privacy</a><a href="/WhiplashNet/cookies.html">Cookies</a><a href="/WhiplashNet/cookies.html#storage">Browser storage</a>';
    var existing=document.querySelector('footer');
    if(existing){footer.style.padding='10px 0';footer.style.background='transparent';existing.appendChild(footer);}else document.body.appendChild(footer);
  }
  function showNotice(){
    try{if(localStorage.getItem(key)==='1')return;}catch(e){}
    if(document.getElementById('wiplashPrivacyNotice'))return;
    var panel=document.createElement('section');
    panel.id='wiplashPrivacyNotice';panel.className='wiplash-trust-banner';
    panel.setAttribute('role','region');panel.setAttribute('aria-label','Privacy and browser storage notice');
    panel.innerHTML='<div><strong>/// PRIVACY & BROWSER STORAGE</strong><p>Whiplash uses browser storage for sign-in, preferences and game progress. We do not currently run advertising or analytics trackers. See exactly what is stored in our <a href="/WhiplashNet/cookies.html" style="color:var(--lime,#c5f36a)">storage notice</a>.</p></div><div class="wiplash-trust-actions"><a href="/WhiplashNet/privacy.html">Privacy</a><button type="button" id="wiplashPrivacyDismiss">Dismiss ↗</button></div>';
    document.body.appendChild(panel);
    document.getElementById('wiplashPrivacyDismiss').addEventListener('click',function(){
      try{localStorage.setItem(key,'1');}catch(e){}
      panel.remove();
    });
  }
  function start(){addTrustUI();showNotice();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();